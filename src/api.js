const BASE_URL = "http://localhost:5000/api";

const authHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
});

const handleResponse = async (r, fallbackMsg) => {
  const data = await r.json();
  if (!r.ok) throw new Error(data.message || fallbackMsg);
  return data;
};

export const api = {
  // Citizen APIs
  submitApplication: (formData) =>
    fetch(`${BASE_URL}/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    }).then((r) => handleResponse(r, "Submission failed")),

  trackApplication: (applicationId) =>
    fetch(`${BASE_URL}/applications/track/${applicationId}`)
      .then((r) => handleResponse(r, "Application not found")),

  verifyCertificate: (certificateId) =>
    fetch(`${BASE_URL}/certificates/verify/${certificateId}`)
      .then((r) => handleResponse(r, "Certificate not found")),

  // Admin APIs
  adminLogin: (credentials) =>
    fetch(`${BASE_URL}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    }).then((r) => handleResponse(r, "Invalid login")),

  getApplications: () =>
    fetch(`${BASE_URL}/admin/applications`, { headers: authHeader() })
      .then((r) => handleResponse(r, "Failed to load applications")),

  approveApplication: (applicationId) =>
    fetch(`${BASE_URL}/admin/applications/${applicationId}/approve`, {
      method: "PATCH",
      headers: authHeader(),
    }).then((r) => handleResponse(r, "Failed to approve application")),

  rejectApplication: (applicationId) =>
    fetch(`${BASE_URL}/admin/applications/${applicationId}/reject`, {
      method: "PATCH",
      headers: authHeader(),
    }).then((r) => handleResponse(r, "Failed to reject application")),

  getCertificates: () =>
    fetch(`${BASE_URL}/admin/certificates`, { headers: authHeader() })
      .then((r) => handleResponse(r, "Failed to load certificates")),

  revokeCertificate: (certificateId) =>
    fetch(`${BASE_URL}/admin/certificates/${certificateId}/revoke`, {
      method: "GET",
      headers: authHeader(),
    }).then((r) => handleResponse(r, "Failed to revoke certificate")),
};