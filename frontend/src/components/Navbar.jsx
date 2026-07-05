import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, Home, Users, MapPin, ClipboardList, Settings } from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getDashboardLink = () => {
    if (user.role === "owner") {
      return "/owner/dashboard";
    } else if (user.role === "employee") {
      return "/employee/dashboard";
    }
    return "/";
  };

  return (
    <nav className="bg-gray-800 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to={getDashboardLink()} className="text-2xl font-bold flex items-center gap-2">
          <Home size={24} /> HRMS
        </Link>
        <div className="flex items-center space-x-4">
          {user && (
            <>
              {user.role === "owner" && (
                <div className="flex items-center space-x-4">
                  <Link to="/owner/dashboard/guards" className="hover:text-blue-300 flex items-center gap-1">
                    <Users size={18} /> Guards
                  </Link>
                  <Link to="/owner/dashboard/sites" className="hover:text-blue-300 flex items-center gap-1">
                    <MapPin size={18} /> Sites
                  </Link>
                  <Link to="/owner/dashboard/assignments" className="hover:text-blue-300 flex items-center gap-1">
                    <ClipboardList size={18} /> Assignments
                  </Link>
                </div>
              )}
              {user.role === "employee" && (
                <div className="flex items-center space-x-4">
                  <Link to="/employee/dashboard/assignments" className="hover:text-blue-300 flex items-center gap-1">
                    <ClipboardList size={18} /> My Assignments
                  </Link>
                  <Link to="/employee/dashboard/profile" className="hover:text-blue-300 flex items-center gap-1">
                    <Settings size={18} /> Profile
                  </Link>
                </div>
              )}
              <span className="text-gray-300">|</span>
              <span className="text-gray-200">{user.email} ({user.role})</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded-md"
              >
                <LogOut size={18} /> Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
