// src/contexts/TaskContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import io from "socket.io-client";
import { Task, Technician, Customer, ServiceType, TaskStatus } from '../types';

// --- CONFIGURACIÓN DE LA API Y SOCKET ---
const API_URL = 'https://red-ennier-task-app.onrender.com/api';
const SOCKET_URL = 'https://red-ennier-task-app.onrender.com';

// --- CONEXIÓN SOCKET.IO ---
const socket = io(SOCKET_URL, {
  transports: ['websocket'],
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 3000,
});

// --- INTERFAZ DEL CONTEXTO ---
interface TaskContextType {
  tasks: Task[];
  technicians: Technician[];
  customers: Customer[];
  serviceTypes: ServiceType[];
  isLoading: boolean;
  error: string | null;

  addTask: (task: Omit<Task, 'id' | 'code' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  addTechnician: (technician: Omit<Technician, 'id'>) => void;
  updateTechnician: (id: string, technician: Partial<Technician>) => void;
  deleteTechnician: (id: string) => void;

  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (id: string, customerData: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  addServiceType: (service: Omit<ServiceType, 'id'>) => void;
  updateServiceType: (id: string, servData: Partial<ServiceType>) => void;
  deleteServiceType: (id: string) => void;
}

// --- CREAR CONTEXTO ---
const TaskContext = createContext<TaskContextType | undefined>(undefined);

// --- UTILIDAD: Mapear _id a id ---
const mapMongoId = (data: any[]) =>
  data.map((item) => ({
    ...item,
    id: item._id,
  }));

// --- PROVEEDOR DEL CONTEXTO ---
export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- FUNCIÓN CENTRAL PARA CARGAR DATOS ---
  const fetchAllData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [tasksRes, techsRes, customersRes, servicesRes] = await Promise.all([
        axios.get(`${API_URL}/tasks`),
        axios.get(`${API_URL}/technicians`),
        axios.get(`${API_URL}/customers`),
        axios.get(`${API_URL}/services`),
      ]);

      setTasks(mapMongoId(tasksRes.data) as Task[]);
      setTechnicians(mapMongoId(techsRes.data) as Technician[]);
      setCustomers(mapMongoId(customersRes.data) as Customer[]);
      setServiceTypes(mapMongoId(servicesRes.data) as ServiceType[]);
    } catch (err) {
      console.error('Error al cargar datos del backend:', err);
      setError('⚠️ No se pudieron cargar los datos desde el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- CARGA INICIAL + ESCUCHA EN TIEMPO REAL ---
  useEffect(() => {
    fetchAllData(); // carga inicial

    // Escucha de eventos en vivo desde el servidor
    socket.on('task-updated', () => {
      console.log('🟢 Evento recibido: task-updated → recargando datos');
      fetchAllData();
    });

    // Auto-refresco cada 15 segundos como respaldo
    const interval = setInterval(fetchAllData, 15000);

    return () => {
      socket.off('task-updated');
      clearInterval(interval);
    };
  }, []);

  // --- CRUD DE TAREAS ---
  const addTask = async (taskData: Omit<Task, 'id' | 'code' | 'createdAt' | 'updatedAt'>) => {
    try {
      await axios.post(`${API_URL}/tasks`, taskData);
      fetchAllData();
    } catch (e) {
      console.error('Error al añadir tarea', e);
    }
  };

  const updateTask = async (id: string, taskData: Partial<Task>) => {
    try {
      await axios.patch(`${API_URL}/tasks/${id}`, taskData);
      fetchAllData();
    } catch (e) {
      console.error('Error al actualizar tarea', e);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      fetchAllData();
    } catch (e) {
      console.error('Error al eliminar tarea', e);
    }
  };

  // --- CRUD DE TÉCNICOS ---
  const addTechnician = async (techData: Omit<Technician, 'id'>) => {
    try {
      await axios.post(`${API_URL}/technicians`, techData);
      fetchAllData();
    } catch (e) {
      console.error('Error al añadir técnico', e);
    }
  };

  const updateTechnician = async (id: string, techData: Partial<Technician>) => {
    try {
      await axios.patch(`${API_URL}/technicians/${id}`, techData);
      fetchAllData();
    } catch (e) {
      console.error('Error al actualizar técnico', e);
    }
  };

  const deleteTechnician = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/technicians/${id}`);
      fetchAllData();
    } catch (e) {
      console.error('Error al eliminar técnico', e);
    }
  };

  // --- CRUD DE CLIENTES ---
  const addCustomer = async (custData: Omit<Customer, 'id'>) => {
    try {
      await axios.post(`${API_URL}/customers`, custData);
      fetchAllData();
    } catch (e) {
      console.error('Error al añadir cliente', e);
    }
  };

  const updateCustomer = async (id: string, customerData: Partial<Customer>) => {
    try {
      await axios.patch(`${API_URL}/customers/${id}`, customerData);
      fetchAllData();
    } catch (e) {
      console.error('Error al actualizar cliente', e);
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/customers/${id}`);
      fetchAllData();
    } catch (e) {
      console.error('Error al eliminar cliente', e);
    }
  };

  // --- CRUD DE SERVICIOS ---
  const addServiceType = async (servData: Omit<ServiceType, 'id'>) => {
    try {
      await axios.post(`${API_URL}/services`, servData);
      fetchAllData();
    } catch (e) {
      console.error('Error al añadir servicio', e);
    }
  };

  const updateServiceType = async (id: string, servData: Partial<ServiceType>) => {
    try {
      await axios.patch(`${API_URL}/services/${id}`, servData);
      fetchAllData();
    } catch (e) {
      console.error('Error al actualizar servicio', e);
    }
  };

  const deleteServiceType = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/services/${id}`);
      fetchAllData();
    } catch (e) {
      console.error('Error al eliminar servicio', e);
    }
  };

  // --- VALOR EXPUESTO ---
  const contextValue: TaskContextType = {
    tasks,
    technicians,
    customers,
    serviceTypes,
    isLoading,
    error,
    addTask,
    updateTask,
    deleteTask,
    addTechnician,
    updateTechnician,
    deleteTechnician,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addServiceType,
    updateServiceType,
    deleteServiceType,
  };

  return <TaskContext.Provider value={contextValue}>{children}</TaskContext.Provider>;
};

// --- HOOK PERSONALIZADO ---
export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};
