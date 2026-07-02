import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthContext } from './context/AuthContext';
import { Layout } from './components/layout/Layout';

// Pages
import { Login } from './pages/Login';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { MyLeaves } from './pages/MyLeaves';
import { ApplyLeave } from './pages/ApplyLeave';
import { ManagerDashboard } from './pages/ManagerDashboard';
import { PendingApprovals } from './pages/PendingApprovals';
import { EmployeeDirectory } from './pages/EmployeeDirectory';
import { EmployeeLeaveHistory } from './pages/EmployeeLeaveHistory';

// Role-based Route Guard
const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null; // handled by Layout or AuthProvider
  
  if (!user || !allowedRoles.includes(user.role)) {
    // If not authorized, redirect to their respective dashboard
    return <Navigate to="/" replace />;
  }

  return children;
};

// Dashboard Router (Serves different dashboards based on role)
const DashboardRouter = () => {
  const { user } = useContext(AuthContext);
  if (user?.role === 'MANAGER') return <ManagerDashboard />;
  return <EmployeeDashboard />;
};

function App() {
  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
          }
        }} 
      />
      
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<Layout />}>
          {/* Default Route - Routes to correct Dashboard */}
          <Route index element={<DashboardRouter />} />

          {/* Employee Routes */}
          <Route path="my-leaves" element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <MyLeaves />
            </RoleRoute>
          } />
          <Route path="apply" element={
            <RoleRoute allowedRoles={['EMPLOYEE']}>
              <ApplyLeave />
            </RoleRoute>
          } />

          {/* Manager Routes */}
          <Route path="approvals" element={
            <RoleRoute allowedRoles={['MANAGER']}>
              <PendingApprovals />
            </RoleRoute>
          } />
          <Route path="directory" element={
            <RoleRoute allowedRoles={['MANAGER']}>
              <EmployeeDirectory />
            </RoleRoute>
          } />
          <Route path="directory/:id/leaves" element={
            <RoleRoute allowedRoles={['MANAGER']}>
              <EmployeeLeaveHistory />
            </RoleRoute>
          } />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
