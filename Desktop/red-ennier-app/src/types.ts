// src/types.ts

// Estados posibles de una tarea
export enum TaskStatus {
  PENDIENTE = 'PENDIENTE',
  EN_PROCESO = 'EN PROCESO',
  COMPLETADA = 'COMPLETADA',
  NO_COMPLETADA = 'NO COMPLETADA',
}

// Estructura de los materiales/herramientas de una tarea
export interface Material {
  id: string;
  text: string;
}

// Estructura principal de una Tarea
export interface Task {
  id: string;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  clientName: string;
  clientPhone: string;
  address: string;
  googleMapsLink: string;
  technicianId: string;
  technicianName: string;
  serviceTypeId: string;
  serviceTypeName: string;
  scheduledDate: string;
  createdAt: string;
  updatedAt: string;
  failureDescription?: string;
  solutionDescription?: string;
  images?: string[];
  materials?: Material[]; // ← esta línea activa los materiales
}

// Estructura de un Técnico
export interface Technician {
  id: string;
  name: string;
  lastName: string;
  dni: string;
  phone: string;
  photoUrl: string;
}

// Estructura de un Cliente
export interface Customer {
  id: string;
  name: string;
  address: string;
  mainPhone: string;
  secondaryPhone?: string;
  contactPerson: string;
  latitude?: number;
  longitude?: number;
}

// Estructura de un Tipo de Servicio
export interface ServiceType {
  id: string;
  name: string;
  color: string;
}
