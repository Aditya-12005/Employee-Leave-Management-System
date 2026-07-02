import React from 'react';
import './components.css';

export const Badge = ({ children, status = 'default', className = '' }) => {
  // Map statuses to visual variants
  let variant = 'default';
  const s = status.toUpperCase();
  if (s === 'APPROVED' || s === 'ACTIVE') variant = 'success';
  if (s === 'PENDING') variant = 'warning';
  if (s === 'REJECTED' || s === 'CANCELLED') variant = 'danger';

  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children || status}
    </span>
  );
};
