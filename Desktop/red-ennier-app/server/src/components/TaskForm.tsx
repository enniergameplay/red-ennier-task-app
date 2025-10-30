import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { Task, TaskStatus, Customer, Technician, ServiceType } from '../types'; // <- Tipos correctos
import { X, Calendar, User, Wrench, MapPin, Phone } from 'lucide-react';

interface TaskFormProps {
  onClose: () => void;
  taskToEdit: Task | null;
}

const TaskForm: React.FC<TaskFormProps> = ({ onClose, taskToEdit }) => {
  const { addTask, updateTask, technicians, serviceTypes, customers } = useTaskContext();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: TaskStatus.PENDIENTE as TaskStatus, // <-- USAMOS EL ENUM CORREGIDO
    technicianId: '',
    serviceTypeId: '',
    clientId: '',
    clientName: '',
    clientPhone: '',
    address: '',
    scheduledDate: '',
  });

  useEffect(() => {
    if (taskToEdit) {
      setFormData({
        title: taskToEdit.title,
        description: taskToEdit.description,
        status: taskToEdit.status, 
        technicianId: taskToEdit.technicianId,
        serviceTypeId: taskToEdit.serviceTypeId,
        clientId: customers.find(c => c.name === taskToEdit.clientName)?.id || '',
        clientName: taskToEdit.clientName,
        clientPhone: taskToEdit.clientPhone,
        address: taskToEdit.address,
        scheduledDate: new Date(taskToEdit.scheduledDate).toISOString().slice(0, 16),
      });
    } else {
      setFormData({
        title: '',
        description: '',
        status: TaskStatus.PENDIENTE,
        technicianId: '',
        serviceTypeId: '',
        clientId: '',
        clientName: '',
        clientPhone: '',
        address: '',
        scheduledDate: '',
      });
    }
  }, [taskToEdit, customers]);

  useEffect(() => {
    const selectedCustomer = customers.find(c => c.id === formData.clientId);
    if (selectedCustomer) {
      setFormData(prev => ({
        ...prev,
        clientName: selectedCustomer.name,
        clientPhone: selectedCustomer.mainPhone,
        address: selectedCustomer.address,
      }));
    } else if (!taskToEdit) {
      setFormData(prev => ({
        ...prev,
        clientName: '',
        clientPhone: '',
        address: '',
      }));
    }
  }, [formData.clientId, customers, taskToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value as TaskStatus | string })); // Cast for status update
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedTechnician = technicians.find(t => t.id === formData.technicianId);
    const selectedService = serviceTypes.find(s => s.id === formData.serviceTypeId);

    if (!formData.title || !formData.technicianId || !formData.serviceTypeId || !formData.clientName || !formData.address || !formData.scheduledDate) {
      alert('Por favor, completa todos los campos obligatorios.');
      return;
    }

    const taskPayload = {
      title: formData.title,
      description: formData.description,
      status: formData.status, 
      clientName: formData.clientName,
      clientPhone: formData.clientPhone,
      address: formData.address,
      googleMapsLink: `https://maps.google.com/?q=${encodeURIComponent(formData.address)}`,
      technicianId: formData.technicianId,
      technicianName: selectedTechnician ? `${selectedTechnician.name} ${selectedTechnician.lastName}` : 'No asignado',
      serviceTypeId: formData.serviceTypeId,
      serviceTypeName: selectedService ? selectedService.name : 'Sin servicio',
      scheduledDate: new Date(formData.scheduledDate).toISOString(),
    };

    if (taskToEdit) {
      updateTask(taskToEdit.id, taskPayload);
    } else {
      addTask(taskPayload);
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
          <h3 className="text-2xl font-bold text-gray-900">{taskToEdit ? 'Editar Tarea' : 'Crear Nueva Tarea'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Título de la Tarea *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Ej: Instalación de internet"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha y Hora Programada *</label>
              <input
                type="datetime-local"
                name="scheduledDate"
                value={formData.scheduledDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          {/* Selector de Estado */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado de la Tarea</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value={TaskStatus.PENDIENTE}>Pendiente</option>
              <option value={TaskStatus.EN_PROCESO}>En Proceso</option>
              <option value={TaskStatus.COMPLETADA}>Completada</option>
              <option value={TaskStatus.NO_COMPLETADA}>No Completada</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              placeholder="Detalles del trabajo a realizar..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><User className="inline w-4 h-4 mr-1"/> Técnico Asignado *</label>
              <select
                name="technicianId"
                value={formData.technicianId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Selecciona un técnico</option>
                {technicians.map(tech => (
                  <option key={tech.id} value={tech.id}>{tech.name} {tech.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Wrench className="inline w-4 h-4 mr-1"/> Tipo de Servicio *</label>
              <select
                name="serviceTypeId"
                value={formData.serviceTypeId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Selecciona un servicio</option>
                {serviceTypes.map(service => (
                  <option key={service.id} value={service.id}>{service.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><User className="inline w-4 h-4 mr-1"/> Cliente Existente</label>
              <select
                name="clientId"
                value={formData.clientId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Selecciona un cliente (opcional)</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>{customer.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><User className="inline w-4 h-4 mr-1"/> Nombre del Cliente *</label>
              <input
                type="text"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                placeholder="Nombre completo"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1"><Phone className="inline w-4 h-4 mr-1"/> Teléfono del Cliente *</label>
              <input
                type="tel"
                name="clientPhone"
                value={formData.clientPhone}
                onChange={handleChange}
                placeholder="+58 424-1112233"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1"><MapPin className="inline w-4 h-4 mr-1"/> Dirección *</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Calle Falsa 123, Maracaibo"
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
              {taskToEdit ? 'Guardar Cambios' : 'Crear Tarea'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;