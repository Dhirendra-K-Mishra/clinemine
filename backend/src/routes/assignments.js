const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, requireRole } = require('../middlewares/auth');
const { suggestReplacementGuards } = require('../services/recommendationEngine');

const router = express.Router();

// GET all assignments (Owner gets all, Employee gets only their own)
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role === 'owner') {
      const assignments = await db.getAssignments();
      return res.json(assignments);
    } else {
      if (!req.user.employeeId) {
        return res.status(400).json({ message: 'Employee profile not set' });
      }
      const assignments = await db.getAssignmentsByEmployeeId(req.user.employeeId);
      return res.json(assignments);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving assignments', error: err.message });
  }
});

// GET replacement / matching suggestions dynamically (Only Owner)
// GET /api/assignments/suggest?siteId=1&startDate=2026-07-01&endDate=2026-07-31&excludeEmployeeId=3
router.get('/suggest', authenticateToken, requireRole('owner'), async (req, res) => {
  const { siteId, startDate, endDate, excludeEmployeeId } = req.query;

  try {
    if (!siteId || !startDate || !endDate) {
      return res.status(400).json({ message: 'Missing query parameters: siteId, startDate, endDate are required' });
    }

    const suggestions = await suggestReplacementGuards(
      siteId,
      startDate,
      endDate,
      excludeEmployeeId ? parseInt(excludeEmployeeId) : null
    );

    res.json({
      site_id: parseInt(siteId),
      start_date: startDate,
      end_date: endDate,
      suggestions
    });
  } catch (err) {
    res.status(500).json({ message: 'Error generating suggestions', error: err.message });
  }
});

// CREATE a new assignment (Only Owner)
router.post('/', authenticateToken, requireRole('owner'), async (req, res) => {
  const { siteId, employeeId, startDate, endDate } = req.body;

  try {
    if (!siteId || !employeeId || !startDate || !endDate) {
      return res.status(400).json({ message: 'Missing fields: siteId, employeeId, startDate, endDate are required' });
    }

    const newAssignment = await db.createAssignment(siteId, employeeId, startDate, endDate);
    res.status(201).json({ message: 'Assignment created successfully', assignment: newAssignment });
  } catch (err) {
    res.status(500).json({ message: 'Error creating assignment', error: err.message });
  }
});

// UPDATE assignment status (Owner can set completed/cancelled, Employee can request leave/replacement by setting status)
router.put('/:id/status', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    // Validation for Employee vs Owner permissions
    if (req.user.role === 'employee') {
      // Employees can only request cancellations on their own assignments
      const allAssignments = await db.getAssignments();
      const assignment = allAssignments.find(a => a.id === parseInt(id));

      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }

      if (assignment.employee_id !== req.user.employeeId) {
        return res.status(403).json({ message: 'Access denied: Not your assignment' });
      }

      if (status !== 'cancelled') {
        return res.status(400).json({ message: 'Employees can only set status to cancelled (to request leave)' });
      }
    }

    const updated = await db.updateAssignmentStatus(id, status);
    if (!updated) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json({ message: 'Assignment status updated successfully', assignment: updated });
  } catch (err) {
    res.status(500).json({ message: 'Error updating assignment status', error: err.message });
  }
});

// DELETE assignment (Only Owner)
router.delete('/:id', authenticateToken, requireRole('owner'), async (req, res) => {
  const { id } = req.params;
  try {
    await db.deleteAssignment(id);
    res.json({ message: 'Assignment deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting assignment', error: err.message });
  }
});

module.exports = router;
