const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_SOURCE = path.join(__dirname, 'main.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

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