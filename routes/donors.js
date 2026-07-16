const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../utils/db');
const { requireAdmin } = require('../middleware/auth');

// GET /api/donors?bloodGroup=O+&city=Pune
// Public search endpoint used by search.html
router.get('/', (req, res) => {
  const { bloodGroup, city } = req.query;
  const db = readDB();
  let results = db.donors;

  if (bloodGroup && bloodGroup !== 'Select Blood Group') {
    results = results.filter(d => d.bloodGroup === bloodGroup);
  }
  if (city && city.trim() !== '') {
    const term = city.trim().toLowerCase();
    results = results.filter(d => d.city.toLowerCase().includes(term));
  }

  res.json({ donors: results });
});

// POST /api/donors - admin only, used by donor.html "Add Donor" form
router.post('/', requireAdmin, (req, res) => {
  const { name, bloodGroup, city, phone } = req.body;
  if (!name || !bloodGroup || !city || !phone) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const db = readDB();
  const donor = {
    id: db.nextDonorId++,
    name,
    bloodGroup,
    city,
    phone,
    available: true
  };
  db.donors.push(donor);
  writeDB(db);

  res.status(201).json({ message: 'Donor added.', donor });
});

// PUT /api/donors/:id/availability - admin only, toggle available status
router.put('/:id/availability', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { available } = req.body;
  const db = readDB();
  const donor = db.donors.find(d => d.id === id);
  if (!donor) return res.status(404).json({ error: 'Donor not found.' });

  donor.available = !!available;
  writeDB(db);
  res.json({ message: 'Donor updated.', donor });
});

// DELETE /api/donors/:id - admin only
router.delete('/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const db = readDB();
  const before = db.donors.length;
  db.donors = db.donors.filter(d => d.id !== id);
  if (db.donors.length === before) {
    return res.status(404).json({ error: 'Donor not found.' });
  }
  writeDB(db);
  res.json({ message: 'Donor removed.' });
});

module.exports = router;
