// src/components/Sidebar.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  UserCog,
  Settings,
  Users,
  History,
  MapPin,
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const navItems = [
    { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/tasks', name: 'Tareas', icon: Briefcase },
    { path: '/technicians', name: 'Técnicos', icon: UserCog },
    { path: '/services', name: 'Servicios', icon: Settings },
    { path: '/customers', name: 'Clientes', icon: Users },
    { path: '/history', name: 'Historial', icon: History },
    { path: '/map', name: 'Mapa', icon: MapPin },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 ease-in-out
          w-64 bg-gray-800 text-white p-5 flex flex-col z-40 shadow-lg`}
      >
        <div className="mb-8 mt-2 flex items-center justify-center">
          <img
            src="/red-ennier-logo.png"
            alt="Red Ennier Logo"
            className="h-16 w-auto"
          />
        </div>
        <nav className="flex-1">
          <ul className="space-y-3">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-primary-600 text-white shadow-md'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`
                  }
                  onClick={onClose}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
