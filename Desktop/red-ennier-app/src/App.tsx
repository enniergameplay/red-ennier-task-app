// src/App.tsx
import React, { useEffect, useState } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { TaskProvider } from './contexts/TaskContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import TaskList from './components/TaskList'
import TasksManager from './components/TasksManager'
import TechniciansManager from './components/TechniciansManager'
import ServiceTypesManager from './components/ServiceTypesManager'
import CustomersManager from './components/CustomersManager'
import TaskHistory from './components/TaskHistory'
import LoginScreen from './components/LoginScreen'
import UsersManager from './components/UsersManager'
import {
  Home,
  ListTodo,
  Users,
  Wrench,
  BookOpen,
  History as HistoryIcon,
  LogOut,
  Shield,
} from 'lucide-react'
import './index.css'
import './App.css'
import { motion, AnimatePresence } from 'framer-motion'

// SplashScreen animado con logo nuevo
const SplashScreen: React.FC = () => {
  return (
    <motion.div
      className='flex flex-col items-center justify-center h-screen bg-white'
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <motion.img
        src='/logo.png'
        alt='Logo'
        className='w-56 h-56 drop-shadow-2xl'
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      <motion.h1
        className='text-3xl font-extrabold text-gray-700 mt-6 tracking-wide'
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 1 }}
      >
        TASK RED ENNIER
      </motion.h1>
      <motion.p
        className='text-gray-500 mt-2 text-sm'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        Cargando sistema...
      </motion.p>
    </motion.div>
  )
}

// Navegación inferior (solo móvil)
const BottomNav = () => {
  const location = useLocation()
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const isActive = (path: string) => location.pathname === path

  const commonNavItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/tasks', label: 'Tareas', icon: ListTodo },
  ]
  const adminNavItems = [
    { path: '/users', label: 'Usuarios', icon: Shield },
    { path: '/technicians', label: 'Técnicos', icon: Users },
    { path: '/services', label: 'Servicios', icon: Wrench },
    { path: '/customers', label: 'Clientes', icon: BookOpen },
    { path: '/history', label: 'Historial', icon: HistoryIcon },
  ]

  const navItems = [...commonNavItems, ...(isAdmin ? adminNavItems : [])]

  return (
    <nav className='fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg md:hidden z-40'>
      <div className='flex justify-around items-center py-2 px-4'>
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
            <Icon className='w-6 h-6' />
            <span className='text-xs mt-1'>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}

// Contenido principal
function MainAppContent() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  if (!isAuthenticated) return <LoginScreen />

  return (
    <TaskProvider>
      <div className='min-h-screen bg-gray-100 relative'>
        <header className='bg-gradient-to-r from-primary-500 to-primary-600 shadow-lg relative'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between relative'>
            <div className='flex items-center justify-start'>
              <div className='w-12 h-12 bg-white rounded-lg flex items-center justify-center mr-2 shadow-md'>
                <img
                  src='/logo.png'
                  alt='Logo Red Ennier'
                  className='w-10 h-10 object-contain'
                />
              </div>
              <div>
                <h1 className='text-xl font-bold text-white'>
                  RED ENNIER TASK APP
                </h1>
                <p className='text-xs text-primary-100'>
                  Bienvenido, {user?.username} (
                  {user?.role === 'admin' ? 'Admin' : 'Técnico'})
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                logout()
                navigate('/', { replace: true })
              }}
              className='absolute top-3 right-4 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white rounded-full w-10 h-10 shadow-md transition-all z-50'
              title='Salir'
            >
              <LogOut className='w-5 h-5' />
            </button>
          </div>
        </header>

        <main className='pb-24 md:pb-8'>
          <Routes>
            <Route path='/' element={<TaskList />} />
            <Route path='/tasks' element={<TasksManager />} />
            <Route path='/users' element={<UsersManager />} />
            <Route path='/technicians' element={<TechniciansManager />} />
            <Route path='/services' element={<ServiceTypesManager />} />
            <Route path='/customers' element={<CustomersManager />} />
            <Route path='/history' element={<TaskHistory />} />
          </Routes>
        </main>

        <BottomNav />
      </div>
    </TaskProvider>
  )
}

// App principal con splash + router
const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Router>
      <AuthProvider>
        <AnimatePresence mode='wait'>
          {showSplash ? (
            <SplashScreen key='splash' />
          ) : (
            <MainAppContent key='main' />
          )}
        </AnimatePresence>
      </AuthProvider>
    </Router>
  )
}

export default App
