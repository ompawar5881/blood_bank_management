const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../utils/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// POST /api/requests - logged-in user submits a blood request
router.post('/', requireAuth, (req, res) => {
  const { patientName, bloodGroup, city, phone, message } = req.body;
  if (!patientName || !bloodGroup || !city || !phone) {
    return res.status(400).json({ error: 'Patient name, blood group, city and phone are required.' });
  }

  const db = readDB();
  const request = {
    id: db.nextRequestId++,
    userId: req.session.userId,
    requestedBy: req.session.fullName,
    patientName,
    bloodGroup,
    city,
    phone,
    message: message || '',
    status: 'pending', // pending | approved | rejected
    createdAt: new Date().toISOString()
  };
  db.requests.push(request);
  writeDB(db);

  res.status(201).json({ message: 'Request submitted.', request });
});

// GET /api/requests - admin sees all, normal user sees only their own
router.get('/', requireAuth, (req, res) => {
  const db = readDB();
  if (req.session.role === 'admin') {
    return res.json({ requests: db.requests });
  }
  const mine = db.requests.filter(r => r.userId === req.session.userId);
  res.json({ requests: mine });
});

// PUT /api/requests/:id/status - admin approves/rejects a request
router.put('/:id/status', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const db = readDB();
  const request = db.requests.find(r => r.id === id);
  if (!request) return res.status(404).json({ error: 'Request not found.' });

  request.status = status;
  writeDB(db);
  res.json({ message: 'Request updated.', request });
});

// DELETE /api/requests/:id - admin only
router.delete('/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const db = readDB();
  const before = db.requests.length;
  db.requests = db.requests.filter(r => r.id !== id);
  if (db.requests.length === before) {
    return res.status(404).json({ error: 'Request not found.' });
  }
  writeDB(db);
  res.json({ message: 'Request deleted.' });
});

module.exports = router;
