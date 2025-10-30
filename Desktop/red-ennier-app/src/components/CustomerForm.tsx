import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { Customer } from '../types';
import { X, MapPin, Map, Globe } from 'lucide-react'; // Importamos Globe para las coordenadas

interface CustomerFormProps {
  onClose: () => void;
  customerToEdit: Customer | null; 
}

const CustomerForm: React.FC<CustomerFormProps> = ({ onClose, customerToEdit }) => {
  const { addCustomer, updateCustomer } = useTaskContext();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    mainPhone: '',
    secondaryPhone: '',
    contactPerson: '',
    latitude: '' as string | number, // Usamos string para el input
    longitude: '' as string | number, // Usamos string para el input
  });

  // Efecto para rellenar el formulario si estamos editando
  useEffect(() => {
    if (customerToEdit) {
      setFormData({
        name: customerToEdit.name,
        address: customerToEdit.address,
        mainPhone: customerToEdit.mainPhone,
        secondaryPhone: customerToEdit.secondaryPhone || '',
        contactPerson: customerToEdit.contactPerson,
        latitude: customerToEdit.latitude || '',
        longitude: customerToEdit.longitude || '',
      });
    } else {
      setFormData({
        name: '',
        address: '',
        mainPhone: '',
        secondaryPhone: '',
        contactPerson: '',
        latitude: '',
        longitude: '',
      });
    }
  }, [customerToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.address || !formData.mainPhone || !formData.contactPerson) {
      alert('Por favor, completa los campos obligatorios.');
      return;
    }
    
    // Convertir Lat/Lng a número para guardar
    const payload = {
        ...formData,
        latitude: formData.latitude ? Number(formData.latitude) : undefined,
        longitude: formData.longitude ? Number(formData.longitude) : undefined,
    };

    if (customerToEdit) {
      updateCustomer(customerToEdit.id, payload);
    } else {
      addCustomer(payload);
    }
    
    onClose();
  };
  
  // Función para abrir Google Maps y copiar coordenadas
  const handleOpenMap = () => {
    const address = formData.address.trim() 
      ? encodeURIComponent(formData.address) 
      : 'Ubicación actual'; // Fallback
      
    // CORRECCIÓN: La URL debe ir directamente a maps.google.com/search
    window.open(`http://maps.google.com/search?q=${address}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto transform transition-all">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
          <h3 className="text-2xl font-bold text-gray-900">{customerToEdit ? 'Editar Cliente' : 'Añadir Nuevo Cliente'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Cliente *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Juan Pérez"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección Completa *</label>
            <div className="flex gap-2">
                <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Calle Falsa 123, Maracaibo"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                />
                <button
                    type="button"
                    onClick={handleOpenMap}
                    className="flex items-center gap-1.5 px-3 py-2 bg-blue-100 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-200 transition-colors"
                    title="Buscar dirección en Google Maps"
                >
                    <Map className="w-4 h-4" />
                </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Busca la dirección en Google Maps y copia la Latitud y Longitud.</p>
          </div>

          {/* --- CAMPOS DE LATITUD Y LONGITUD --- */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Globe className="inline w-4 h-4 mr-1"/> Latitud</label>
              <input
                type="text"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="Ej: 10.6691"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Globe className="inline w-4 h-4 mr-1"/> Longitud</label>
              <input
                type="text"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="Ej: -71.6111"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          {/* --- FIN CAMPOS DE LATITUD Y LONGITUD --- */}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono Principal *</label>
              <input
                type="tel"
                name="mainPhone"
                value={formData.mainPhone}
                onChange={handleChange}
                placeholder="+58 424-1112233"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono Secundario</label>
              <input
                type="tel"
                name="secondaryPhone"
                value={formData.secondaryPhone}
                onChange={handleChange}
                placeholder="+58 412-5556677"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Persona que Recibe *</label>
            <input
              type="text"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleChange}
              placeholder="Nombre de la persona que recibe en el domicilio"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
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
              {customerToEdit ? 'Guardar Cambios' : 'Guardar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;