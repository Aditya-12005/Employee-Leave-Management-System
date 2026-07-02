import React, { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input, Select, Textarea } from '../components/Input';
import { leaveService } from '../services/leaveService';
import { format } from 'date-fns';
import { Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export const MyLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeLeave, setActiveLeave] = useState(null);
  const [editFormData, setEditFormData] = useState({ leaveType: '', startDate: '', endDate: '', reason: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filters & Search state
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const leaveTypes = [
    { value: 'ALL', label: 'All Types' },
    { value: 'CASUAL', label: 'Casual Leave' },
    { value: 'SICK', label: 'Sick Leave' },
    { value: 'EARNED', label: 'Earned Leave' },
    { value: 'UNPAID', label: 'Unpaid Leave' },
    { value: 'MATERNITY', label: 'Maternity Leave' },
    { value: 'PATERNITY', label: 'Paternity Leave' }
  ];

  const statusOptions = [
    { value: 'ALL', label: 'All Statuses' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'CANCELLED', label: 'Cancelled' }
  ];

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const typeParam = filterType === 'ALL' ? '' : filterType;
      const statusParam = filterStatus === 'ALL' ? '' : filterStatus;
      
      const data = await leaveService.getMyLeaves(0, 50, statusParam, typeParam);
      setLeaves(data.content || []);
    } catch (error) {
      toast.error('Failed to load leave history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [filterType, filterStatus]);

  // Client-side search filtering
  const filteredLeaves = leaves.filter(leave => 
    leave.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    leave.leaveType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCancel = async () => {
    if (!activeLeave) return;
    try {
      await leaveService.cancelLeave(activeLeave.leaveId);
      toast.success('Leave request cancelled');
      fetchLeaves();
    } catch (error) {
      toast.error('Failed to cancel leave request');
    } finally {
      setCancelModalOpen(false);
      setActiveLeave(null);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!activeLeave) return;
    
    setIsSubmitting(true);
    try {
      await leaveService.updateLeave(activeLeave.leaveId, editFormData);
      toast.success('Leave request updated successfully');
      setEditModalOpen(false);
      fetchLeaves();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update leave request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openCancelModal = (leave) => {
    setActiveLeave(leave);
    setCancelModalOpen(true);
  };

  const openEditModal = (leave) => {
    setActiveLeave(leave);
    setEditFormData({
      leaveType: leave.leaveType,
      startDate: leave.startDate.split('T')[0],
      endDate: leave.endDate.split('T')[0],
      reason: leave.reason || ''
    });
    setEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="my-leaves-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">My Leaves</h1>
          <p className="page-subtitle">Search, filter, and manage your leave requests</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, minWidth: '250px' }}>
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
            <Search size={14} /> Search History
          </label>
          <input 
            className="input-field"
            placeholder="Search by reason or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ width: '200px' }}>
          <Select 
            label={<><Filter size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }}/> Leave Type</>}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            options={leaveTypes}
          />
        </div>
        <div style={{ width: '200px' }}>
          <Select 
            label={<><Filter size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }}/> Status</>}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={statusOptions}
          />
        </div>
      </div>

      <Card>
        {loading ? (
           <div className="text-center text-muted" style={{ padding: '3rem 0' }}>Loading...</div>
        ) : filteredLeaves.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Type</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Duration</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Reason</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Status</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr key={leave.leaveId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>{leave.leaveType}</td>
                    <td style={{ padding: '1rem', minWidth: '150px' }}>
                      {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                      <div className="text-muted" style={{ fontSize: '0.8125rem' }}>{leave.totalDays} day(s)</div>
                    </td>
                    <td style={{ padding: '1rem', maxWidth: '200px' }}>
                      <div className="text-secondary" style={{ fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>
                        {leave.reason}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}><Badge status={leave.status} /></td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      {leave.status === 'PENDING' && (
                        <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                          <Button variant="ghost" size="sm" onClick={() => openEditModal(leave)}>Edit</Button>
                          <Button variant="outline" size="sm" onClick={() => openCancelModal(leave)}>Cancel</Button>
                        </div>
                      )}
                      {leave.managerComments && leave.status === 'REJECTED' && (
                        <div className="text-muted mt-2 text-right" style={{ fontSize: '0.75rem' }}>
                          Reason: {leave.managerComments}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted text-center" style={{ padding: '3rem 0' }}>No leave requests found matching your criteria.</p>
        )}
      </Card>

      {/* Cancel Modal */}
      <Modal 
        isOpen={cancelModalOpen} 
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Leave Request"
      >
        <p style={{ marginBottom: '1.5rem' }}>Are you sure you want to cancel this leave request? This action cannot be undone.</p>
        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setCancelModalOpen(false)}>Back</Button>
          <Button variant="primary" onClick={handleCancel}>Confirm Cancel</Button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal 
        isOpen={editModalOpen} 
        onClose={() => setEditModalOpen(false)}
        title="Edit Leave Request"
      >
        <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Select 
            label="Leave Type" 
            name="leaveType"
            value={editFormData.leaveType}
            onChange={handleEditChange}
            options={leaveTypes.filter(t => t.value !== 'ALL')}
            required
          />

          <div className="flex gap-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <Input 
              label="Start Date" 
              type="date"
              name="startDate"
              value={editFormData.startDate}
              onChange={handleEditChange}
              required
            />
            
            <Input 
              label="End Date" 
              type="date"
              name="endDate"
              value={editFormData.endDate}
              onChange={handleEditChange}
              min={editFormData.startDate}
              required
            />
          </div>

          <Textarea 
            label="Reason for Leave" 
            name="reason"
            value={editFormData.reason}
            onChange={handleEditChange}
            required
          />

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
