const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db } = require('../config/db');
const { JWT_SECRET, authenticateToken } = require('../middlewares/auth');

const router = express.Router();

// Register a new employee guard
router.post('/register', async (req, res) => {
  const { email, password, firstName, lastName, phone, skills, experienceYears } = req.body;

  try {
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existingUser = await db.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await db.createUser(email, hashedPassword, 'employee');
    
    const employee = await db.createEmployee(
      user.id,
      firstName,
      lastName,
      phone || '',
      skills || [],
      experienceYears || 0
    );

    res.status(201).json({
      message: 'Employee guard registered successfully',
      user: { id: user.id, email: user.email, role: user.role },
      profile: employee
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during registration', error: err.message });
  }
});

// Login for both owner / employee
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    let profile = null;
    if (user.role === 'employee') {
      profile = await db.getEmployeeByUserId(user.id);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, employeeId: profile ? profile.id : null },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, role: user.role },
      profile
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login', error: err.message });
  }
});

// Fetch current user's profile information
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await db.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let profile = null;
    if (user.role === 'employee') {
      profile = await db.getEmployeeByUserId(user.id);
    }

    res.json({
      user: { id: user.id, email: user.email, role: user.role },
      profile
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching user details', error: err.message });
  }
});

module.exports = router;
