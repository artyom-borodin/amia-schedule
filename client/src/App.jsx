import React from 'react';
import { Routes, Route } from 'react-router-dom';
import SchedulePage from './pages/SchedulePage/SchedulePage';
import AdminPage from './pages/AdminPage/AdminPage';
import MainLayout from './app/layouts/MainLayout/MainLayout';

function App() {
    return (
        <MainLayout>
            <Routes>
                <Route path="/" element={<SchedulePage />} />
                <Route path="/admin" element={<AdminPage />} />
            </Routes>
        </MainLayout>
    );
}

export default App;