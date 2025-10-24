-- This migration introduces a dedicated table for managing automatic schedule synchronization sources.
-- It replaces the previous, less structured approach of using the 'app_settings' table for storing schedule URLs.

-- Create the table for storing schedule sync sources and their states
CREATE TABLE IF NOT EXISTS schedule_sync_sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL, -- 'course' or 'department'
    targetId INTEGER NOT NULL,
    url TEXT NOT NULL,
    isEnabled INTEGER NOT NULL DEFAULT 0, -- Using INTEGER 0 for false, 1 for true for SQLite compatibility
    lastEtag TEXT,
    lastModified TEXT,
    lastCheckedAt DATETIME,
    lastSyncStatus TEXT, -- e.g., 'success', 'failed', 'in_progress', 'unchanged'
    lastSyncMessage TEXT,
    UNIQUE(type, targetId)
);

-- Create an index to quickly find enabled sources for the scheduler
CREATE INDEX IF NOT EXISTS idx_schedule_sync_sources_isEnabled ON schedule_sync_sources (isEnabled);

-- Drop the old app_settings table as its only purpose (storing schedule URLs) is now handled by the new table.
DROP TABLE IF EXISTS app_settings;

-- Recreate a generic app_settings table. This is optional but good practice in case it's needed for other features in the future.
CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT
);