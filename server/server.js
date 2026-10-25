require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { startAutoSyncScheduler } = require('./services/syncService');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());

app.use('/api/admin', express.json({ limit: '50mb' }), express.urlencoded({ limit: '50mb', extended: true }), adminRoutes);
app.use('/api', express.json({ limit: '100kb' }), express.urlencoded({ limit: '100kb', extended: true }), publicRoutes);

if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../dist')));

    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, '../dist', 'index.html'));
    });
}

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    startAutoSyncScheduler();
});