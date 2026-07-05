import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MyAssignments from "./employee/MyAssignments";
import Profile from "./employee/Profile";

const EmployeeDashboard = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow container mx-auto p-4">
        <Routes>
          <Route path="/" element={<Navigate to="assignments" replace />} />
          <Route path="/assignments" element={<MyAssignments />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/employee/dashboard/assignments" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default EmployeeDashboard;
