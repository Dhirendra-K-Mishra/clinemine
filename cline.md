I have successfully built the Human Resource Management System (HRMS) for your security agency using the PERN stack. The application follows high software engineering standards with a clean separation between the frontend, backend, and database layers.

### Key Deliverables:

1.  **Backend (Node.js & Express):**
    *   Implemented a clean MVC-style architecture.
    *   **Smart Recommendation Engine:** A sophisticated service in `backend/src/services/recommendationEngine.js` that dynamically suggests the best guard replacements based on skill matching, experience levels, and real-time availability (checking for schedule overlaps).
    *   **Robust Database Layer:** Supports PostgreSQL but also includes an automatic **In-Memory Fallback** with seed data. This ensures the app works immediately out-of-the-box for testing, even without a database setup.
    *   **JWT Authentication:** Secure login for both Owners and Employees.

2.  **Frontend (React & Tailwind CSS):**
    *   **Dual Dashboards:** Separate, protected interfaces for the Owner and Employees.
    *   **Owner Dashboard:** Full CRUD management for Guards and Sites, and a specialized "Find Replacement" feature that uses the smart recommendation engine.
    *   **Employee Dashboard:** Allows guards to view their assigned shifts and manage their professional profile (skills, experience).
    *   **Modern UI:** Built with Vite, Tailwind CSS, and Lucide icons for a sleek, responsive experience.

3.  **Clean & Extensible Design:**
    *   The project is split into `backend/` and `frontend/` directories.
    *   Each layer is modular, making it easy to add more features (like payroll or reporting) later.

### How to Run:
1.  **Backend:** `cd backend && npm install && npm run dev`
2.  **Frontend:** `cd frontend && npm install && npm run dev`

You can log in as an **Owner** (`owner@security.com` / `owner123`) or an **Employee** (`guard.john@security.com` / `employee123`) to explore the system.