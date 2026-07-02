import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { employeeService } from '../services/employeeService';
import { format } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export const EmployeeLeaveHistory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployeeAndLeaves = async () => {
      setLoading(true);
      try {
        const empData = await employeeService.getEmployeeById(id);
        setEmployee(empData);
        
        const leavesData = await employeeService.getEmployeeLeaves(id, 0, 50);
        setLeaves(leavesData.content || []);
      } catch (error) {
        toast.error('Failed to load employee leave history');
        navigate('/directory');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployeeAndLeaves();
  }, [id, navigate]);

  if (loading) return <div className="loading-screen">Loading Employee Details...</div>;
  if (!employee) return null;

  return (
    <div className="history-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <Button variant="ghost" onClick={() => navigate('/directory')} style={{ padding: '0.5rem' }}>
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="page-title">{employee.name}'s Leave History</h1>
            <p className="page-subtitle">{employee.email} | {employee.department}</p>
          </div>
        </div>
      </div>

      <Card>
        {leaves.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Type</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Duration</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Reason</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Status</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Manager Comments</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave.leaveId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>{leave.leaveType}</td>
                    <td style={{ padding: '1rem', minWidth: '150px' }}>
                      {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                      <div className="text-muted" style={{ fontSize: '0.8125rem' }}>{leave.totalDays} day(s)</div>
                    </td>
                    <td style={{ padding: '1rem', maxWidth: '250px' }}>
                      <div className="text-secondary" style={{ fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>
                        {leave.reason}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}><Badge status={leave.status} /></td>
                    <td style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
                      {leave.managerComments || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted text-center" style={{ padding: '3rem 0' }}>This employee has no leave history.</p>
        )}
      </Card>
    </div>
  );
};
