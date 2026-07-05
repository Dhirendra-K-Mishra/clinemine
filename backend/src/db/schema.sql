-- HRMS Security Agency Database Schema

-- Enable UUID extension if needed
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table (Handles logins for Owner and Employees)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'employee')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employees Table (Extends users with security guard specific profile data)
CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  phone VARCHAR(20),
  skills TEXT[] DEFAULT '{}', -- E.g. {'Armed Guarding', 'CCTV Monitoring', 'First Aid', 'Patrolling'}
  experience_years INTEGER DEFAULT 0 CHECK (experience_years >= 0),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sites Table (Security guard deployment sites)
CREATE TABLE IF NOT EXISTS sites (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  required_skills TEXT[] DEFAULT '{}', -- E.g. {'Armed Guarding', 'First Aid'}
  min_experience_years INTEGER DEFAULT 0 CHECK (min_experience_years >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assignments Table (Deployments of guards to sites/shifts)
CREATE TABLE IF NOT EXISTS assignments (
  id SERIAL PRIMARY KEY,
  site_id INTEGER REFERENCES sites(id) ON DELETE CASCADE,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Data
-- Insert Owner (Password: 'owner123' - bcrypt hashed)
-- Insert Employees (Password: 'employee123' - bcrypt hashed)
-- Seed query is done via initialization script or directly if wanted.
