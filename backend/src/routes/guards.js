const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, requireRole } = require('../middlewares/auth');

const router = express.Router();

// GET all guards (Only owner can view all)
router.get('/', authenticateToken, requireRole('owner'), async (req, res) => {
  try {
    const employees = await db.getEmployees();
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving employee guards', error: err.message });
  }
});

// GET single guard by ID
router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    // Employees can only fetch their own details, owner can fetch anyone's
    if (req.user.role === 'employee' && req.user.employeeId !== parseInt(id)) {
      return res.status(403).json({ message: 'Access denied: Cannot view other guard profiles' });
    }

    const employee = await db.getEmployeeById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee guard not found' });
    }
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving guard profile', error: err.message });
  }
});

// UPDATE guard profile details
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, phone, skills, experienceYears, status } = req.body;

  try {
    // Authorization check
    if (req.user.role === 'employee' && req.user.employeeId !== parseInt(id)) {
      return res.status(403).json({ message: 'Access denied: Cannot update other guard profiles' });
    }

    // Guard can't change their own status to bypass assignments, but owner can change it
    let targetStatus = status;
    if (req.user.role === 'employee') {
      const existing = await db.getEmployeeById(id);
      targetStatus = existing ? existing.status : 'active'; // retain original status
    }

    const updated = await db.updateEmployee(
      id,
      firstName,
      lastName,
      phone,
      skills,
      experienceYears,
      targetStatus
    );

    if (!updated) {
      return res.status(404).json({ message: 'Employee guard not found' });
    }

    res.json({ message: 'Profile updated successfully', profile: updated });
  } catch (err) {
    res.status(500).json({ message: 'Error updating guard profile', error: err.message });
  }
});

module.exports = router;
