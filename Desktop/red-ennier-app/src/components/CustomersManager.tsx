import React, { useState } from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { Customer } from '../types';
import { Plus, User, Phone, MapPin, Edit, Trash2, Map, Globe } from 'lucide-react';
import CustomerForm from './CustomerForm';
import CustomerHistory from './CustomerHistory'; 
import { useAuth } from '../contexts/AuthContext'; // <-- Importar Auth

const CustomersManager: React.FC = () => {
  const { customers, deleteCustomer } = useTaskContext();
  const { user } = useAuth(); // <-- Obtener usuario
  const isAdmin = user?.role === 'admin'; // <-- Verificar rol
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar al cliente "${name}"?`)) {
      deleteCustomer(id);
    }
  };

  const openGoogleMaps = (customer: Customer) => {
    const query = customer.latitude && customer.longitude 
        ? `${customer.latitude},${customer.longitude}` 
        : encodeURIComponent(customer.address);
        
    window.open(`http://googleusercontent.com/maps.google.com/search?q=${query}`, '_blank');
  };

  const handleEdit = (customer: Customer) => {
    setCustomerToEdit(customer);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setCustomerToEdit(null);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Título y Botón Compactos - Estilo Píldora */}
      <div className="flex justify-between items-center mb-5 bg-white p-4 rounded-xl shadow-md border border-primary-300">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">Datos del Cliente</h2>
          <p className="mt-0.5 text-md text-gray-600">Gestiona la información de tus clientes</p>
        </div>
        {/* BOTÓN AÑADIR: VISIBLE SOLO PARA ADMIN */}
        {isAdmin && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all shadow-md text-sm"
            >
              <Plus className="w-4 h-4" />
              Añadir Cliente
            </button>
        )}
      </div>

      <div className="space-y-4">
        {customers.length === 0 ? (
          <div className="text-center py-12">
            <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-xl text-gray-500">No hay clientes registrados.</p>
            <p className="text-gray-400">¡Añade el primero para empezar!</p>
          </div>
        ) : (
          customers.map((customer) => (
            <div key={customer.id} className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
              <div className="p-6">
                
                {/* --- SECCIÓN PRINCIPAL DEL CLIENTE --- */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{customer.name}</h3>
                    <p className="text-sm text-gray-500">Recibe: {customer.contactPerson}</p>
                  </div>
                  <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">#{customer.id.slice(-5)}</span>
                </div>
                
                <div className="space-y-2 text-sm text-gray-700 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary-500" />
                    <span className="truncate">{customer.address}</span>
                  </div>
                  
                  {/* --- Mostrar Coordenadas si Existen --- */}
                  {(customer.latitude && customer.longitude) && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Globe className="w-4 h-4 text-gray-400" />
                        <span>Lat: {customer.latitude} / Lng: {customer.longitude}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary-500" />
                    <span>{customer.mainPhone}</span>
                  </div>
                  {customer.secondaryPhone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-500">{customer.secondaryPhone}</span>
                    </div>
                  )}
                </div>

                {/* --- BOTONES DE ACCIÓN --- */}
                <div className="flex gap-2 mb-4"> 
                  <button
                    onClick={() => openGoogleMaps(customer)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    <Map className="w-4 h-4" />
                    Ver en Mapa
                  </button>
                  
                  {/* BOTONES DE EDICIÓN/ELIMINACIÓN: VISIBLES SOLO PARA ADMIN */}
                  {isAdmin && (
                    <>
                        <button
                          onClick={() => handleEdit(customer)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id, customer.name)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-100 text-red-700 text-sm font-medium rounded-lg hover:bg-red-200 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Eliminar
                        </button>
                    </>
                  )}
                </div>

                {/* --- SECCIÓN DE HISTORIAL INDIVIDUAL --- */}
                <CustomerHistory customerName={customer.name} />

              </div>
            </div>
          ))
        )}
      </div>

      {/* FORMULARIO DE CLIENTE */}
      {isFormOpen && <CustomerForm customerToEdit={customerToEdit} onClose={handleCloseForm} />}
    </div>
  );
};

export default CustomersManager;