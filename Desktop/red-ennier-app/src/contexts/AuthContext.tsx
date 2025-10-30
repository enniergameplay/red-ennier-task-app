// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
// Eliminamos useNavigate

// --- CONFIGURACIÓN DE LA API ---
const API_URL = 'https://red-ennier-task-app.onrender.com/api'; // URL de Render con /api

// --- INTERFACES ---
interface UserState {
  _id: string;
  username: string;
  role: 'admin' | 'technician';
  token?: string; 
}

interface AuthState {
  _id: string;
  username: string;
  role: 'admin' | 'technician';
  token: string;
}

interface AuthContextType {
  user: AuthState | null;
  users: UserState[]; 
  login: (data: AuthState) => void;
  logout: () => void;
  isAuthenticated: boolean;
  fetchUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Función para obtener el estado inicial del localStorage
const getInitialState = (): AuthState | null => {
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    try {
      return JSON.parse(storedUser);
    } catch (e) {
      console.error("Error parsing user data from localStorage", e);
      localStorage.removeItem('user');
      return null;
    }
  }
  return null;
};

// --- PROVEEDOR DEL CONTEXTO ---
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthState | null>(getInitialState);
  const [users, setUsers] = useState<UserState[]>([]); 

  // Efecto para guardar/eliminar el usuario activo en el localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  // Función para obtener todos los usuarios del backend
  const fetchUsers = async () => {
    if (!user || user.role !== 'admin') {
      setUsers([]);
      return;
    }

    try {
      // --- CORRECCIÓN CLAVE: Usamos el endpoint '/auth/users' ---
      const response = await axios.get(`${API_URL}/auth/users`, { 
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      
      // Asumimos que el backend devuelve directamente el array de usuarios en 'response.data'
      setUsers(response.data as UserState[]); 
      
    } catch (error) {
      console.error("Error al cargar la lista de usuarios. El token puede haber expirado o el endpoint falló:", error);
      setUsers([]); 
    }
  };


  const login = (data: AuthState) => {
    setUser(data);
  };

  const logout = () => {
    setUser(null);
    setUsers([]); 
  };

  const isAuthenticated = !!user;

  const value = {
    user,
    users, 
    login,
    logout,
    isAuthenticated,
    fetchUsers, 
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
