import React, { useState } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { Task } from '../types';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import TaskForm from './TaskForm';
import { useAuth } from '../contexts/AuthContext'; // <-- Importar Auth

const TasksManager: React.FC = () => {
  const { tasks, deleteTask } = useTaskContext();
  const { user } = useAuth(); // <-- Obtener usuario
  const isAdmin = user?.role === 'admin'; // <-- Verificar rol
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null); 
  const [searchTerm, setSearchTerm] = useState('');

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar la tarea "${title}"? Esta acción no se puede deshacer.`)) {
      deleteTask(id);
    }
  };

  const handleEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setTaskToEdit(null);
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'COMPLETADA': return 'bg-green-400 text-green-900';
      case 'NO COMPLETADA': return 'bg-red-600 text-white';
      case 'EN PROCESO': return 'bg-blue-500 text-white';
      case 'PENDIENTE': default: return 'bg-yellow-400 text-yellow-900';
    }
  };

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.technicianName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Título y Botón Compactos - Estilo Píldora */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-3 bg-white p-4 rounded-xl shadow-md border border-primary-300">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">Gestión de Tareas</h2>
          <p className="mt-0.5 text-md text-gray-600">Administra todas las tareas del sistema</p> 
        </div>
        
        {/* BOTÓN CREAR: VISIBLE SOLO PARA ADMIN */}
        {isAdmin && (
            <button
                onClick={() => { setIsFormOpen(true); setTaskToEdit(null); }}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all shadow-md text-sm"
            >
                <Plus className="w-4 h-4" />
                Crear Nueva Tarea
            </button>
        )}
      </div>

      {/* Barra de búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Buscar por título, cliente, técnico o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <Plus className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-xl text-gray-500">No se encontraron tareas.</p>
            <p className="text-gray-400">¡Crea la primera para empezar!</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-4 border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                  <p className="text-sm text-gray-500">Código: <span className="font-mono font-bold">{task.code}</span></p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusBadgeStyle(task.status)}`}>
                  {task.status}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-700 mb-4">
                <div><span className="font-medium">Cliente:</span> {task.clientName}</div>
                <div><span className="font-medium">Técnico:</span> {task.technicianName}</div>
                <div><span className="font-medium">Servicio:</span> {task.serviceTypeName}</div>
              </div>

              {/* BOTONES DE GESTIÓN: VISIBLES SOLO PARA ADMIN */}
              <div className="flex gap-2">
                {isAdmin && (
                  <>
                    <button
                        onClick={() => handleEdit(task)} 
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-md hover:bg-blue-200 transition-colors"
                    >
                        <Edit className="w-3 h-3" />
                        Editar
                    </button>
                    <button
                        onClick={() => handleDelete(task.id, task.title)}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-red-100 text-red-700 text-xs font-medium rounded-md hover:bg-red-200 transition-colors"
                    >
                        <Trash2 className="w-3 h-3" />
                        Eliminar
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* FORMULARIO DE CREACIÓN/EDICIÓN DE TAREA */}
      {isFormOpen && <TaskForm taskToEdit={taskToEdit} onClose={handleCloseForm} />}
    </div>
  );
};

export default TasksManager;