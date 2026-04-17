import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Shield, Home, FileText, Settings, LogOut } from 'lucide-react';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Claims from './pages/Claims';
import Admin from './pages/Admin';

const Navigation = ({ auth }) => {
    const location = useLocation();
    if (!auth.isAuthenticated || location.pathname === '/' || location.pathname === '/admin') return null;
    
    return (
        <div className="bottom-nav">
            <Link to="/dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                <Home size={20} />
                <span>Home</span>
            </Link>
            <Link to="/claims" className={`nav-item ${location.pathname === '/claims' ? 'active' : ''}`}>
                <FileText size={20} />
                <span>Claims</span>
            </Link>
            {auth.role === 'admin' && (
                <Link to="/admin" className={`nav-item`}>
                    <Settings size={20} />
                    <span>Admin</span>
                </Link>
            )}
        </div>
    );
};

export default function App() {
  const [auth, setAuth] = useState({ isAuthenticated: false, role: null });

  const handleLogout = () => {
      setAuth({ isAuthenticated: false, role: null });
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        {auth.isAuthenticated && (
            <header className="header animate-fade-in">
              <h1><Shield size={24} color="var(--color-primary)" /> Insurly</h1>
              <button className="logout-btn flex-row" style={{gap: '4px'}} onClick={handleLogout}>
                  <LogOut size={14} /> Exit
              </button>
            </header>
        )}

        <main className="content animate-slide-up">
          <Routes>
            <Route path="/" element={!auth.isAuthenticated ? <Login setAuth={setAuth} /> : <Navigate to={auth.role === 'admin' ? "/admin" : "/dashboard"} />} />
            <Route path="/onboarding" element={auth.isAuthenticated ? <Onboarding /> : <Navigate to="/" />} />
            <Route path="/dashboard" element={auth.isAuthenticated ? <Dashboard /> : <Navigate to="/" />} />
            <Route path="/claims" element={auth.isAuthenticated ? <Claims /> : <Navigate to="/" />} />
            <Route path="/admin" element={auth.isAuthenticated && auth.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
          </Routes>
        </main>

        <Navigation auth={auth} />
      </div>
    </BrowserRouter>
  );
}
