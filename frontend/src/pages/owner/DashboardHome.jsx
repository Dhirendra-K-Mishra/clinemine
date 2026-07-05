import React from "react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { Users, MapPin, ClipboardList } from "lucide-react";

const DashboardHome = () => {
  const { user } = useAuth();

  if (!user) {
    return <div className="text-center mt-8">Please log in.</div>;
  }

  return (
    <div className="p-6 bg-white shadow-md rounded-lg">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Owner Dashboard</h1>
      <p className="text-gray-600 mb-6">Welcome, {user.email}. Here you can manage your security operations.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link 
          to="/owner/dashboard/guards"
          className="flex flex-col items-center justify-center p-6 bg-blue-100 rounded-lg shadow hover:shadow-lg transition-shadow duration-200"
        >
          <Users size={48} className="text-blue-600 mb-3" />
          <h2 className="text-xl font-semibold text-blue-800">Manage Guards</h2>
          <p className="text-gray-600 text-center text-sm mt-1">View and update employee guard profiles.</p>
        </Link>

        <Link 
          to="/owner/dashboard/sites"
          className="flex flex-col items-center justify-center p-6 bg-green-100 rounded-lg shadow hover:shadow-lg transition-shadow duration-200"
        >
          <MapPin size={48} className="text-green-600 mb-3" />
          <h2 className="text-xl font-semibold text-green-800">Manage Sites</h2>
          <p className="text-gray-600 text-center text-sm mt-1">Add, edit, or remove security deployment sites.</p>
        </Link>

        <Link 
          to="/owner/dashboard/assignments"
          className="flex flex-col items-center justify-center p-6 bg-purple-100 rounded-lg shadow hover:shadow-lg transition-shadow duration-200"
        >
          <ClipboardList size={48} className="text-purple-600 mb-3" />
          <h2 className="text-xl font-semibold text-purple-800">Manage Assignments</h2>
          <p className="text-gray-600 text-center text-sm mt-1">Oversee guard assignments and deployments.</p>
        </Link>
      </div>
    </div>
  );
};

export default DashboardHome;
