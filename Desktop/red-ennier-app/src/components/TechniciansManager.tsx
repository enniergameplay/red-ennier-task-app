// src/components/TechniciansManager.tsx
import React, { useState } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { useAuth } from '../contexts/AuthContext';

// ⚙️ Forzamos a TypeScript a usar el tipo correcto del frontend
import type { Technician } from '../types';

// Íconos (verificados)
import { UserPlus, Phone, BadgeCheck, Edit, Trash2 } from 'lucide-react';
import TechnicianForm from './TechnicianForm';

const TechniciansManager: React.FC = () => {
  const { technicians, deleteTechnician } = useTaskContext();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [technicianToEdit, setTechnicianToEdit] = useState<Technician | null>(null);

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar a ${name}?`)) {
      deleteTechnician(id);
    }
  };

  const handleEdit = (technician: Technician) => {
    setTechnicianToEdit(technician);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setTechnicianToEdit(null);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-5 bg-white p-4 rounded-xl shadow-md border border-primary-300">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">Gestión de Técnicos</h2>
          <p className="mt-0.5 text-md text-gray-600">Administra el personal de campo</p>
        </div>

        {/* Botón agregar visible solo para admin */}
        {isAdmin && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all shadow-md text-sm"
          >
            <UserPlus className="w-4 h-4" />
            Añadir Técnico
          </button>
        )}
      </div>

      {/* Listado de técnicos */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {technicians.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <UserPlus className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-xl text-gray-500">No hay técnicos registrados.</p>
            <p className="text-gray-400">¡Añade el primero para empezar!</p>
          </div>
        ) : (
          technicians.map((tech: Technician) => (
            <div
              key={tech.id}
              className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
            >
              <div className="p-6">
                <div className="flex items-center mb-4">
                  {tech.photoUrl ? (
                    <img
                      src={tech.photoUrl}
                      alt={`${tech.name} ${tech.lastName}`}
                      className="w-16 h-16 rounded-full object-cover mr-4"
                    />
                  ) : (
                    <div className="w-16 h-16 mr-4 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold text-xl">
                      {tech.name?.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {tech.name} {tech.lastName}
                    </h3>
                    {tech.id && (
                      <p className="text-sm text-gray-500">ID: {tech.id.slice(-5)}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-sm text-gray-700 mb-4">
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="w-4 h-4 text-primary-500" />
                    <span>{(tech as any).specialty || 'Técnico general'}</span>

                  </div>
                  {tech.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary-500" />
                      <span>{tech.phone}</span>
                    </div>
                  )}
                </div>

                {/* Botones de gestión: solo admin */}
                {isAdmin && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(tech)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-200 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(tech.id || '', tech.name)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-100 text-red-700 text-sm font-medium rounded-lg hover:bg-red-200 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Formulario modal */}
      {isFormOpen && (
        <TechnicianForm
          technicianToEdit={technicianToEdit}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
};

export default TechniciansManager;
