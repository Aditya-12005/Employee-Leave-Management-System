import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { Input, Select, Textarea } from '../components/Input';
import { Button } from '../components/Button';
import { leaveService } from '../services/leaveService';
import toast from 'react-hot-toast';

export const ApplyLeave = () => {
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const leaveTypes = [
    { value: 'CASUAL', label: 'Casual Leave' },
    { value: 'SICK', label: 'Sick Leave' },
    { value: 'EARNED', label: 'Earned Leave' },
    { value: 'UNPAID', label: 'Unpaid Leave' },
    { value: 'MATERNITY', label: 'Maternity Leave' },
    { value: 'PATERNITY', label: 'Paternity Leave' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await leaveService.applyLeave(formData);
      toast.success('Leave request submitted successfully');
      navigate('/my-leaves');
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to submit leave request';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="apply-leave-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Apply for Leave</h1>
          <p className="page-subtitle">Submit a new leave request for manager approval</p>
        </div>
      </div>

      <Card style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <Select 
            label="Leave Type" 
            name="leaveType"
            value={formData.leaveType}
            onChange={handleChange}
            options={leaveTypes}
            required
          />

          <div className="flex gap-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <Input 
              label="Start Date" 
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              required
            />
            
            <Input 
              label="End Date" 
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              min={formData.startDate || new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <Textarea 
            label="Reason for Leave" 
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Please provide a brief reason for your leave request..."
            required
          />

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>Submit Request</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
