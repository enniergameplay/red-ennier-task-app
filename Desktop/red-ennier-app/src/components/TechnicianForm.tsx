import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { Technician } from '../types'; // <-- Importar el tipo Technician
import { X } from 'lucide-react';

interface TechnicianFormProps {
  onClose: () => void;
  technicianToEdit: Technician | null; // <-- Prop para editar
}

const TechnicianForm: React.FC<TechnicianFormProps> = ({ onClose, technicianToEdit }) => {
  const { addTechnician, updateTechnician } = useTaskContext();
  const [formData, setFormData] = useState({
    name: '',
    lastName: '',
    dni: '',
    phone: '',
    photoUrl: 'https://i.pravatar.cc/150?img=3',
  });

  // --- Efecto para rellenar el formulario si estamos editando ---
  useEffect(() => {
    if (technicianToEdit) {
      setFormData({
        name: technicianToEdit.name,
        lastName: technicianToEdit.lastName,
        dni: technicianToEdit.dni,
        phone: technicianToEdit.phone,
        photoUrl: technicianToEdit.photoUrl,
      });
    } else {
      setFormData({
        name: '',
        lastName: '',
        dni: '',
        phone: '',
        photoUrl: 'https://i.pravatar.cc/150?img=3',
      });
    }
  }, [technicianToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- La función ahora maneja tanto crear como actualizar ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.lastName || !formData.dni || !formData.phone) {
      alert('Por favor, completa todos los campos.');
      return;
    }

    if (technicianToEdit) {
      // Si estamos editando, llamamos a updateTechnician
      updateTechnician(technicianToEdit.id, formData);
    } else {
      // Si estamos creando, llamamos a addTechnician
      addTechnician(formData);
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
        <div className="flex justify-between items-center p-6 border-b">
          {/* --- El título cambia dinámicamente --- */}
          <h3 className="text-2xl font-bold text-gray-900">{technicianToEdit ? 'Editar Técnico' : 'Añadir Nuevo Técnico'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cédula de Identidad</label>
            <input
              type="text"
              name="dni"
              value={formData.dni}
              onChange={handleChange}
              placeholder="Ej: V-12345678"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Ej: +58 412-1234567"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL de Foto (Opcional)</label>
            <input
              type="url"
              name="photoUrl"
              value={formData.photoUrl}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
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
              {technicianToEdit ? 'Guardar Cambios' : 'Guardar Técnico'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TechnicianForm;