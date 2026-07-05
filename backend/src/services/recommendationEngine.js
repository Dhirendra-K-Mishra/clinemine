const { db } = require('../config/db');

/**
 * Checks if two date ranges overlap.
 */
const isOverlapping = (start1, end1, start2, end2) => {
  const s1 = new Date(start1);
  const e1 = new Date(end1);
  const s2 = new Date(start2);
  const e2 = new Date(end2);
  return s1 <= e2 && s2 <= e1;
};

/**
 * Suggests best matching security guards for a specific site and date range.
 * 
 * @param {number} siteId - ID of the site
 * @param {string} startDate - Start of deployment (YYYY-MM-DD)
 * @param {string} endDate - End of deployment (YYYY-MM-DD)
 * @param {number} [excludeEmployeeId] - Optional guard ID to exclude (e.g. the guard being replaced)
 */
const suggestReplacementGuards = async (siteId, startDate, endDate, excludeEmployeeId = null) => {
  // 1. Get site details
  const site = await db.getSiteById(siteId);
  if (!site) {
    throw new Error('Site not found');
  }

  const reqSkills = site.required_skills || [];
  const minExp = site.min_experience_years || 0;

  // 2. Get all employees (guards)
  const allEmployees = await db.getEmployees();

  // 3. Get all active assignments to check for schedule overlaps
  const allAssignments = await db.getAssignments();

  const recommendations = [];

  for (const emp of allEmployees) {
    // Exclude if it's the guard to be replaced or if guard is inactive/on leave
    if (excludeEmployeeId && emp.id === parseInt(excludeEmployeeId)) {
      continue;
    }
    if (emp.status !== 'active') {
      continue;
    }

    // A. Check for schedule overlaps
    const guardAssignments = allAssignments.filter(
      a => a.employee_id === emp.id && a.status === 'active'
    );
    
    let isBusy = false;
    let overlappingSiteName = '';
    
    for (const ass of guardAssignments) {
      if (isOverlapping(startDate, endDate, ass.start_date, ass.end_date)) {
        isBusy = true;
        overlappingSiteName = ass.site_name;
        break; // Guard is busy during this period
      }
    }

    // B. Calculate Skill Match
    const guardSkills = emp.skills || [];
    let matchedSkills = [];
    let skillMatchScore = 100; // Default to 100 if no skills required

    if (reqSkills.length > 0) {
      matchedSkills = reqSkills.filter(skill => 
        guardSkills.some(gSkill => gSkill.toLowerCase() === skill.toLowerCase())
      );
      skillMatchScore = Math.round((matchedSkills.length / reqSkills.length) * 100);
    }

    // C. Calculate Experience Match
    const guardExp = emp.experience_years || 0;
    const meetsExperience = guardExp >= minExp;
    
    // D. Calculate Recommendation Score (Weighted: 60% skills, 40% experience)
    // Experience capped at 10 years for scoring comparison purposes (10 yrs = 100%)
    const expBaseScore = Math.min((guardExp / (minExp || 5)) * 100, 100);
    
    let score = Math.round((skillMatchScore * 0.6) + (expBaseScore * 0.4));
    
    // Penalize if doesn't meet minimum experience
    if (!meetsExperience) {
      score = Math.max(0, score - 20);
    }

    // Penalize if already busy with another shift (we still suggest them, but prioritize free guards)
    if (isBusy) {
      score = Math.max(0, score - 40);
    }

    recommendations.push({
      employee_id: emp.id,
      first_name: emp.first_name,
      last_name: emp.last_name,
      phone: emp.phone,
      email: emp.email,
      skills: guardSkills,
      experience_years: guardExp,
      matched_skills: matchedSkills,
      unmatched_skills: reqSkills.filter(s => !matchedSkills.includes(s)),
      skill_match_percentage: skillMatchScore,
      meets_experience_requirement: meetsExperience,
      is_available: !isBusy,
      current_deployment: isBusy ? overlappingSiteName : null,
      recommendation_score: score
    });
  }

  // Sort by recommendation score descending
  return recommendations.sort((a, b) => b.recommendation_score - a.recommendation_score);
};

module.exports = { suggestReplacementGuards };
