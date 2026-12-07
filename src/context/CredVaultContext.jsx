import React, { createContext, useContext, useState } from 'react';
import { api } from '../api';

const CredVaultContext = createContext();

export function CredVaultProvider({ children }) {
  const [applications, setApplications] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [isAdmin, setIsAdmin] = useState(!!localStorage.getItem('adminToken'));


  const submitApplication = async (formData) => {
    const res = await api.submitApplication(formData);
    return res.applicationId;
  };
  const trackApplication = async (applicationId) => {
    return await api.trackApplication(applicationId);
  };

  const verifyCertificate = async (certificateId) => {
    return await api.verifyCertificate(certificateId);
  };  


  const fetchApplications = async () => {
    const data = await api.getApplications();
    setApplications(data);
  };

  const approveApplication = async (applicationId) => {
    await api.approveApplication(applicationId);
    await fetchApplications();
  };

  const rejectApplication = async (applicationId) => {
    await api.rejectApplication(applicationId);
    await fetchApplications();
  };
  const fetchCertificates = async () => {
    const data = await api.getCertificates();
    setCertificates(data);
  };

  const revokeCertificate = async (certificateId) => {
    await api.revokeCertificate(certificateId);
    await fetchCertificates();
  };

  const loginAdmin = async (credentials) => {
    const data = await api.adminLogin(credentials);
    localStorage.setItem('adminToken', data.token);
    setIsAdmin(true);
  };

  const logoutAdmin = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
  };

  return (
      <CredVaultContext.Provider
        value={{
          applications,
          certificates,
          isAdmin,
          submitApplication,
          trackApplication,
          verifyCertificate,
          loginAdmin,
          logoutAdmin,
          fetchApplications,
          approveApplication,
          rejectApplication,
          fetchCertificates,
          revokeCertificate,
        }}
      >
        {children}
      </CredVaultContext.Provider>
  );
}

  export const useCredVault = () => useContext(CredVaultContext);
