const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_SOURCE = path.join(__dirname, 'main.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');
const MIGRATIONS_PATH = path.join(__dirname, 'migrations');

const db = new sqlite3.Database(DB_SOURCE, (err) => {
    if (err) {
        console.error(err.message);
        throw err;
    } else {
        console.log('Connected to the SQLite database.');
        const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
        db.exec(schema, (err) => {
            if (err) {
                console.error('Error applying schema:', err.message);
            } else {
                console.log('Database schema is up-to-date.');
                
                db.serialize(() => {
                    db.run("CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)");
                    
                    fs.readdirSync(MIGRATIONS_PATH)
                      .filter(file => file.endsWith('.sql'))
                      .sort()
                      .forEach(file => {
                          const migrationName = path.basename(file, '.sql');
                          db.get("SELECT name FROM migrations WHERE name = ?", [migrationName], (err, row) => {
                              if (err) {
                                  console.error(`Error checking migration ${migrationName}:`, err);
                                  return;
                              }
                              if (!row) {
                                  const sql = fs.readFileSync(path.join(MIGRATIONS_PATH, file), 'utf8');
                                  db.exec(sql, (err) => {
                                      if (err) {
                                          console.error(`Error applying migration ${migrationName}:`, err);
                                      } else {
                                          db.run("INSERT INTO migrations (name) VALUES (?)", [migrationName]);
                                          console.log(`Applied migration: ${migrationName}`);
                                      }
                                  });
                              }
                          });
                      });
                    
                    db.run(`
                        CREATE TABLE IF NOT EXISTS app_settings (
                            key TEXT PRIMARY KEY,
                            value TEXT
                        )
                    `, (err) => {
                        if (err) {
                            console.error('Error creating app_settings table:', err.message);
                        } else {
                            const stmt = db.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)");
                            stmt.run('disclaimer_student', 'расписание учебных занятий с 3 ноября 2025 года');
                            stmt.run('disclaimer_teacher', 'Удобное расписание носит справочный характер, пожалуйста, обязательно сверяйтесь с утвержденным расписанием');
                            stmt.finalize();
                        }
                    });
                });

                const superAdminKey = process.env.SUPER_ADMIN_KEY;
                if (!superAdminKey) {
                    console.error("FATAL ERROR: SUPER_ADMIN_KEY is not defined in .env file.");
                    process.exit(1);
                }

                db.get("SELECT * FROM admins WHERE isSuperAdmin = 1", (err, row) => {
                    if (!row) {
                        db.run('INSERT INTO admins (accessKey, isSuperAdmin) VALUES (?, 1)', [superAdminKey], (err) => {
                            if (err) console.error('Could not create super admin:', err);
                            else console.log(`Super admin created with key: ${superAdminKey}`);
                        });
                    }
                });
            }
        });
    }
});

module.exports = db;