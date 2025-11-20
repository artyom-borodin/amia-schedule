const db = require('../database/database');
const axios = require('axios');
const { convertAndReadWorkbook } = require('../utils/converter.js');
const { processAndSaveSchedule } = require('./scheduleService');

const SYNC_INTERVAL_MS = 1000 * 60 * 7;
const REQUEST_DELAY_MS = 300;         

const updateSyncSource = (id, updates) => {
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map(field => `${field} = ?`).join(', ');

    const sql = `UPDATE schedule_sync_sources SET ${setClause} WHERE id = ?`;
    db.run(sql, [...values, id], (err) => {
        if (err) {
            console.error(`Failed to update sync source ${id}:`, err);
        }
    });
};

const checkAndSyncSource = async (source) => {
    console.log(`[Sync] Checking source ${source.type} #${source.targetId}: ${source.url}`);
    const headers = {};
    if (source.lastEtag) {
        headers['If-None-Match'] = source.lastEtag;
    }
    if (source.lastModified) {
        headers['If-Modified-Since'] = source.lastModified;
    }

    try {
        const response = await axios.get(source.url, {
            headers,
            responseType: 'arraybuffer',
            validateStatus: status => (status >= 200 && status < 300) || status === 304,
        });

        if (response.status === 304) {
            console.log(`[Sync] Source ${source.id} is unchanged.`);
            updateSyncSource(source.id, {
                lastCheckedAt: new Date().toISOString(),
                lastSyncStatus: 'unchanged',
            });
            return;
        }

        console.log(`[Sync] Source ${source.id} has changed. Processing new file.`);
        
        const workbook =  await convertAndReadWorkbook(response.data)
                
        const contextId = source.targetId;
        const scheduleType = source.type === 'course' ? 'student' : 'teacher';

        const result = await processAndSaveSchedule(workbook, contextId, scheduleType);

        updateSyncSource(source.id, {
            lastCheckedAt: new Date().toISOString(),
            lastEtag: response.headers['etag'] || null,
            lastModified: response.headers['last-modified'] || null,
            lastSyncStatus: 'success',
            lastSyncMessage: result.message,
        });
        console.log(`[Sync] Successfully synced source ${source.id}.`);

    } catch (error) {
        const errorMessage = error.response ? `HTTP ${error.response.status}: ${error.message}` : error.message;
        console.error(`[Sync] Error checking source ${source.id}:`, errorMessage);
        updateSyncSource(source.id, {
            lastCheckedAt: new Date().toISOString(),
            lastSyncStatus: 'failed',
            lastSyncMessage: errorMessage,
        });
    }
};

const checkAllSources = async () => {
    console.log('[Sync] Starting periodic check for all enabled sources...');
    db.all('SELECT * FROM schedule_sync_sources WHERE isEnabled = 1', [], async (err, sources) => {
        if (err) {
            console.error('[Sync] Failed to retrieve sync sources from DB:', err);
            return;
        }

        if (sources.length === 0) {
            console.log('[Sync] No enabled sources to check.');
            return;
        }

        console.log(`[Sync] Found ${sources.length} enabled source(s). Processing sequentially with delays.`);
        const startTime = Date.now();

        for (const source of sources) {
            await checkAndSyncSource(source);
            await new Promise(resolve => setTimeout(resolve, REQUEST_DELAY_MS));
        }

        const endTime = Date.now();
        const durationSeconds = ((endTime - startTime) / 1000).toFixed(2);
        console.log(`[Sync] Periodic check finished. Total duration: ${durationSeconds} seconds.`);
    });
};

exports.startAutoSyncScheduler = () => {
    const intervalMinutes = (SYNC_INTERVAL_MS / 60000).toFixed(1);
    console.log(`Starting automatic schedule synchronizer. Interval: ${intervalMinutes} minutes.`);
    setTimeout(checkAllSources, 5000); 
    setInterval(checkAllSources, SYNC_INTERVAL_MS);
};
