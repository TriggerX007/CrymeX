import { Routes, Route, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Login from './pages/Login';
import LoginPublic from './pages/LoginPublic';
import LoginGovernment from './pages/LoginGovernment';
import RegisterGovernment from './pages/RegisterGovernment';
import PublicDashboard from './pages/PublicDashboard';
import PublicHeatmap from './pages/PublicHeatmap';
import SafeZones from './pages/SafeZones';
import ReportCrime from './pages/ReportCrime';
import GovDashboard from './pages/GovDashboard';
import GovHeatmap from './pages/GovHeatmap';
import GovReports from './pages/GovReports';
import GovAnalytics from './pages/GovAnalytics';
import GovForecast from './pages/GovForecast';
import GovFieldOfficer from './pages/GovFieldOfficer';
import axios from 'axios';
import { Navigate } from 'react-router-dom';

export const API_BASE = '/api';

const GovProtectedRoute = ({ element, requiredRole }) => {
  const role = localStorage.getItem('gov_role');
  
  if (!role) {
    return <Navigate to="/login/government" />;
  }
  
  if (requiredRole && role !== requiredRole) {
    if (role === 'field_officer') {
      return <Navigate to="/dashboard/field-officer" />;
    }
    return <Navigate to="/gov/portal" />;
  }
  
  return element;
};

function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  axios.defaults.withCredentials = true;

  useEffect(() => {
    const storedUser = localStorage.getItem('crymex_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const loginUser = (userData) => {
    setUser(userData);
    localStorage.setItem('crymex_user', JSON.stringify(userData));
    if (userData.role) localStorage.setItem('gov_role', userData.role);
    
    if (userData.role === 'field_officer') {
      navigate('/dashboard/field-officer');
    } else if (userData.role === 'senior_official' || userData.role === 'government') {
      navigate('/gov/portal');
    } else {
      navigate('/dashboard/public');
    }
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('crymex_user');
    axios.get('/logout').finally(() => {
      navigate('/');
    });
  };

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login/public" element={<LoginPublic loginUser={loginUser} />} />
      <Route path="/login/government" element={<LoginGovernment loginUser={loginUser} />} />
      <Route path="/register/government" element={<RegisterGovernment />} />
      
      {/* Public Routes */}
      <Route path="/dashboard/public" element={<PublicDashboard logoutUser={logoutUser} user={user} />} />
      <Route path="/dashboard/public/map" element={<PublicHeatmap logoutUser={logoutUser} user={user} />} />
      <Route path="/dashboard/public/safe-zones" element={<SafeZones logoutUser={logoutUser} user={user} />} />
      <Route path="/report-crime" element={<ReportCrime logoutUser={logoutUser} user={user} />} />
      
      {/* Government Routes */}
      <Route path="/gov/portal" element={<GovProtectedRoute element={<GovDashboard logoutUser={logoutUser} user={user} />} requiredRole="senior_official" />} />
      <Route path="/dashboard/field-officer" element={<GovProtectedRoute element={<GovFieldOfficer logoutUser={logoutUser} user={user} />} requiredRole="field_officer" />} />
      
      <Route path="/dashboard/government/heatmap" element={<GovProtectedRoute element={<GovHeatmap logoutUser={logoutUser} user={user} />} />} />
      <Route path="/dashboard/government/reports" element={<GovProtectedRoute element={<GovReports logoutUser={logoutUser} user={user} />} />} />
      <Route path="/dashboard/government/analytics" element={<GovProtectedRoute element={<GovAnalytics logoutUser={logoutUser} user={user} />} requiredRole="senior_official" />} />
      <Route path="/dashboard/government/forecast" element={<GovProtectedRoute element={<GovForecast logoutUser={logoutUser} user={user} />} requiredRole="senior_official" />} />
    </Routes>
  );
}

export default App;
