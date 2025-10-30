import React from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { Task } from '../types';
import TaskHistoryCard from './TaskHistoryCard'; 
import { ListChecks, Clock } from 'lucide-react';

interface CustomerHistoryProps {
  customerName: string; // Recibimos el nombre del cliente para filtrar
}

const CustomerHistory: React.FC<CustomerHistoryProps> = ({ customerName }) => {
  const { tasks } = useTaskContext();

  // Filtramos todas las tareas que coincidan con el nombre del cliente
  const customerTasks = tasks
    .filter(task => task.clientName === customerName)
    .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime()); // Ordenar por fecha reciente

  return (
    <div className="mt-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <ListChecks className="w-5 h-5 text-primary-600" />
        Récord de Servicios ({customerTasks.length})
      </h3>

      <div className="space-y-3">
        {customerTasks.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
            <Clock className="w-10 h-10 mx-auto text-gray-400 mb-2" />
            <p className="text-md text-gray-600">Este cliente aún no tiene tareas registradas.</p>
          </div>
        ) : (
          customerTasks.map((task: Task) => (
            // <-- ACTIVAMOS EL MODO COMPACTO -->
            <TaskHistoryCard key={task.id} task={task} isCompact={true} /> 
          ))
        )}
      </div>
    </div>
  );
};

export default CustomerHistory;