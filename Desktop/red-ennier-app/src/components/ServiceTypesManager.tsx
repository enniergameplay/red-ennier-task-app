import React, { useState } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { ServiceType } from '../types';
import { Plus, Palette, Edit, Trash2 } from 'lucide-react';
import ServiceTypeForm from './ServiceTypeForm'; 
import { useAuth } from '../contexts/AuthContext'; // <-- Importar Auth

const ServiceTypesManager: React.FC = () => {
  const { serviceTypes, deleteServiceType } = useTaskContext();
  const { user } = useAuth(); // <-- Obtener usuario
  const isAdmin = user?.role === 'admin'; // <-- Verificar rol
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState<ServiceType | null>(null);

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el servicio "${name}"?`)) {
      deleteServiceType(id);
    }
  };

  const handleEdit = (service: ServiceType) => {
    setServiceToEdit(service);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setServiceToEdit(null);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Título y Botón Compactos - Estilo Píldora */}
      <div className="flex justify-between items-center mb-5 bg-white p-4 rounded-xl shadow-md border border-primary-300">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">Tipos de Servicio</h2>
          <p className="mt-0.5 text-md text-gray-600">Define los trabajos que realizas</p>
        </div>
        
        {/* BOTÓN AÑADIR: VISIBLE SOLO PARA ADMIN */}
        {isAdmin && (
          <button
            onClick={() => setIsFormOpen(true)} 
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all shadow-md text-sm"
          >
            <Plus className="w-4 h-4" />
            Añadir Servicio
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {serviceTypes.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Palette className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-xl text-gray-500">No hay servicios definidos.</p>
            <p className="text-gray-400">¡Añade el primero para empezar!</p>
          </div>
        ) : (
          serviceTypes.map((service) => (
            <div key={service.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-4 border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-5 h-5 rounded-full"
                    style={{ backgroundColor: service.color }}
                  ></div>
                  <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                </div>
                <span className="text-xs font-medium text-gray-500">#{service.id.slice(-5)}</span>
              </div>
              
              {/* BOTONES DE GESTIÓN: VISIBLES SOLO PARA ADMIN */}
              <div className="flex gap-2">
                {isAdmin && (
                  <>
                    <button
                      onClick={() => handleEdit(service)}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-md hover:bg-blue-200 transition-colors"
                    >
                      <Edit className="w-3 h-3" />
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(service.id, service.name)}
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

      {/* FORMULARIO DE SERVICIO */}
      {isFormOpen && <ServiceTypeForm serviceToEdit={serviceToEdit} onClose={handleCloseForm} />}
    </div>
  );
};

export default ServiceTypesManager;