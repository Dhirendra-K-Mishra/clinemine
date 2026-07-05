import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle, XCircle, AlertTriangle, ArrowLeft, UserPlus } from "lucide-react";

const ReplacementSuggestions = () => {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get("siteId");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const excludeEmployeeId = searchParams.get("excludeEmployeeId");
  const siteName = searchParams.get("siteName");

  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assigning, setAssigning] = useState(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!siteId || !startDate || !endDate) {
        setError("Missing required parameters: siteId, startDate, endDate");
        setLoading(false);
        return;
      }

      try {
        const query = new URLSearchParams({
          siteId,
          startDate,
          endDate,
        });
        if (excludeEmployeeId) query.append("excludeEmployeeId", excludeEmployeeId);

        const response = await fetch(`/api/assignments/suggest?${query.toString()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch suggestions");
        }

        const data = await response.json();
        setSuggestions(data.suggestions || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [siteId, startDate, endDate, excludeEmployeeId, token]);

  const handleAssign = async (employeeId) => {
    setAssigning(employeeId);
    try {
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          siteId: parseInt(siteId),
          employeeId: parseInt(employeeId),
          startDate,
          endDate,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create assignment");
      }

      alert("Guard assigned successfully!");
      // Optionally navigate back to assignments
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setAssigning(null);
    }
  };

  if (loading) return <div className="text-center mt-10 text-xl">Analyzing guard database for best matches...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">Error: {error}</div>;

  return (
    <div className="p-4">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/owner/dashboard/assignments" className="text-blue-500 flex items-center gap-1 mb-2">
            <ArrowLeft size={16} /> Back to Assignments
          </Link>
          <h1 className="text-3xl font-bold text-gray-800">Smart Guard Recommendations</h1>
          <p className="text-gray-600">
            Finding best replacements for <span className="font-semibold">{siteName || `Site #${siteId}`}</span>
          </p>
          <p className="text-sm text-gray-500 italic">
            Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {suggestions.length > 0 ? (
          suggestions.map((s) => (
            <div key={s.employee_id} className="bg-white border rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row">
              <div className={`w-2 md:w-4 ${s.recommendation_score > 80 ? 'bg-green-500' : s.recommendation_score > 50 ? 'bg-yellow-500' : 'bg-gray-400'}`}></div>
              <div className="p-6 flex-grow flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-gray-900">{s.first_name} {s.last_name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${s.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {s.is_available ? 'Available' : 'Busy'}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{s.email} • {s.phone}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {s.skills.map(skill => (
                      <span key={skill} className={`text-xs px-2 py-1 rounded border ${s.matched_skills.includes(skill) ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      {s.meets_experience_requirement ? <CheckCircle size={14} className="text-green-500" /> : <AlertTriangle size={14} className="text-yellow-500" />}
                      <span className={s.meets_experience_requirement ? 'text-green-700' : 'text-yellow-700'}>
                        {s.experience_years}y Experience
                      </span>
                    </div>
                    {!s.is_available && (
                      <div className="flex items-center gap-1 text-red-600 font-medium">
                        <XCircle size={14} />
                        Deployed at: {s.current_deployment}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center md:items-end gap-4 min-w-[150px]">
                  <div className="text-center">
                    <div className={`text-3xl font-black ${s.recommendation_score > 80 ? 'text-green-600' : s.recommendation_score > 50 ? 'text-yellow-600' : 'text-gray-600'}`}>
                      {s.recommendation_score}%
                    </div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Match Score</div>
                  </div>
                  
                  <button
                    onClick={() => handleAssign(s.employee_id)}
                    disabled={assigning !== null}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-colors ${
                      s.is_available 
                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <UserPlus size={18} />
                    {assigning === s.employee_id ? 'Assigning...' : 'Assign Guard'}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center p-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">No suitable guards found for these requirements.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReplacementSuggestions;
