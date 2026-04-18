import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LocationMapPage from './pages/LocationMapPage';
import IncidentsPage from './pages/IncidentsPage';
import SOSHistoryPage from './pages/SOSHistoryPage';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    setIsAuthenticated(!!token);
  }, []);

  return (
    <Router>
      {!isAuthenticated ? (
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={() => setIsAuthenticated(true)} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      ) : (
        <div className="app-container">
          <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <div className="main-content">
            <Sidebar isOpen={sidebarOpen} />
            <div className="content-area">
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/location-map" element={<LocationMapPage />} />
                <Route path="/incidents" element={<IncidentsPage />} />
                <Route path="/sos-history" element={<SOSHistoryPage />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </div>
          </div>
        </div>
      )}
    </Router>
  );
}

export default App;
