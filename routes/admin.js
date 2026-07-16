const express = require('express');
const router = express.Router();
const { readDB } = require('../utils/db');
const { requireAdmin } = require('../middleware/auth');

// GET /api/admin/stats
router.get('/stats', requireAdmin, (req, res) => {
  const db = readDB();
  const totalDonors = db.donors.length;
  const availableDonors = db.donors.filter(d => d.available).length;
  const totalRequests = db.requests.length;
  const pendingRequests = db.requests.filter(r => r.status === 'pending').length;
  const approvedRequests = db.requests.filter(r => r.status === 'approved').length;
  const rejectedRequests = db.requests.filter(r => r.status === 'rejected').length;
  const totalUsers = db.users.filter(u => u.role === 'user').length;

  res.json({
    totalDonors,
    availableDonors,
    totalRequests,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
    totalUsers
  });
});

module.exports = router;
