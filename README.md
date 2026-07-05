# Security Agency HRMS (PERN Stack)

A professional Human Resource Management System tailored for security agencies. Built using the PERN stack (PostgreSQL, Express, React, Node.js) with a focus on clean separation of concerns and smart automation.

## 🚀 Features

- **Dual Access Control:** Dedicated dashboards for Owners (Management) and Employees (Security Guards).
- **Comprehensive Management:** Owners can manage guards, deployment sites, and shifts.
- **Smart Guard Replacement (Special Feature):** A custom recommendation engine that suggests the best-fitting guards for a site based on:
  - Skill matching percentage
  - Years of experience
  - Real-time availability (auto-detects schedule overlaps)
- **Employee Portal:** Guards can view their assignments and manage their professional profiles.
- **Robust Tech Stack:** JWT Authentication, MVC Backend Architecture, Modern React with Tailwind CSS.
- **Seamless Database Fallback:** Automatically uses an in-memory mock database if PostgreSQL is not available, allowing for instant testing.

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL (Optional - system falls back to mock DB automatically)

### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
```
*Backend will run on http://localhost:5000*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend will run on http://localhost:3000*

## 🔑 Login Credentials

### Owner / Employer
- **Email:** `owner@security.com`
- **Password:** `owner123`

### Employee / Security Guard
- **Email:** `guard.john@security.com`
- **Password:** `employee123`

## 🏗️ Project Structure

- `backend/src/config/db.js`: Database configuration with PostgreSQL and Mock DB support.
- `backend/src/services/recommendationEngine.js`: Business logic for smart guard suggestions.
- `frontend/src/pages/owner/ReplacementSuggestions.jsx`: Interactive UI for the recommendation system.
- `backend/src/db/schema.sql`: Database schema for PostgreSQL.
