import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FilePlus2, 
  History, 
  CheckSquare, 
  Users
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import './layout.css';

export const Sidebar = () => {
  const { user } = useContext(AuthContext);
  const isManager = user?.role === 'MANAGER';

  const employeeLinks = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/apply', icon: FilePlus2, label: 'Apply Leave' },
    { to: '/my-leaves', icon: History, label: 'My Leaves' },
  ];

  const managerLinks = [
    { to: '/', icon: LayoutDashboard, label: 'Overview' },
    { to: '/approvals', icon: CheckSquare, label: 'Pending Approvals' },
    { to: '/directory', icon: Users, label: 'Employee Directory' },
  ];

  const links = isManager ? managerLinks : employeeLinks;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink 
              key={link.to} 
              to={link.to} 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
