// src/App.tsx
import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { TaskProvider } from './contexts/TaskContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import TaskList from './components/TaskList';
import TasksManager from './components/TasksManager';
import TechniciansManager from './components/TechniciansManager';
import ServiceTypesManager from './components/ServiceTypesManager';
import CustomersManager from './components/CustomersManager';
import TaskHistory from './components/TaskHistory';
import LoginScreen from './components/LoginScreen';
import UsersManager from './components/UsersManager';
import {
  Home,
  ListTodo,
  Users,
  UserCog,
  Briefcase,
  History,
  BookOpen,
  Wrench,
  LogOut,
  Shield,
} from 'lucide-react';
import './index.css';
import './App.css';

// Componente para navegación inferior
const BottomNav = () => {
  const location = useLocation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';
  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Inicio', icon: Home },
    { path: '/tasks', label: 'Tareas', icon: ListTodo },
    ...(isAdmin
      ? [
          { path: '/users', label: 'Usuarios', icon: Shield },
          { path: '/technicians', label: 'Técnicos', icon: UserCog },
          { path: '/services', label: 'Servicios', icon: Wrench },
          { path: '/customers', label: 'Clientes', icon: BookOpen },
          { path: '/history', label: 'Historial', icon: History },
        ]
      : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg md:hidden z-50">
      <div className="flex justify-around items-center py-2 px-4">
        {navItems.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
              isActive(path)
                ? 'text-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="w-6 h-6" />
            <span className="text-xs mt-1">{label}</span>
          </Link>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center p-2 text-gray-500 hover:text-red-600"
          title="Cerrar sesión"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-xs mt-1">Salir</span>
        </button>
      </div>
    </nav>
  );
};

// Contenido principal de la app (requiere autenticación)
const MainAppContent: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) return <LoginScreen />;

  return (
    <TaskProvider>
      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-gradient-to-r from-primary-500 to-primary-600 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <img
                src="/logo-task-app-red-ennier.png"
                alt="Logo Red Ennier"
                className="w-10 h-10"
              />
              <div>
                <h1 className="text-xl font-bold text-white">
                  RED ENNIER TASK APP
                </h1>
                <p className="text-xs text-primary-100">
                  Bienvenido, {user?.username} ({user?.role})
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                navigate('/', { replace: true });
              }}
              className="hidden md:flex items-center px-4 py-2 bg-primary-700 text-white rounded-lg hover:bg-red-600 transition"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Salir
            </button>
          </div>
        </header>

        {/* Rutas */}
        <main className="pb-24 md:pb-8">
          <Routes>
            <Route path="/" element={<TaskList />} />
            <Route path="/tasks" element={<TasksManager />} />
            <Route path="/users" element={<UsersManager />} />
            <Route path="/technicians" element={<TechniciansManager />} />
            <Route path="/services" element={<ServiceTypesManager />} />
            <Route path="/customers" element={<CustomersManager />} />
            <Route path="/history" element={<TaskHistory />} />
          </Routes>
        </main>

        <BottomNav />
      </div>
    </TaskProvider>
  );
};

// App principal
const App: React.FC = () => (
  <Router>
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  </Router>
);

export default App;
