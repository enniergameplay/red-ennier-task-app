// src/components/CustomerHistory.tsx
import React from 'react';
import { useTasks } from '../contexts/TaskContext';
import { Task } from '../types';

interface Props {
  customerName: string;
}

const CustomerHistory: React.FC<Props> = ({ customerName }) => {
  const { tasks } = useTasks();

  // Filtramos todas las tareas que coincidan con el nombre del cliente
  const customerTasks: Task[] = (tasks || [])
    .filter((task: Task) => task.clientName?.toLowerCase() === customerName.toLowerCase())
    .sort(
      (a, b) =>
        new Date(b.scheduledDate || '').getTime() -
        new Date(a.scheduledDate || '').getTime()
    ); // Ordenar por fecha reciente

  return (
    <div className="bg-white shadow-md rounded-xl p-4 mt-4">
      <h3 className="text-lg font-semibold text-primary-700 mb-3">
        Historial de {customerName}
      </h3>

      {customerTasks.length === 0 ? (
        <p className="text-gray-500 text-sm">
          No hay tareas registradas para este cliente.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {customerTasks.map((task) => (
            <li key={task.id} className="py-3">
              <p className="text-sm text-gray-800">
                <strong>{task.serviceTypeName || 'Servicio'}</strong> —{' '}
                {task.status || 'pendiente'}
              </p>
              <p className="text-xs text-gray-500">
                Fecha: {task.scheduledDate || 'Sin fecha asignada'}
              </p>
              {task.technicianName && (
                <p className="text-xs text-gray-500">
                  Técnico: {task.technicianName}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomerHistory;
