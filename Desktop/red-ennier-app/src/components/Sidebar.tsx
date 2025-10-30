import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserCog, Briefcase, History, TrendingUp, Settings, MapPin } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const navItems = [
    { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/tasks', name: 'Gestión de Tareas', icon: Briefcase },
    { path: '/technicians', name: 'Gestión de Técnicos', icon: UserCog },
    { path: '/services', name: 'Tipos de Servicio', icon: Settings },
    { path: '/customers', name: 'Datos del Cliente', icon: Users },
    { path: '/history', name: 'Historial de Tareas', icon: History },
    { path: '/map', name: 'Mapa de Tareas', icon: MapPin }, // Nuevo ítem para el mapa
  ];

  return (
    <>
      {/* Overlay para cerrar en móviles */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={onClose}
        ></div>
      )}

      <aside
        className={`fixed inset-y-0 left-0 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 ease-in-out
          w-64 bg-gray-800 text-white p-5 flex flex-col z-40 shadow-lg`}
      >
        <div className="mb-8 mt-2 flex items-center justify-center">
          {/* Logo RED ENNIER */}
          <img src="/red-ennier-logo.png" alt="Red Ennier Logo" className="h-16 w-auto" /> 
        </div>

        <nav className="flex-1">
          <ul className="space-y-3">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 p-3 rounded-xl transition-all duration-200
                    ${
                      isActive
                        ? 'bg-primary-600 text-white shadow-md'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`
                  }
                  onClick={onClose} // Cierra el sidebar al hacer clic en un enlace (útil en móvil)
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