const express = require('express');
const router = express.Router();
const { readDB, writeDB, hashPassword, verifyPassword } = require('../utils/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { fullName, email, password, confirmPassword } = req.body;

  if (!fullName || !email || !password || !confirmPassword) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const db = readDB();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: db.nextUserId++,
    fullName,
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    role: 'user',
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  writeDB(db);

  return res.status(201).json({ message: 'Registration successful. Please log in.' });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  req.session.userId = user.id;
  req.session.role = user.role;
  req.session.fullName = user.fullName;

  return res.json({
    message: 'Login successful.',
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out.' });
  });
});

// GET /api/auth/session -> who am I
router.get('/session', (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.json({ loggedIn: false });
  }
  return res.json({
    loggedIn: true,
    user: { id: req.session.userId, fullName: req.session.fullName, role: req.session.role }
  });
});

// POST /api/auth/forgot-password
// Simplified flow (no email sending): looks up the account by email, then
// lets the user set a new password directly. In a production system this
// would instead email a time-limited reset link/token.
router.post('/forgot-password', (req, res) => {
  const { email, newPassword, confirmPassword } = req.body;
  if (!email || !newPassword || !confirmPassword) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'No account found with that email.' });
  }

  user.passwordHash = hashPassword(newPassword);
  writeDB(db);

  return res.json({ message: 'Password updated. Please log in with your new password.' });
});

module.exports = router;
