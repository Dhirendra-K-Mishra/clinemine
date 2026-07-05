import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Guards from "./owner/Guards";
import Sites from "./owner/Sites";
import Assignments from "./owner/Assignments";
import ReplacementSuggestions from "./owner/ReplacementSuggestions";
import DashboardHome from "./owner/DashboardHome"; // A simple home page for the owner dashboard

const OwnerDashboard = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow container mx-auto p-4">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/guards" element={<Guards />} />
          <Route path="/sites" element={<Sites />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/assignments/suggest" element={<ReplacementSuggestions />} />
          {/* Default to dashboard home if no specific path, or handle 404 within the dashboard routes */}
          <Route path="*" element={<Navigate to="/owner/dashboard" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default OwnerDashboard;
