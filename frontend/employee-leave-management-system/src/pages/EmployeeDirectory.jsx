import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { employeeService } from '../services/employeeService';
import { format } from 'date-fns';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';

export const EmployeeDirectory = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const data = await employeeService.getEmployees(0, 50, searchQuery);
      setEmployees(data.content || []);
    } catch (error) {
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchEmployees();
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  return (
    <div className="directory-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Employee Directory</h1>
          <p className="page-subtitle">Search and manage all employees in the system</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, minWidth: '250px' }}>
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
            <Search size={14} /> Search Employees
          </label>
          <input 
            className="input-field"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Card>
        {loading ? (
          <div className="text-center text-muted" style={{ padding: '3rem 0' }}>Loading Directory...</div>
        ) : employees.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Name</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Email</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Department</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Role</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Joined</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.employeeId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{employee.name}</td>
                    <td style={{ padding: '1rem', color: 'var(--color-text-secondary)' }}>{employee.email}</td>
                    <td style={{ padding: '1rem' }}>{employee.department}</td>
                    <td style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{employee.role}</td>
                    <td style={{ padding: '1rem', color: 'var(--color-text-secondary)' }}>
                      {format(new Date(employee.createdAt), 'MMM dd, yyyy')}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => navigate(`/directory/${employee.employeeId}/leaves`)}
                      >
                        View Leaves
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted text-center" style={{ padding: '3rem 0' }}>No employees found matching your search.</p>
        )}
      </Card>
    </div>
  );
};
