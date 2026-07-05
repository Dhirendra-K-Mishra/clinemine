import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { UserSearch } from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const Assignments = () => {
  const { token } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await fetch("/api/assignments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setAssignments(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [token]);

  if (loading) return <div className="text-center mt-8">Loading assignments...</div>;
  if (error) return <div className="text-center mt-8 text-red-500">Error: {error}</div>;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="container mx-auto p-4 flex-grow">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Manage Security Assignments</h1>
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Site
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Guard
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  End Date
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Replacement
                </th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr key={assignment.id}>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{assignment.site_name}</p>
                    <p className="text-gray-600 whitespace-no-wrap text-xs">{assignment.site_address}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{assignment.first_name} {assignment.last_name}</p>
                    <p className="text-gray-600 whitespace-no-wrap text-xs">{assignment.phone}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{new Date(assignment.start_date).toLocaleDateString()}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{new Date(assignment.end_date).toLocaleDateString()}</p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <span
                      className={`relative inline-block px-3 py-1 font-semibold leading-tight 
                        ${assignment.status === 'active' ? 'text-green-900' : ''}
                        ${assignment.status === 'completed' ? 'text-blue-900' : ''}
                        ${assignment.status === 'cancelled' ? 'text-red-900' : ''}
                      `}
                    >
                      <span
                        aria-hidden
                        className={`absolute inset-0 opacity-50 rounded-full 
                          ${assignment.status === 'active' ? 'bg-green-200' : ''}
                          ${assignment.status === 'completed' ? 'bg-blue-200' : ''}
                          ${assignment.status === 'cancelled' ? 'bg-red-200' : ''}
                        `}
                      ></span>
                      <span className="relative">{assignment.status}</span>
                    </span>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <Link
                      to={`/owner/dashboard/assignments/suggest?siteId=${assignment.site_id}&startDate=${assignment.start_date.split('T')[0]}&endDate=${assignment.end_date.split('T')[0]}&excludeEmployeeId=${assignment.employee_id}&siteName=${encodeURIComponent(assignment.site_name)}`}
                      className="text-blue-600 hover:text-blue-900 flex items-center gap-1 font-medium"
                    >
                      <UserSearch size={16} /> Find Replacement
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Assignments;
