import React from 'react';
import { NavLink } from 'react-router-dom';
import '../../styles/Sidebar.css';

interface SidebarProps {
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const menuItems = [
    { path: '/', icon: 'fas fa-chart-line', label: 'Dashboard' },
    { path: '/properties', icon: 'fas fa-building', label: 'Properties' },
    { path: '/tenants', icon: 'fas fa-users', label: 'Tenants' },
    { path: '/bills', icon: 'fas fa-file-invoice', label: 'Bills' },
    { path: '/payments', icon: 'fas fa-money-bill', label: 'Payments' },
    { path: '/settlements', icon: 'fas fa-exclamation-circle', label: 'Settlements' }, // Add this line
  ];

  const isMobile = window.innerWidth <= 768;

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `nav-item ${isActive ? 'active' : ''}`
            }
            onClick={(e) => {
              if (isMobile) {
                e.stopPropagation(); // Prevent menu from closing on mobile
              }
            }}
          >
            <i className={item.icon}></i>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
