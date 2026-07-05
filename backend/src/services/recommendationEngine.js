const { db } = require('../config/db');

/**
 * CONFIGURATION: Algorithm Weights
 * Adjust these values to tune the recommendation engine. 
 * Ensure the sum of the primary weights equals 1.0 (100%).
 */
const SCORING_CONFIG = {
  WEIGHT_SKILLS: 0.60,      // 60% importance on matching required skills
  WEIGHT_EXPERIENCE: 0.40,  // 40% importance on years of experience
  MAX_EXPERIENCE_CAP: 10,   // Cap experience at 10 years to prevent skewed data
  PENALTY_BUSY: 40,         // Point deduction if guard is already assigned a shift
  PENALTY_INEXPERIENCED: 20 // Point deduction if guard doesn't meet minimum site experience
};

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
 * Suggests the best matching security guards for a specific site and date range.
 * * @param {number} siteId - ID of the site
 * @param {string} startDate - Start of deployment (YYYY-MM-DD)
 * @param {string} endDate - End of deployment (YYYY-MM-DD)
 * @param {number} [excludeEmployeeId] - Optional guard ID to exclude
 */
const suggestReplacementGuards = async (siteId, startDate, endDate, excludeEmployeeId = null) => {
  // 1. Fetch data from the database layer
  const site = await db.getSiteById(siteId);
  if (!site) throw new Error('Site not found');

  const reqSkills = site.required_skills || [];
  const minExp = site.min_experience_years || 0;

  const allEmployees = await db.getEmployees();
  const allAssignments = await db.getAssignments();

  const recommendations = [];

  // 2. Iterate and score each available guard
  for (const emp of allEmployees) {
    // Hard Filter: Exclude the guard being replaced and anyone not actively working
    if (excludeEmployeeId && emp.id === parseInt(excludeEmployeeId)) continue;
    if (emp.status !== 'active') continue;

    // --- Metric 1: Availability ---
    const guardAssignments = allAssignments.filter(
      a => a.employee_id === emp.id && a.status === 'active'
    );
    
    let isBusy = false;
    let overlappingSiteName = '';
    
    for (const ass of guardAssignments) {
      if (isOverlapping(startDate, endDate, ass.start_date, ass.end_date)) {
        isBusy = true;
        overlappingSiteName = ass.site_name;
        break; 
      }
    }

    // --- Metric 2: Skill Match (S) ---
    const guardSkills = emp.skills || [];
    let matchedSkills = [];
    let skillMatchScore = 100; // Default to 100 if the site requires no specific skills

    if (reqSkills.length > 0) {
      matchedSkills = reqSkills.filter(skill => 
        guardSkills.some(gSkill => gSkill.toLowerCase() === skill.toLowerCase())
      );
      skillMatchScore = (matchedSkills.length / reqSkills.length) * 100;
    }

    // --- Metric 3: Experience (E) ---
    const guardExp = emp.experience_years || 0;
    const meetsExperience = guardExp >= minExp;
    
    // Normalize experience to a 0-100 scale using the configured cap
    const expBaseScore = Math.min((guardExp / SCORING_CONFIG.MAX_EXPERIENCE_CAP) * 100, 100);
    
    // --- Final Algorithm Execution ---
    // S = Final Score, w_s = Skill Weight, S = Skill Score, w_e = Experience Weight, E = Experience Score
    let score = (SCORING_CONFIG.WEIGHT_SKILLS * skillMatchScore) + 
                (SCORING_CONFIG.WEIGHT_EXPERIENCE * expBaseScore);
    
    score = Math.round(score); // Round to nearest whole number for clean UI presentation
    
    // Apply defined penalties
    if (!meetsExperience) {
      score = Math.max(0, score - SCORING_CONFIG.PENALTY_INEXPERIENCED);
    }

    if (isBusy) {
      score = Math.max(0, score - SCORING_CONFIG.PENALTY_BUSY);
    }

    // 3. Construct the recommendation profile
    recommendations.push({
      employee_id: emp.id,
      first_name: emp.first_name,
      last_name: emp.last_name,
      phone: emp.phone,
      skills: guardSkills,
      experience_years: guardExp,
      matched_skills: matchedSkills,
      unmatched_skills: reqSkills.filter(s => !matchedSkills.includes(s)),
      skill_match_percentage: Math.round(skillMatchScore),
      meets_experience_requirement: meetsExperience,
      is_available: !isBusy,
      current_deployment: isBusy ? overlappingSiteName : null,
      recommendation_score: score
    });
  }

  // 4. Return sorted from highest score to lowest
  return recommendations.sort((a, b) => b.recommendation_score - a.recommendation_score);
};

module.exports = { suggestReplacementGuards };