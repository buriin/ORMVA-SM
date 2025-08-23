import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import Dashboard from  './pages/Dashboard';
import HomePage from './pages/HomePage';
import { Navigate } from 'react-router-dom';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Route principale - Homepage */}
        <Route path="/" element={<HomePage />} />
        
        {/* Route de connexion */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Route dashboard (protégée) */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        
        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;