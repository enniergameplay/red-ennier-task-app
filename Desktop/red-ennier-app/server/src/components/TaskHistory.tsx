import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { formatDate } from '../lib/utils';
import { TaskStatus, Task } from '../types';
import { Filter, Calendar, ChevronDown } from 'lucide-react';
import TaskHistoryCard from './TaskHistoryCard';

const TaskHistory: React.FC = () => {
  const { tasks, technicians, updateTask } = useTaskContext();
  const [filterTechnician, setFilterTechnician] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // --- LÓGICA CORREGIDA PARA LA API ---
  // Esta función comprueba las tareas vencidas y llama a la API si es necesario.
  useEffect(() => {
    const checkOverdueTasks = () => {
      const now = new Date();
      tasks.forEach(task => {
        const scheduledDate = new Date(task.scheduledDate);
        
        // Verifica que el estado es PENDIENTE y que la fecha ya pasó
        if (scheduledDate < now && task.status === TaskStatus.PENDIENTE) { 
          // Llamada directa a la función del contexto conectada a la API
          updateTask(task.id, { status: TaskStatus.NO_COMPLETADA }); 
          // NOTA: La función updateTask del contexto se encarga de recargar todos los datos.
        }
      });
    };
    
    // Ejecutar inmediatamente y luego revisar cada minuto
    checkOverdueTasks();
    const intervalId = setInterval(checkOverdueTasks, 60000); 

    // Limpieza al desmontar
    return () => clearInterval(intervalId);
  }, [tasks, updateTask]); // Dependencias: Si las tareas cambian o la función de actualización cambia

  // Lógica de filtros
  const filteredTasks = tasks.filter(task => {
    const technicianMatch = filterTechnician === 'all' || task.technicianId === filterTechnician;
    const statusMatch = filterStatus === 'all' || task.status === filterStatus;
    return technicianMatch && statusMatch;
  });

  return (
    <>
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Título y Botón Compactos - Estilo Píldora */}
        <div className="flex justify-between items-center mb-5 bg-white p-4 rounded-xl shadow-md border border-primary-300">
          <div>
            <h2 className="text-2xl font-extrabold text-primary-600">Historial de Tareas</h2>
            <p className="mt-0.5 text-md text-gray-600">Revisa el estado de todas tus tareas pasadas y presentes</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-md mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex items-center gap-2 flex-1">
              <Filter className="w-5 h-5 text-primary-500" />
              <label className="font-bold text-gray-700">Filtrar por Técnico:</label>
            </div>
            <div className="relative flex-1">
              <select
                value={filterTechnician}
                onChange={(e) => setFilterTechnician(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-2 pl-4 pr-10 rounded-xl hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
              >
                <option value="all">Todos los Técnicos</option>
                {technicians.map(tech => (
                  <option key={tech.id} value={tech.id}>{tech.name} {tech.lastName}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
                <ChevronDown className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-1">
            <Filter className="w-5 h-5 text-primary-500" />
            <label className="font-bold text-gray-700">Filtrar por Estado:</label>
          </div>
          <div className="relative flex-1">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-2 pl-4 pr-10 rounded-xl hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
            >
              <option value="all">Todos los Estados</option>
              <option value={TaskStatus.PENDIENTE}>Pendiente</option>
              <option value={TaskStatus.EN_PROCESO}>En Proceso</option>
              <option value={TaskStatus.COMPLETADA}>Completada</option>
              <option value={TaskStatus.NO_COMPLETADA}>No Completada</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
              <ChevronDown className="w-5 h-5" />
            </div>
          </div>
        </div>

      </div>

      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-xl text-gray-500">No se encontraron tareas con los filtros seleccionados.</p>
          </div>
        ) : (
          filteredTasks.map((task: Task) => (
            <TaskHistoryCard key={task.id} task={task} />
          ))
        )}
      </div>
    </>
  );
};

export default TaskHistory;