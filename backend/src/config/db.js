const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

let pool = null;
let useMockDb = false;

// In-memory mock database state
const mockDb = {
  users: [],
  employees: [],
  sites: [],
  assignments: []
};

// Seed Helper for Mock DB (password: owner123 / employee123)
const seedMockDb = async () => {
  const hashedOwnerPassword = await bcrypt.hash('owner123', 10);
  const hashedEmployeePassword = await bcrypt.hash('employee123', 10);

  // 1. Users
  mockDb.users = [
    { id: 1, email: 'owner@security.com', password: hashedOwnerPassword, role: 'owner', created_at: new Date() },
    { id: 2, email: 'guard.john@security.com', password: hashedEmployeePassword, role: 'employee', created_at: new Date() },
    { id: 3, email: 'guard.sarah@security.com', password: hashedEmployeePassword, role: 'employee', created_at: new Date() },
    { id: 4, email: 'guard.david@security.com', password: hashedEmployeePassword, role: 'employee', created_at: new Date() },
    { id: 5, email: 'guard.elena@security.com', password: hashedEmployeePassword, role: 'employee', created_at: new Date() }
  ];

  // 2. Employees (Guards)
  mockDb.employees = [
    {
      id: 1,
      user_id: 2,
      first_name: 'John',
      last_name: 'Doe',
      phone: '+1 555-0101',
      skills: ['Armed Guarding', 'Patrolling', 'Crowd Control'],
      experience_years: 5,
      status: 'active',
      created_at: new Date()
    },
    {
      id: 2,
      user_id: 3,
      first_name: 'Sarah',
      last_name: 'Smith',
      phone: '+1 555-0102',
      skills: ['CCTV Monitoring', 'First Aid', 'Cybersecurity'],
      experience_years: 3,
      status: 'active',
      created_at: new Date()
    },
    {
      id: 3,
      user_id: 4,
      first_name: 'David',
      last_name: 'Jones',
      phone: '+1 555-0103',
      skills: ['Armed Guarding', 'First Aid', 'VIP Protection'],
      experience_years: 8,
      status: 'active',
      created_at: new Date()
    },
    {
      id: 4,
      user_id: 5,
      first_name: 'Elena',
      last_name: 'Rostova',
      phone: '+1 555-0104',
      skills: ['CCTV Monitoring', 'Patrolling', 'De-escalation'],
      experience_years: 2,
      status: 'on_leave', // Guard is on leave, so they shouldn't be recommended right away
      created_at: new Date()
    }
  ];

  // 3. Sites
  mockDb.sites = [
    {
      id: 1,
      name: 'Downtown Financial Bank',
      address: '456 Wall Street, New York, NY',
      required_skills: ['Armed Guarding', 'First Aid'],
      min_experience_years: 4,
      created_at: new Date()
    },
    {
      id: 2,
      name: 'Oakwood Shopping Mall',
      address: '789 Retail Ave, Los Angeles, CA',
      required_skills: ['CCTV Monitoring', 'Patrolling'],
      min_experience_years: 2,
      created_at: new Date()
    },
    {
      id: 3,
      name: 'Metropolis Corporate HQ',
      address: '101 Innovation Blvd, San Francisco, CA',
      required_skills: ['First Aid', 'Patrolling'],
      min_experience_years: 1,
      created_at: new Date()
    }
  ];

  // 4. Assignments
  mockDb.assignments = [
    {
      id: 1,
      site_id: 1,
      employee_id: 3, // David Jones (Armed Guarding, First Aid, 8 yrs)
      start_date: '2026-07-01',
      end_date: '2026-07-31',
      status: 'active',
      created_at: new Date()
    },
    {
      id: 2,
      site_id: 2,
      employee_id: 2, // Sarah Smith (CCTV Monitoring, First Aid, 3 yrs)
      start_date: '2026-07-01',
      end_date: '2026-07-15',
      status: 'active',
      created_at: new Date()
    }
  ];
};

const initDatabase = async () => {
  // Try connecting to PostgreSQL
  if (process.env.DATABASE_URL || (process.env.DB_HOST && process.env.DB_USER && process.env.DB_PASSWORD)) {
    try {
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'hrms_security',
        port: process.env.DB_PORT || 5432,
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
        connectionTimeoutMillis: 3000
      });

      // Quick test query to verify connection
      await pool.query('SELECT NOW()');
      console.log('Successfully connected to PostgreSQL Database.');
      
      // Setup tables if needed
      await setupTables();
    } catch (err) {
      console.error('PostgreSQL connection failed. Falling back to IN-MEMORY Mock Database.');
      console.error(`Error details: ${err.message}`);
      useMockDb = true;
      await seedMockDb();
    }
  } else {
    console.log('No database credentials found in environment. Falling back to IN-MEMORY Mock Database.');
    useMockDb = true;
    await seedMockDb();
  }
};

const setupTables = async () => {
  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'employee')),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS employees (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      phone VARCHAR(20),
      skills TEXT[] DEFAULT '{}',
      experience_years INTEGER DEFAULT 0 CHECK (experience_years >= 0),
      status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sites (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      address TEXT NOT NULL,
      required_skills TEXT[] DEFAULT '{}',
      min_experience_years INTEGER DEFAULT 0 CHECK (min_experience_years >= 0),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id SERIAL PRIMARY KEY,
      site_id INTEGER REFERENCES sites(id) ON DELETE CASCADE,
      employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  await pool.query(schema);
  console.log('PostgreSQL schema verified and ready.');

  // Check if owner exists, seed if empty
  const userCheck = await pool.query('SELECT COUNT(*) FROM users');
  if (parseInt(userCheck.rows[0].count) === 0) {
    console.log('PostgreSQL is empty. Seeding initial data...');
    const hashedOwnerPassword = await bcrypt.hash('owner123', 10);
    const hashedEmployeePassword = await bcrypt.hash('employee123', 10);

    // Insert Owner
    const ownerRes = await pool.query(
      "INSERT INTO users (email, password, role) VALUES ('owner@security.com', $1, 'owner') RETURNING id",
      [hashedOwnerPassword]
    );

    // Insert Employee users
    const guard1Res = await pool.query(
      "INSERT INTO users (email, password, role) VALUES ('guard.john@security.com', $1, 'employee') RETURNING id",
      [hashedEmployeePassword]
    );
    const guard2Res = await pool.query(
      "INSERT INTO users (email, password, role) VALUES ('guard.sarah@security.com', $1, 'employee') RETURNING id",
      [hashedEmployeePassword]
    );
    const guard3Res = await pool.query(
      "INSERT INTO users (email, password, role) VALUES ('guard.david@security.com', $1, 'employee') RETURNING id",
      [hashedEmployeePassword]
    );
    const guard4Res = await pool.query(
      "INSERT INTO users (email, password, role) VALUES ('guard.elena@security.com', $1, 'employee') RETURNING id",
      [hashedEmployeePassword]
    );

    // Insert Employee profile details
    await pool.query(
      "INSERT INTO employees (user_id, first_name, last_name, phone, skills, experience_years, status) VALUES ($1, 'John', 'Doe', '+1 555-0101', ARRAY['Armed Guarding', 'Patrolling', 'Crowd Control'], 5, 'active')",
      [guard1Res.rows[0].id]
    );
    await pool.query(
      "INSERT INTO employees (user_id, first_name, last_name, phone, skills, experience_years, status) VALUES ($1, 'Sarah', 'Smith', '+1 555-0102', ARRAY['CCTV Monitoring', 'First Aid', 'Cybersecurity'], 3, 'active')",
      [guard2Res.rows[0].id]
    );
    await pool.query(
      "INSERT INTO employees (user_id, first_name, last_name, phone, skills, experience_years, status) VALUES ($1, 'David', 'Jones', '+1 555-0103', ARRAY['Armed Guarding', 'First Aid', 'VIP Protection'], 8, 'active')",
      [guard3Res.rows[0].id]
    );
    await pool.query(
      "INSERT INTO employees (user_id, first_name, last_name, phone, skills, experience_years, status) VALUES ($1, 'Elena', 'Rostova', '+1 555-0104', ARRAY['CCTV Monitoring', 'Patrolling', 'De-escalation'], 2, 'on_leave')",
      [guard4Res.rows[0].id]
    );

    // Insert Sites
    const site1Res = await pool.query(
      "INSERT INTO sites (name, address, required_skills, min_experience_years) VALUES ('Downtown Financial Bank', '456 Wall Street, New York, NY', ARRAY['Armed Guarding', 'First Aid'], 4) RETURNING id"
    );
    const site2Res = await pool.query(
      "INSERT INTO sites (name, address, required_skills, min_experience_years) VALUES ('Oakwood Shopping Mall', '789 Retail Ave, Los Angeles, CA', ARRAY['CCTV Monitoring', 'Patrolling'], 2) RETURNING id"
    );
    const site3Res = await pool.query(
      "INSERT INTO sites (name, address, required_skills, min_experience_years) VALUES ('Metropolis Corporate HQ', '101 Innovation Blvd, San Francisco, CA', ARRAY['First Aid', 'Patrolling'], 1) RETURNING id"
    );

    // Insert Assignments
    await pool.query(
      "INSERT INTO assignments (site_id, employee_id, start_date, end_date, status) VALUES ($1, 3, '2026-07-01', '2026-07-31', 'active')",
      [site1Res.rows[0].id]
    );
    await pool.query(
      "INSERT INTO assignments (site_id, employee_id, start_date, end_date, status) VALUES ($1, 2, '2026-07-01', '2026-07-15', 'active')",
      [site2Res.rows[0].id]
    );

    console.log('PostgreSQL database seeded successfully.');
  }
};

// Generic db helper interface
const db = {
  isMock: () => useMockDb,
  query: async (text, params) => {
    if (!useMockDb && pool) {
      return await pool.query(text, params);
    }
    throw new Error('PostgreSQL Query called but mock database is active.');
  },

  // Users Auth Methods
  getUserByEmail: async (email) => {
    if (!useMockDb && pool) {
      const res = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      return res.rows[0];
    }
    return mockDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  getUserById: async (id) => {
    if (!useMockDb && pool) {
      const res = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
      return res.rows[0];
    }
    return mockDb.users.find(u => u.id === parseInt(id));
  },

  createUser: async (email, hashedPassword, role) => {
    if (!useMockDb && pool) {
      const res = await pool.query(
        'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING *',
        [email, hashedPassword, role]
      );
      return res.rows[0];
    }
    const newUser = {
      id: mockDb.users.length + 1,
      email,
      password: hashedPassword,
      role,
      created_at: new Date()
    };
    mockDb.users.push(newUser);
    return newUser;
  },

  // Employees Profile Methods
  getEmployees: async () => {
    if (!useMockDb && pool) {
      const res = await pool.query(`
        SELECT e.*, u.email 
        FROM employees e
        JOIN users u ON e.user_id = u.id
        ORDER BY e.id DESC
      `);
      return res.rows;
    }
    return mockDb.employees.map(e => {
      const u = mockDb.users.find(user => user.id === e.user_id);
      return { ...e, email: u ? u.email : '' };
    });
  },

  getEmployeeById: async (id) => {
    if (!useMockDb && pool) {
      const res = await pool.query(`
        SELECT e.*, u.email 
        FROM employees e
        JOIN users u ON e.user_id = u.id
        WHERE e.id = $1
      `, [id]);
      return res.rows[0];
    }
    const emp = mockDb.employees.find(e => e.id === parseInt(id));
    if (!emp) return null;
    const u = mockDb.users.find(user => user.id === emp.user_id);
    return { ...emp, email: u ? u.email : '' };
  },

  getEmployeeByUserId: async (userId) => {
    if (!useMockDb && pool) {
      const res = await pool.query(`
        SELECT e.*, u.email 
        FROM employees e
        JOIN users u ON e.user_id = u.id
        WHERE e.user_id = $1
      `, [userId]);
      return res.rows[0];
    }
    const emp = mockDb.employees.find(e => e.user_id === parseInt(userId));
    if (!emp) return null;
    const u = mockDb.users.find(user => user.id === emp.user_id);
    return { ...emp, email: u ? u.email : '' };
  },

  createEmployee: async (userId, firstName, lastName, phone, skills, experienceYears, status = 'active') => {
    if (!useMockDb && pool) {
      const res = await pool.query(
        'INSERT INTO employees (user_id, first_name, last_name, phone, skills, experience_years, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [userId, firstName, lastName, phone, skills, experienceYears, status]
      );
      return res.rows[0];
    }
    const newEmp = {
      id: mockDb.employees.length + 1,
      user_id: parseInt(userId),
      first_name: firstName,
      last_name: lastName,
      phone,
      skills: Array.isArray(skills) ? skills : [],
      experience_years: parseInt(experienceYears) || 0,
      status,
      created_at: new Date()
    };
    mockDb.employees.push(newEmp);
    return newEmp;
  },

  updateEmployee: async (id, firstName, lastName, phone, skills, experienceYears, status) => {
    if (!useMockDb && pool) {
      const res = await pool.query(
        `UPDATE employees 
         SET first_name = $2, last_name = $3, phone = $4, skills = $5, experience_years = $6, status = $7 
         WHERE id = $1 RETURNING *`,
        [id, firstName, lastName, phone, skills, experienceYears, status]
      );
      return res.rows[0];
    }
    const empIndex = mockDb.employees.findIndex(e => e.id === parseInt(id));
    if (empIndex === -1) return null;
    mockDb.employees[empIndex] = {
      ...mockDb.employees[empIndex],
      first_name: firstName || mockDb.employees[empIndex].first_name,
      last_name: lastName || mockDb.employees[empIndex].last_name,
      phone: phone !== undefined ? phone : mockDb.employees[empIndex].phone,
      skills: Array.isArray(skills) ? skills : mockDb.employees[empIndex].skills,
      experience_years: experienceYears !== undefined ? parseInt(experienceYears) : mockDb.employees[empIndex].experience_years,
      status: status || mockDb.employees[empIndex].status
    };
    return mockDb.employees[empIndex];
  },

  // Sites Methods
  getSites: async () => {
    if (!useMockDb && pool) {
      const res = await pool.query('SELECT * FROM sites ORDER BY id DESC');
      return res.rows;
    }
    return mockDb.sites;
  },

  getSiteById: async (id) => {
    if (!useMockDb && pool) {
      const res = await pool.query('SELECT * FROM sites WHERE id = $1', [id]);
      return res.rows[0];
    }
    return mockDb.sites.find(s => s.id === parseInt(id));
  },

  createSite: async (name, address, requiredSkills, minExperienceYears) => {
    if (!useMockDb && pool) {
      const res = await pool.query(
        'INSERT INTO sites (name, address, required_skills, min_experience_years) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, address, requiredSkills, minExperienceYears]
      );
      return res.rows[0];
    }
    const newSite = {
      id: mockDb.sites.length + 1,
      name,
      address,
      required_skills: Array.isArray(requiredSkills) ? requiredSkills : [],
      min_experience_years: parseInt(minExperienceYears) || 0,
      created_at: new Date()
    };
    mockDb.sites.push(newSite);
    return newSite;
  },

  updateSite: async (id, name, address, requiredSkills, minExperienceYears) => {
    if (!useMockDb && pool) {
      const res = await pool.query(
        `UPDATE sites 
         SET name = $2, address = $3, required_skills = $4, min_experience_years = $5 
         WHERE id = $1 RETURNING *`,
        [id, name, address, requiredSkills, minExperienceYears]
      );
      return res.rows[0];
    }
    const index = mockDb.sites.findIndex(s => s.id === parseInt(id));
    if (index === -1) return null;
    mockDb.sites[index] = {
      ...mockDb.sites[index],
      name: name || mockDb.sites[index].name,
      address: address || mockDb.sites[index].address,
      required_skills: Array.isArray(requiredSkills) ? requiredSkills : mockDb.sites[index].required_skills,
      min_experience_years: minExperienceYears !== undefined ? parseInt(minExperienceYears) : mockDb.sites[index].min_experience_years
    };
    return mockDb.sites[index];
  },

  deleteSite: async (id) => {
    if (!useMockDb && pool) {
      await pool.query('DELETE FROM sites WHERE id = $1', [id]);
      return true;
    }
    mockDb.sites = mockDb.sites.filter(s => s.id !== parseInt(id));
    mockDb.assignments = mockDb.assignments.filter(a => a.site_id !== parseInt(id));
    return true;
  },

  // Assignments Methods
  getAssignments: async () => {
    if (!useMockDb && pool) {
      const res = await pool.query(`
        SELECT a.*, 
               s.name as site_name, s.address as site_address,
               e.first_name, e.last_name, e.phone
        FROM assignments a
        JOIN sites s ON a.site_id = s.id
        JOIN employees e ON a.employee_id = e.id
        ORDER BY a.id DESC
      `);
      return res.rows;
    }
    return mockDb.assignments.map(a => {
      const s = mockDb.sites.find(site => site.id === a.site_id);
      const e = mockDb.employees.find(emp => emp.id === a.employee_id);
      return {
        ...a,
        site_name: s ? s.name : '',
        site_address: s ? s.address : '',
        first_name: e ? e.first_name : '',
        last_name: e ? e.last_name : '',
        phone: e ? e.phone : ''
      };
    });
  },

  getAssignmentsByEmployeeId: async (employeeId) => {
    if (!useMockDb && pool) {
      const res = await pool.query(`
        SELECT a.*, 
               s.name as site_name, s.address as site_address,
               e.first_name, e.last_name, e.phone
        FROM assignments a
        JOIN sites s ON a.site_id = s.id
        JOIN employees e ON a.employee_id = e.id
        WHERE a.employee_id = $1
        ORDER BY a.id DESC
      `, [employeeId]);
      return res.rows;
    }
    return mockDb.assignments
      .filter(a => a.employee_id === parseInt(employeeId))
      .map(a => {
        const s = mockDb.sites.find(site => site.id === a.site_id);
        const e = mockDb.employees.find(emp => emp.id === a.employee_id);
        return {
          ...a,
          site_name: s ? s.name : '',
          site_address: s ? s.address : '',
          first_name: e ? e.first_name : '',
          last_name: e ? e.last_name : '',
          phone: e ? e.phone : ''
        };
      });
  },

  createAssignment: async (siteId, employeeId, startDate, endDate, status = 'active') => {
    if (!useMockDb && pool) {
      const res = await pool.query(
        'INSERT INTO assignments (site_id, employee_id, start_date, end_date, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [siteId, employeeId, startDate, endDate, status]
      );
      return res.rows[0];
    }
    const newAss = {
      id: mockDb.assignments.length + 1,
      site_id: parseInt(siteId),
      employee_id: parseInt(employeeId),
      start_date: startDate,
      end_date: endDate,
      status,
      created_at: new Date()
    };
    mockDb.assignments.push(newAss);
    return newAss;
  },

  updateAssignmentStatus: async (id, status) => {
    if (!useMockDb && pool) {
      const res = await pool.query(
        'UPDATE assignments SET status = $2 WHERE id = $1 RETURNING *',
        [id, status]
      );
      return res.rows[0];
    }
    const index = mockDb.assignments.findIndex(a => a.id === parseInt(id));
    if (index === -1) return null;
    mockDb.assignments[index].status = status;
    return mockDb.assignments[index];
  },

  deleteAssignment: async (id) => {
    if (!useMockDb && pool) {
      await pool.query('DELETE FROM assignments WHERE id = $1', [id]);
      return true;
    }
    mockDb.assignments = mockDb.assignments.filter(a => a.id !== parseInt(id));
    return true;
  }
};

module.exports = { db, initDatabase };
