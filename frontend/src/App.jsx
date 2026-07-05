import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import OwnerDashboard from './pages/OwnerDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard'
import NotFoundPage from './pages/NotFoundPage'
import PrivateRoute from './components/PrivateRoute'
import { AuthProvider, useAuth } from './context/AuthContext'

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-2xl">Loading application...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={user ? <Navigate to={user.role === 'owner' ? "/owner/dashboard" : "/employee/dashboard"} /> : <Navigate to="/login" />} />
      
      <Route element={<PrivateRoute allowedRoles={['owner']} />}>
        <Route path="/owner/dashboard/*" element={<OwnerDashboard />} />
      </Route>
      
      <Route element={<PrivateRoute allowedRoles={['employee']} />}>
        <Route path="/employee/dashboard/*" element={<EmployeeDashboard />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  )
}

export default App
