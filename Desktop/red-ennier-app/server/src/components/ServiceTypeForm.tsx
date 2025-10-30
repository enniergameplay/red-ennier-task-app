import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { ServiceType } from '../types'; // <-- Importar el tipo ServiceType
import { X } from 'lucide-react';

interface ServiceTypeFormProps {
  onClose: () => void;
  serviceToEdit: ServiceType | null; // <-- Prop para editar
}

const ServiceTypeForm: React.FC<ServiceTypeFormProps> = ({ onClose, serviceToEdit }) => {
  const { addServiceType, updateServiceType } = useTaskContext();
  const [formData, setFormData] = useState({
    name: '',
    color: '#3B82F6',
  });

  // --- Efecto para rellenar el formulario si estamos editando ---
  useEffect(() => {
    if (serviceToEdit) {
      setFormData({
        name: serviceToEdit.name,
        color: serviceToEdit.color,
      });
    } else {
      setFormData({
        name: '',
        color: '#3B82F6',
      });
    }
  }, [serviceToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- La función ahora maneja tanto crear como actualizar ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      alert('Por favor, introduce un nombre para el servicio.');
      return;
    }

    if (serviceToEdit) {
      // Si estamos editando, llamamos a updateServiceType
      updateServiceType(serviceToEdit.id, formData);
    } else {
      // Si estamos creando, llamamos a addServiceType
      addServiceType(formData);
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
        <div className="flex justify-between items-center p-6 border-b">
          {/* --- El título cambia dinámicamente --- */}
          <h3 className="text-2xl font-bold text-gray-900">{serviceToEdit ? 'Editar Servicio' : 'Añadir Nuevo Servicio'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Servicio</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Instalación de Cámaras"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color de la Etiqueta</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="color"
                value={formData.color}
                onChange={handleChange}
                className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
              />
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="#3B82F6"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Elige un color para identificar este servicio.</p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all"
            >
              {/* --- El texto del botón también cambia --- */}
              {serviceToEdit ? 'Guardar Cambios' : 'Guardar Servicio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ServiceTypeForm;