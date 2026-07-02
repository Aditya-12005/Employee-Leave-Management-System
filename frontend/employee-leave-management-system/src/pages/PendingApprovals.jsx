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

export const PendingApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [actionModal, setActionModal] = useState({ isOpen: false, type: '', leave: null });
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  const leaveTypes = [
    { value: 'ALL', label: 'All Types' },
    { value: 'CASUAL', label: 'Casual Leave' },
    { value: 'SICK', label: 'Sick Leave' },
    { value: 'EARNED', label: 'Earned Leave' },
    { value: 'UNPAID', label: 'Unpaid Leave' },
    { value: 'MATERNITY', label: 'Maternity Leave' },
    { value: 'PATERNITY', label: 'Paternity Leave' }
  ];

  const fetchPending = async () => {
    setLoading(true);
    try {
      // Backend supports search parameter for employee name/reason
      const data = await leaveService.getPendingLeaves(0, 50, searchQuery);
      setLeaves(data.content || []);
    } catch (error) {
      toast.error('Failed to load pending requests');
    } finally {
      setLoading(false);
    }
  };

  // Debounce backend search
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchPending();
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Client side filtering for Type
  const filteredLeaves = leaves.filter(leave => 
    filterType === 'ALL' || leave.leaveType === filterType
  );

  const handleAction = async () => {
    if (!actionModal.leave) return;
    
    if (actionModal.type === 'REJECT' && !comments.trim()) {
      toast.error('Comments are required for rejection');
      return;
    }

    setIsSubmitting(true);
    try {
      if (actionModal.type === 'APPROVE') {
        await leaveService.approveLeave(actionModal.leave.leaveId, comments);
        toast.success('Leave approved successfully');
      } else {
        await leaveService.rejectLeave(actionModal.leave.leaveId, comments);
        toast.success('Leave rejected successfully');
      }
      closeModal();
      fetchPending();
    } catch (error) {
      toast.error(`Failed to ${actionModal.type.toLowerCase()} leave`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openModal = (type, leave) => {
    setActionModal({ isOpen: true, type, leave });
    setComments('');
  };

  const closeModal = () => {
    setActionModal({ isOpen: false, type: '', leave: null });
    setComments('');
  };

  return (
    <div className="approvals-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Pending Approvals</h1>
          <p className="page-subtitle">Search, filter, and manage employee leave requests</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, minWidth: '250px' }}>
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
            <Search size={14} /> Search Requests
          </label>
          <input 
            className="input-field"
            placeholder="Search by employee name or reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ width: '250px' }}>
          <Select 
            label={<><Filter size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }}/> Filter by Type</>}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            options={leaveTypes}
          />
        </div>
      </div>

      <Card>
        {loading ? (
          <div className="text-center text-muted" style={{ padding: '3rem 0' }}>Loading Approvals...</div>
        ) : filteredLeaves.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Employee</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Leave Details</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Duration</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Reason</th>
                  <th style={{ padding: '1rem', color: 'var(--color-text-secondary)', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr key={leave.leaveId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 600 }}>{leave.employeeName}</div>
                      <div className="text-muted" style={{ fontSize: '0.8125rem' }}>{leave.employeeDepartment}</div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>
                      <Badge status="default">{leave.leaveType}</Badge>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                      <div className="text-muted" style={{ fontSize: '0.8125rem' }}>{leave.totalDays} day(s)</div>
                    </td>
                    <td style={{ padding: '1rem', maxWidth: '250px' }}>
                      <div className="text-secondary" style={{ fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>
                        {leave.reason}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                        <Button variant="outline" size="sm" onClick={() => openModal('REJECT', leave)}>Reject</Button>
                        <Button variant="primary" size="sm" onClick={() => openModal('APPROVE', leave)}>Approve</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted text-center" style={{ padding: '3rem 0' }}>No pending leave requests found.</p>
        )}
      </Card>

      <Modal 
        isOpen={actionModal.isOpen} 
        onClose={closeModal}
        title={`${actionModal.type === 'APPROVE' ? 'Approve' : 'Reject'} Leave Request`}
      >
        {actionModal.leave && (
          <div style={{ marginBottom: '1.5rem' }}>
            <p className="text-secondary" style={{ marginBottom: '1rem' }}>
              Action for <strong>{actionModal.leave.employeeName}'s</strong> request for {actionModal.leave.totalDays} day(s) of {actionModal.leave.leaveType}.
            </p>
            <Textarea 
              label={`Manager Comments ${actionModal.type === 'REJECT' ? '*' : '(Optional)'}`}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Enter your comments here..."
              required={actionModal.type === 'REJECT'}
            />
          </div>
        )}
        <div className="flex justify-between">
          <Button variant="outline" onClick={closeModal} disabled={isSubmitting}>Cancel</Button>
          <Button 
            variant="primary" 
            onClick={handleAction} 
            isLoading={isSubmitting}
          >
            Confirm {actionModal.type === 'APPROVE' ? 'Approval' : 'Rejection'}
          </Button>
        </div>
      </Modal>
    </div>
  );
};
