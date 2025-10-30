import React, { useState } from 'react';
import { Task } from '../types';
import { formatDate } from '../lib/utils';
import { ChevronDown, ChevronUp, Calendar, User, MapPin, CheckCircle, AlertCircle, Clock } from 'lucide-react';

interface TaskHistoryCardProps {
  task: Task;
  isCompact?: boolean; // <-- NUEVA PROP para el modo compacto (Historial Cliente)
}

const TaskHistoryCard: React.FC<TaskHistoryCardProps> = ({ task, isCompact = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETADA': return <CheckCircle className="w-5 h-5 text-success-500" />;
      case 'NO COMPLETADA': return <AlertCircle className="w-5 h-5 text-danger-500" />;
      case 'EN PROCESO': return <Clock className="w-5 h-5 text-blue-500" />;
      case 'PENDIENTE':
      default: return <Clock className="w-5 h-5 text-warning-500" />;
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'COMPLETADA': return 'bg-green-400 text-green-900';
      case 'NO COMPLETADA': return 'bg-red-600 text-white';
      case 'EN PROCESO': return 'bg-blue-500 text-white';
      case 'PENDIENTE':
      default: return 'bg-yellow-400 text-yellow-900';
    }
  };

  const cardClasses = isCompact 
    ? "bg-gray-50 border border-gray-200" // Diseño compacto
    : "bg-white shadow-md hover:shadow-lg border border-gray-100"; // Diseño normal

  const headerClasses = isCompact
    ? "py-2 px-3 text-sm" // Header más pequeño
    : "p-4 text-lg"; // Header normal

  const titleClasses = isCompact ? "font-medium text-sm" : "font-semibold text-lg";

  return (
    <div className={`rounded-xl overflow-hidden transition-all duration-300 ${cardClasses}`}>
      {/* --- Cabecera de la Tarjeta (Siempre Visible) --- */}
      <div
        className={`${headerClasses} flex justify-between items-center cursor-pointer`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          {getStatusIcon(task.status)}
          <div>
            <h3 className={`${titleClasses} text-gray-900`}>{task.title}</h3>
            {isCompact && <p className="text-xs text-gray-500">Cód: {task.code}</p>}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getStatusBadgeStyle(task.status)}`}>
            {task.status}
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {/* --- Cuerpo de la Tarjeta (Plegable) --- */}
      {isExpanded && (
        <div className={`px-4 ${isCompact ? 'py-3' : 'pb-4'} border-t border-gray-100`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-700 mt-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-3 h-3 text-primary-500" />
              <span><span className="font-medium">Fecha:</span> {formatDate(task.scheduledDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3 h-3 text-primary-500" />
              <span><span className="font-medium">Dirección:</span> {task.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-3 h-3 text-primary-500" />
              <span><span className="font-medium">Técnico:</span> {task.technicianName}</span>
            </div>
          </div>
          
          {task.description && (
            <div className="mt-3 p-2 bg-gray-100 rounded-lg">
              <p className="text-xs text-gray-600"><span className="font-medium">Descripción:</span> {task.description}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskHistoryCard;