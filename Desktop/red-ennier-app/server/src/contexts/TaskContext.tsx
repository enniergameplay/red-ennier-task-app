// src/contexts/TaskContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

// API base
const API_URL = 'https://red-ennier-task-app.onrender.com/api';

// Tipos base
export interface Customer {
  id?: string;
  name: string;
  phone: string;
  address: string;
}

export interface Technician {
  id?: string;
  name: string;
  lastName: string;
  phone?: string;
}

export interface ServiceType {
  id?: string;
  name: string;
  color?: string;
}

export interface Task {
  id?: string;
  code?: string;
  title: string;
  description?: string;
  status?: 'pendiente' | 'en progreso' | 'completada' | 'no completada';
  clientName?: string;
  clientPhone?: string;
  technicianName?: string;
  serviceTypeName?: string;
  address?: string;
  googleMapsLink?: string;
  scheduledDate?: string;
  createdAt?: string;
}

// Tipo del contexto
interface TaskContextType {
  tasks: Task[];
  technicians: Technician[];
  serviceTypes: ServiceType[];
  customers: Customer[];
  loading: boolean;
  error: string | null;

  // CRUD tareas
  fetchTasks: () => Promise<void>;
  addTask: (task: Task) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // CRUD auxiliares
  fetchTechnicians: () => Promise<void>;
  addTechnician: (data: Technician) => Promise<void>;
  updateTechnician: (id: string, data: Partial<Technician>) => Promise<void>;

  fetchServiceTypes: () => Promise<void>;
  addServiceType: (data: ServiceType) => Promise<void>;
  updateServiceType: (id: string, data: Partial<ServiceType>) => Promise<void>;

  fetchCustomers: () => Promise<void>;
  addCustomer: (data: Customer) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;

  clearError: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

// Proveedor
export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authHeaders = {
    headers: { Authorization: `Bearer ${user?.token}` },
  };

  // 🧩 --- TAREAS ---
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/tasks`, authHeaders);
      setTasks(res.data);
    } catch {
      setError('Error al cargar las tareas');
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (task: Task) => {
    try {
      setLoading(true);
      const res = await axios.post(`${API_URL}/tasks`, task, authHeaders);
      setTasks((prev) => [...prev, res.data]);
    } catch {
      setError('Error al agregar tarea');
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      setLoading(true);
      const res = await axios.put(`${API_URL}/tasks/${id}`, updates, authHeaders);
      setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)));
    } catch {
      setError('Error al actualizar tarea');
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/tasks/${id}`, authHeaders);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError('Error al eliminar tarea');
    } finally {
      setLoading(false);
    }
  };

  // 🧩 --- TÉCNICOS ---
  const fetchTechnicians = async () => {
    try {
      const res = await axios.get(`${API_URL}/technicians`, authHeaders);
      setTechnicians(res.data);
    } catch {
      setError('Error al cargar técnicos');
    }
  };

  const addTechnician = async (data: Technician) => {
    const res = await axios.post(`${API_URL}/technicians`, data, authHeaders);
    setTechnicians((prev) => [...prev, res.data]);
  };

  const updateTechnician = async (id: string, data: Partial<Technician>) => {
    const res = await axios.put(`${API_URL}/technicians/${id}`, data, authHeaders);
    setTechnicians((prev) => prev.map((t) => (t.id === id ? res.data : t)));
  };

  // 🧩 --- SERVICIOS ---
  const fetchServiceTypes = async () => {
    try {
      const res = await axios.get(`${API_URL}/service-types`, authHeaders);
      setServiceTypes(res.data);
    } catch {
      setError('Error al cargar tipos de servicio');
    }
  };

  const addServiceType = async (data: ServiceType) => {
    const res = await axios.post(`${API_URL}/service-types`, data, authHeaders);
    setServiceTypes((prev) => [...prev, res.data]);
  };

  const updateServiceType = async (id: string, data: Partial<ServiceType>) => {
    const res = await axios.put(`${API_URL}/service-types/${id}`, data, authHeaders);
    setServiceTypes((prev) => prev.map((s) => (s.id === id ? res.data : s)));
  };

  // 🧩 --- CLIENTES ---
  const fetchCustomers = async () => {
    try {
      const res = await axios.get(`${API_URL}/customers`, authHeaders);
      setCustomers(res.data);
    } catch {
      setError('Error al cargar clientes');
    }
  };

  const addCustomer = async (data: Customer) => {
    const res = await axios.post(`${API_URL}/customers`, data, authHeaders);
    setCustomers((prev) => [...prev, res.data]);
  };

  const deleteCustomer = async (id: string) => {
    await axios.delete(`${API_URL}/customers/${id}`, authHeaders);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const clearError = () => setError(null);

  // Auto carga al iniciar sesión
  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchTechnicians();
      fetchServiceTypes();
      fetchCustomers();
    }
  }, [user]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        technicians,
        serviceTypes,
        customers,
        loading,
        error,
        fetchTasks,
        addTask,
        updateTask,
        deleteTask,
        fetchTechnicians,
        addTechnician,
        updateTechnician,
        fetchServiceTypes,
        addServiceType,
        updateServiceType,
        fetchCustomers,
        addCustomer,
        deleteCustomer,
        clearError,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

// Hook personalizado
export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context)
    throw new Error('useTaskContext debe usarse dentro de un TaskProvider');
  return context;
};
