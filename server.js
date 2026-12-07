const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'elevate_task4_secret';

// Middleware (MUST be placed before routes)
app.use(cors());
app.use(express.json());

// JWT Verification Middleware for Admin Routes
function verifyAdminToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
  }
}

// ==========================================
// 1. CITIZEN ROUTES
// ==========================================

// Submit a new certificate request
app.post('/api/applications', async (req, res) => {
  try {
    const { name, phone, gender, city, state } = req.body;

    if (!name || !phone || !gender || !city || !state) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const applicationId = `APP-${Date.now()}`;

    await db.query(
      `INSERT INTO applications (applicationId, name, phone, gender, city, state, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [applicationId, name.trim(), phone.trim(), gender, city.trim(), state]
    );

    res.status(201).json({
      message: 'Application submitted successfully',
      applicationId,
    });
  } catch (err) {
    console.error('Error submitting application:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error while submitting application' });
  }
});

// Track application status by applicationId
app.get('/api/applications/track/:applicationId', async (req, res) => {
  try {
    const { applicationId } = req.params;
    const [rows] = await db.query(
      `SELECT applicationId, name, phone, gender, city, state, status, submittedAt
       FROM applications
       WHERE applicationId = ?`,
      [applicationId.trim()]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: `Application "${applicationId}" not found.` });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error tracking application:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error while tracking application' });
  }
});

// Verify certificate by certificateId (joins applications for name & phone)
app.get('/api/certificates/verify/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;
    const [rows] = await db.query(
      `SELECT c.certificateId, c.applicationId, c.issuedOn, c.status,
              a.name, a.phone, a.city, a.state
       FROM certificates c
       JOIN applications a ON c.applicationId = a.applicationId
       WHERE c.certificateId = ?`,
      [certificateId.trim()]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: `Certificate "${certificateId}" not found.` });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error verifying certificate:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error while verifying certificate' });
  }
});

// ==========================================
// 2. ADMIN ROUTES
// ==========================================

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const [rows] = await db.query(
      'SELECT id, username FROM admins WHERE username = ? AND password = ?',
      [username.trim(), password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid admin username or password.' });
    }

    const token = jwt.sign(
      { id: rows[0].id, username: rows[0].username },
      JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({ message: 'Login successful', token });
  } catch (err) {
    console.error('Error during admin login:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error during login' });
  }
});

// Get all applications (Admin)
app.get('/api/admin/applications', verifyAdminToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT applicationId, name, phone, gender, city, state, status, submittedAt
       FROM applications
       ORDER BY submittedAt DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching applications:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error fetching applications' });
  }
});

// Approve application & generate certificate (Admin)
app.patch('/api/admin/applications/:applicationId/approve', verifyAdminToken, async (req, res) => {
  try {
    const { applicationId } = req.params;

    const [apps] = await db.query(
      'SELECT * FROM applications WHERE applicationId = ?',
      [applicationId]
    );

    if (apps.length === 0) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (apps[0].status !== 'Pending') {
      return res.status(400).json({ message: `Application is already ${apps[0].status}.` });
    }

    // Update application status to Approved
    await db.query(
      `UPDATE applications SET status = 'Approved' WHERE applicationId = ?`,
      [applicationId]
    );

    // Issue certificate in certificates table
    const certificateId = `CERT-${Date.now()}`;
    await db.query(
      `INSERT INTO certificates (certificateId, applicationId, status)
       VALUES (?, ?, 'Valid')`,
      [certificateId, applicationId]
    );

    res.json({
      message: 'Application approved and certificate issued.',
      certificateId,
    });
  } catch (err) {
    console.error('Error approving application:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error approving application' });
  }
});

// Reject application (Admin)
app.patch('/api/admin/applications/:applicationId/reject', verifyAdminToken, async (req, res) => {
  try {
    const { applicationId } = req.params;

    const [result] = await db.query(
      `UPDATE applications SET status = 'Rejected' WHERE applicationId = ? AND status = 'Pending'`,
      [applicationId]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ message: 'Pending application not found.' });
    }

    res.json({ message: 'Application rejected.' });
  } catch (err) {
    console.error('Error rejecting application:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error rejecting application' });
  }
});

// Get all issued certificates (Admin)
app.get('/api/admin/certificates', verifyAdminToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.certificateId, c.applicationId, c.issuedOn, c.status,
              a.name, a.phone, a.city, a.state
       FROM certificates c
       JOIN applications a ON c.applicationId = a.applicationId
       ORDER BY c.issuedOn DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching certificates:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error fetching certificates' });
  }
});

// Revoke certificate (Admin — supports both GET and PATCH to match api.js)
app.all('/api/admin/certificates/:certificateId/revoke', verifyAdminToken, async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'PATCH') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { certificateId } = req.params;

    const [result] = await db.query(
      `UPDATE certificates SET status = 'Revoked' WHERE certificateId = ? AND status = 'Valid'`,
      [certificateId]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ message: 'Valid certificate not found.' });
    }

    res.json({ message: 'Certificate revoked successfully.' });
  } catch (err) {
    console.error('Error revoking certificate:', err);
    res.status(500).json({ message: err.sqlMessage || 'Server error revoking certificate' });
  }
});

// Verify MySQL connection on server startup
db.getConnection()
  .then((conn) => {
    console.log('MySQL Database connected successfully.');
    conn.release();
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
  });

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});