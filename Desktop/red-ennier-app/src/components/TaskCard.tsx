import React from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { formatDate } from '../lib/utils';
import { Task, TaskStatus } from '../types';
import { MessageCircle, MapPin, Play, Pause, Check, Clock, User, Calendar, Map as MapIcon, Edit } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit }) => {
  const { updateTask, customers } = useTaskContext();
  
  const getStatusGradientStyle = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETADA: return 'from-green-500 to-green-700';
      case TaskStatus.NO_COMPLETADA: return 'from-red-600 to-red-800';
      case TaskStatus.EN_PROCESO: return 'from-blue-500 to-blue-700';
      case TaskStatus.PENDIENTE:
      default: return 'from-yellow-400 to-orange-500';
    }
  };

  const handleStartTask = () => updateTask(task.id, { status: TaskStatus.EN_PROCESO });
  const handlePauseTask = () => updateTask(task.id, { status: TaskStatus.PENDIENTE });
  const handleCompleteTask = () => updateTask(task.id, { status: TaskStatus.COMPLETADA });

  const openWhatsApp = () => {
    const message = `Hola ${task.clientName}, te escribo desde RED ENNIER TASK APP sobre tu servicio.`;
    const formattedPhone = task.clientPhone.replace(/\D/g, '');
    window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const customer = customers.find(c => c.name === task.clientName);
  const hasCoordinates = customer?.latitude && customer?.longitude;
  
  const openGoogleMaps = () => {
    if (hasCoordinates) {
      const query = `${customer!.latitude},${customer!.longitude}`;
      
      // --- CORRECCIÓN FINAL Y DEFINITIVA DE LA URL BASE ---
      // Usamos la URL CLARA de Google Maps (maps.google.com)
      window.open(`http://maps.google.com/?q=${query}`, '_blank');
    }
  };

  return (
    // Contenedor principal con esquinas redondeadas
    <div className="bg-white rounded-xl shadow-xl hover:shadow-2xl transition-shadow overflow-hidden border border-gray-100">
      
      {/* --- ENCABEZADO DEGRADADO --- */}
      <div className={`p-3 text-white font-bold flex justify-between items-center bg-gradient-to-r ${getStatusGradientStyle(task.status)}`}>
        <span className="text-sm uppercase">{task.status}</span>
        <span className="text-xs opacity-70">#{task.code}</span>
      </div>

      {/* --- CUERPO DE LA TARJETA --- */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
          
          {/* Píldora de Cliente */}
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white" title="Cliente">
            {task.clientName}
          </span>
        </div>
        
        {/* Píldora de Descripción */}
        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 mb-3">
          <p className="text-sm text-gray-700 line-clamp-2">{task.description}</p>
        </div>
        
        <div className="grid grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-700 mb-4">
          <div className="flex items-center gap-1">
            <User className="w-4 h-4 text-primary-500" />
            <span>{task.technicianName}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-primary-500" />
            <span>{task.address}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4 text-primary-500" />
            <span>{formatDate(task.scheduledDate)}</span>
          </div>
        </div>

        <div className="flex gap-2">
          {task.status === TaskStatus.PENDIENTE && (
            <button
              onClick={handleStartTask}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Play className="w-5 h-5" />
              <span>Iniciar Tarea</span>
            </button>
          )}
          {task.status === TaskStatus.EN_PROCESO && (
            <>
              <button
                onClick={handlePauseTask}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-yellow-500 text-white font-medium rounded-lg hover:bg-yellow-600 transition-colors"
              >
                <Pause className="w-5 h-5" />
                <span>Pausar</span>
              </button>
              <button
                onClick={handleCompleteTask}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition-colors"
              >
                <Check className="w-5 h-5" />
                <span>Completar</span>
              </button>
            </>
          )}
        </div>
        
        <div className="flex gap-2 mt-2">
          <button
            onClick={openWhatsApp}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition-colors"
            title="WhatsApp"
          >
            <MessageCircle className="w-5 h-5" />
            <span>WhatsApp</span>
          </button>
          
          {/* BOTÓN CONDICIONAL */}
          <button
            onClick={openGoogleMaps}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-white font-medium rounded-lg transition-colors ${
              hasCoordinates ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 cursor-not-allowed'
            }`}
            title={hasCoordinates ? "Navegar por Coordenadas" : "Coordenadas no registradas"}
            disabled={!hasCoordinates}
          >
            <MapIcon className="w-5 h-5" />
            <span>Cómo Llegar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;