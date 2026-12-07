# ELEVATE-SDE-Task-4 
A full-stack web application built with **React (Vite)**, **Node.js**, **Express**, and **MySQL** that enables citizens to request certificates, track application status in real time, and verify issued credentials, while providing administrators with a JWT-protected dashboard to review applications and manage certificate validity.

---

## Features

### Citizen Portal
* **Request Certificate (`/request`):** Submit applicant details (`Name`, `Phone`, `Gender`, `City`, `State`) and receive an instant database-generated Application ID (`APP-...`).
* **Track Application (`/track`):** Query live application status (`Pending`, `Approved`, or `Rejected`) and submission timestamp using an Application ID.
* **Verify Certificate (`/verify`):** Authenticate an issued Certificate ID (`CERT-...`) to view holder details, issue date, and real-time validity status (`Valid` or `Revoked`).

### Admin Dashboard (JWT Protected)
* **Admin Login (`/admin/login`):** Authenticate admin credentials against MySQL to obtain a signed JWT token.
* **Manage Applications (`/admin/applications`):** View all incoming requests, approve pending applications (automatically generating a `CERT-...` ID), or reject invalid requests.
* **Issued Certificates (`/admin/certificates`):** View all issued certificates and revoke compromised or invalid certificates with one click.

---

## Tech Stack

* **Frontend:** React 18, React Router v6, Vite, CSS3
* **Backend:** Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), CORS, `dotenv`
* **Database:** MySQL (`mysql2/promise`)

---

## Project Structure

```text
ELEVATE-SDE-Task-4/
├── backend/
│   ├── db.js               # MySQL connection pool configuration
│   ├── server.js           # Express server & REST API routes
│   ├── package.json        # Backend dependencies & scripts
│   └── .env.example        # Environment variable template
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── context/
│   │   │   └── CredVaultContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── RequestCertificate.jsx
│   │   │   ├── TrackApplication.jsx
│   │   │   ├── VerifyCertificate.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── AdminApplications.jsx
│   │   │   └── AdminCertificates.jsx
│   │   ├── services/
│   │   │   └── api.js      # Frontend API service layer
│   │   ├── App.jsx         # Client-side routing
│   │   ├── main.jsx        # React entry point
│   │   └── styles.css      # Application styling
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/            # Workflow screenshots for documentation
├── .gitignore
└── README.md
