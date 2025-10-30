// src/types.ts
// ------------------------------------------------------------
// 🧩 Tipos globales del sistema RED ENNIER TASK APP
// ------------------------------------------------------------

// --- Cliente ---
export interface Customer {
  id?: string;
  name: string;
  lastName?: string;
  phone: string;
  email?: string;
  address: string;
  notes?: string;
  createdAt?: string;
}

// --- Técnico ---
export interface Technician {
  id?: string;
  name: string;
  lastName: string;
  phone?: string;
  email?: string;
  specialty?: string;
  createdAt?: string;
}

// --- Tipo de servicio ---
export interface ServiceType {
  id?: string;
  name: string;
  description?: string;
  color?: string;
  createdAt?: string;
}

// --- Usuario del sistema ---
export interface User {
  _id: string;
  username: string;
  role: 'admin' | 'technician';
  token: string;
}

// --- Tarea principal ---
export interface Task {
  id?: string;
  code?: string;
  title: string;
  description?: string;
  clientName?: string;
  clientPhone?: string;
  clientId?: string;
  technicianId?: string;
  technicianName?: string;
  serviceTypeId?: string;
  serviceTypeName?: string;
  address?: string;
  googleMapsLink?: string;
  scheduledDate?: string;     // formato ISO
  scheduledTime?: string;     // hh:mm
  status?: 'pendiente' | 'en progreso' | 'completada' | 'no completada';
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

// --- Tipos auxiliares ---
export interface ApiError {
  message: string;
  status?: number;
}

// --- Respuesta estándar de API ---
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ------------------------------------------------------------
// 🧠 Recordatorio:
// Importa los tipos donde los necesites con:
// import { Task, Customer, Technician, ServiceType, User } from '../types';
// ------------------------------------------------------------
