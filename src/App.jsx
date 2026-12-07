import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CredVaultProvider } from './context/CredVaultContext';
import Navbar from './components/Navbar';

import Home from './pages/Home';
import RequestCertificate from './pages/RequestCertificate';
import TrackApplication from './pages/TrackApplication';
import VerifyCertificate from './pages/VerifyCertificate';
import AdminLogin from './pages/AdminLogin';
import AdminApplications from './pages/AdminApplications';
import AdminCertificates from './pages/AdminCertificates';

export default function App() {
  return (
    <CredVaultProvider>
      <BrowserRouter>
        <Navbar />
        <main className="container" style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
          <Routes>
            {/* Public / Citizen Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/request" element={<RequestCertificate />} />
            <Route path="/track" element={<TrackApplication />} />
            <Route path="/verify" element={<VerifyCertificate />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/applications" element={<AdminApplications />} />
            <Route path="/admin/certificates" element={<AdminCertificates />} />

            {/* Fallback for unknown URLs */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </CredVaultProvider>
  );
}