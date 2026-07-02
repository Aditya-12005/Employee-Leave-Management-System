import React, { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { employeeService } from '../services/employeeService';
import { format } from 'date-fns';
import { Users, FileText, CheckCircle, Clock } from 'lucide-react';

export const ManagerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await employeeService.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="loading-screen">Loading Dashboard...</div>;
  if (!stats) return <div className="error-text">Failed to load data.</div>;

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manager Overview</h1>
          <p className="page-subtitle">System-wide leave statistics and recent activity</p>
        </div>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <Card className="stat-card">
          <div className="stat-header flex justify-between items-center text-muted">
            <span>Total Employees</span>
            <Users size={20} />
          </div>
          <h2 className="stat-value" style={{ fontSize: '2rem', marginTop: '0.5rem' }}>{stats.totalEmployees}</h2>
        </Card>
        
        <Card className="stat-card">
          <div className="stat-header flex justify-between items-center text-muted">
            <span>Pending Approvals</span>
            <Clock size={20} />
          </div>
          <h2 className="stat-value" style={{ fontSize: '2rem', marginTop: '0.5rem' }}>{stats.pendingApprovals}</h2>
        </Card>

        <Card className="stat-card">
          <div className="stat-header flex justify-between items-center text-muted">
            <span>Approved Leaves</span>
            <CheckCircle size={20} />
          </div>
          <h2 className="stat-value" style={{ fontSize: '2rem', marginTop: '0.5rem' }}>{stats.approved}</h2>
        </Card>

        <Card className="stat-card">
          <div className="stat-header flex justify-between items-center text-muted">
            <span>Total Requests</span>
            <FileText size={20} />
          </div>
          <h2 className="stat-value" style={{ fontSize: '2rem', marginTop: '0.5rem' }}>
            {stats.approved + stats.pendingApprovals + stats.rejected}
          </h2>
        </Card>
      </div>

      <div className="recent-activity">
        <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>System Recent Activity</h3>
        <Card>
          {stats.recentActivities && stats.recentActivities.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {stats.recentActivities.map((leave) => (
                <div key={leave.leaveId} className="flex justify-between items-center" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                  <div>
                    <div className="flex gap-2 items-center" style={{ marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: 600 }}>{leave.employeeName}</span>
                      <span style={{ fontWeight: 500, color: 'var(--color-text-secondary)' }}>- {leave.leaveType}</span>
                      <Badge status={leave.status} />
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                      {format(new Date(leave.startDate), 'MMM dd, yyyy')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')} ({leave.totalDays} days)
                    </div>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    Updated {format(new Date(leave.updatedAt), 'MMM dd')}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted text-center" style={{ padding: '2rem 0' }}>No recent activities found.</p>
          )}
        </Card>
      </div>
    </div>
  );
};
