const express = require('express');
const { db } = require('../config/db');
const { authenticateToken, requireRole } = require('../middlewares/auth');

const router = express.Router();

// GET all deployment sites
router.get('/', authenticateToken, async (req, res) => {
  try {
    const sites = await db.getSites();
    res.json(sites);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving security sites', error: err.message });
  }
});

// GET single site details
router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const site = await db.getSiteById(id);
    if (!site) {
      return res.status(404).json({ message: 'Security site not found' });
    }
    res.json(site);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving site details', error: err.message });
  }
});

// CREATE a new security site (Only Owner)
router.post('/', authenticateToken, requireRole('owner'), async (req, res) => {
  const { name, address, requiredSkills, minExperienceYears } = req.body;

  try {
    if (!name || !address) {
      return res.status(400).json({ message: 'Name and Address are required' });
    }

    const newSite = await db.createSite(name, address, requiredSkills || [], minExperienceYears || 0);
    res.status(201).json({ message: 'Security site created successfully', site: newSite });
  } catch (err) {
    res.status(500).json({ message: 'Error creating security site', error: err.message });
  }
});

// UPDATE a security site (Only Owner)
router.put('/:id', authenticateToken, requireRole('owner'), async (req, res) => {
  const { id } = req.params;
  const { name, address, requiredSkills, minExperienceYears } = req.body;

  try {
    const updated = await db.updateSite(id, name, address, requiredSkills, minExperienceYears);
    if (!updated) {
      return res.status(404).json({ message: 'Security site not found' });
    }
    res.json({ message: 'Security site updated successfully', site: updated });
  } catch (err) {
    res.status(500).json({ message: 'Error updating security site', error: err.message });
  }
});

// DELETE a security site (Only Owner)
router.delete('/:id', authenticateToken, requireRole('owner'), async (req, res) => {
  const { id } = req.params;
  try {
    await db.deleteSite(id);
    res.json({ message: 'Security site and its assignments deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting security site', error: err.message });
  }
});

module.exports = router;
