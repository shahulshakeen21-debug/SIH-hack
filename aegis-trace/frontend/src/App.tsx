import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DashboardLayout from './components/layout/DashboardLayout';
import Intercepts from './pages/Intercepts';
import GeoIntelligence from './pages/GeoIntelligence';
import Forensics from './pages/Forensics';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Dashboard Routes */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="geo" element={<GeoIntelligence />} />
          <Route path="forensics" element={<Forensics />} />
          <Route path="intercepts" element={<Intercepts />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
