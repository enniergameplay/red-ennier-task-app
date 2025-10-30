import React, { useState, useEffect } from 'react';
import { X, PlusCircle, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../contexts/AuthContext';
import { useTaskContext } from '../contexts/TaskContext';
import { Customer, Technician, ServiceType, TaskStatus } from '../types';
import { formatDate } from '../lib/utils';

interface TaskFormProps {
  onClose: () => void;
  taskToEdit?: any | null;
}

interface MaterialItem {
  quantity: string;
  name: string;
}

const TaskForm: React.FC<TaskFormProps> = ({ onClose, taskToEdit = null }) => {
  const { user } = useAuth();
  const {
    addTask,
    updateTask,
    customers,
    technicians,
    serviceTypes,
  } = useTaskContext();

  // Materiales (UI editable)
  const [materials, setMaterials] = useState<MaterialItem[]>(
    taskToEdit?.materials?.map((m: any) => {
      // Si ya vienen en formato {id, text} intentamos separarlos a quantity + name
      if (m?.text) {
        const parts = m.text.split('x ');
        if (parts.length === 2) {
          return { quantity: parts[0], name: parts[1] };
        }
      }
      return { quantity: '', name: '' };
    }) || []
  );

  // Form data visible al usuario (sin incluir clientPhone ni googleMapsLink visibles)
  const [formData, setFormData] = useState({
    clientName: taskToEdit?.clientName || '',
    technicianName: taskToEdit?.technicianName || '',
    serviceTypeName: taskToEdit?.serviceTypeName || '',
    description: taskToEdit?.description || '',
    address: taskToEdit?.address || '',
    scheduledDate: taskToEdit?.scheduledDate || '',
  });

  // Campos internos que NO se muestran pero se guardan en la tarea
  const [internalClientPhone, setInternalClientPhone] = useState<string>(
    taskToEdit?.clientPhone || ''
  );
  const [internalGoogleMapsLink, setInternalGoogleMapsLink] = useState<string>(
    taskToEdit?.googleMapsLink || ''
  );

  // Si cambian customers/technicians/serviceTypes y hay taskToEdit, sincronizamos selects
  useEffect(() => {
    if (taskToEdit) {
      setFormData((prev) => ({
        ...prev,
        clientName: taskToEdit.clientName || prev.clientName,
        technicianName: taskToEdit.technicianName || prev.technicianName,
        serviceTypeName: taskToEdit.serviceTypeName || prev.serviceTypeName,
      }));
      setInternalClientPhone(taskToEdit.clientPhone || '');
      setInternalGoogleMapsLink(taskToEdit.googleMapsLink || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskToEdit, customers, technicians, serviceTypes]);

  // Cuando el usuario selecciona un cliente -> autocompletar phone/address/googleMaps (en segundo plano)
  useEffect(() => {
    if (!formData.clientName) {
      // si no hay cliente seleccionado, limipamos internos
      setInternalClientPhone('');
      setInternalGoogleMapsLink('');
      return;
    }
    const selected = customers.find((c: Customer) => c.name === formData.clientName);
    if (selected) {
      // mainPhone en tu API se llama mainPhone
      setInternalClientPhone(selected.mainPhone || '');
      // actualizar la dirección visible también (para que el usuario la vea/editable)
      setFormData((prev) => ({ ...prev, address: selected.address || prev.address }));

      // Generar link de Google Maps si hay lat/lng válidas
      const lat = selected.latitude ? String(selected.latitude).trim() : '';
      const lng = selected.longitude ? String(selected.longitude).trim() : '';
      if (lat && lng && lat !== '0' && lng !== '0') {
        setInternalGoogleMapsLink(`http://maps.google.com/?q=${lat},${lng}`);
      } else {
        setInternalGoogleMapsLink('');
      }
    } else {
      // si no encontró, limpiar
      setInternalClientPhone('');
      setInternalGoogleMapsLink('');
    }
  }, [formData.clientName, customers]);

  // Materiales helpers
  const addMaterial = () => setMaterials([...materials, { quantity: '', name: '' }]);
  const updateMaterial = (index: number, field: keyof MaterialItem, value: string) => {
    const cloned = [...materials];
    cloned[index][field] = value;
    setMaterials(cloned);
  };
  const removeMaterial = (index: number) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  // Guardar tarea
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Formatear materiales al tipo requerido (Material {id, text})
    const formattedMaterials = materials
      .filter((m) => m.name.trim() !== '')
      .map((m) => ({
        id: uuidv4(),
        text: `${m.quantity || '1'}x ${m.name.trim()}`,
      }));

    // Buscar seleccionados (por si queremos ids)
    const selectedClient = customers.find((c) => c.name === formData.clientName);
    const selectedTech = technicians.find((t) => t.name === formData.technicianName);
    const selectedService = serviceTypes.find((s) => s.name === formData.serviceTypeName);

    const payload = {
      id: taskToEdit?.id || uuidv4(),
      code: taskToEdit?.code || `T-${Date.now()}`,
      title: formData.serviceTypeName || 'Tarea',
      description: formData.description || '',
      status: taskToEdit?.status || TaskStatus.PENDIENTE,
      clientName: selectedClient?.name || formData.clientName || '',
      clientPhone: selectedClient?.mainPhone || internalClientPhone || '',
      address: formData.address || (selectedClient?.address || ''),
      googleMapsLink: internalGoogleMapsLink || '',
      technicianId: selectedTech?.id || '',
      technicianName:
        selectedTech ? `${selectedTech.name} ${selectedTech.lastName || ''}` : formData.technicianName || '',
      serviceTypeId: selectedService?.id || '',
      serviceTypeName: selectedService?.name || formData.serviceTypeName || '',
      scheduledDate: formData.scheduledDate || new Date().toISOString(),
      createdAt: taskToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      materials: formattedMaterials,
    };

    try {
      if (taskToEdit) {
        await updateTask(taskToEdit.id, payload);
      } else {
        await addTask(payload);
      }
      onClose();
    } catch (err) {
      console.error('Error guardando tarea:', err);
      alert('Ocurrió un error guardando la tarea. Revisa la consola.');
    }
  };

  // Formatear la fecha al formato correcto para datetime-local
  const formatScheduledDate = (date: string) => {
    const dateObj = new Date(date);
    return dateObj.toISOString().slice(0, 16); // Eliminar milisegundos y zona horaria
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 relative overflow-y-auto max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          title="Cerrar"
        >
          <X size={22} />
        </button>

        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          {taskToEdit ? 'Editar tarea' : 'Nueva tarea'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cliente (select desde contexto) */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Cliente</label>
            <select
              value={formData.clientName}
              onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              className="w-full border rounded-lg p-2"
              required
            >
              <option value="">Selecciona un cliente</option>
              {customers.map((c: any) => (
                <option key={c._id ?? c.id ?? c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              Al seleccionar, teléfono y dirección se autocompletan automáticamente.
            </p>
          </div>

          {/* Técnico */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Técnico asignado</label>
            <select
              value={formData.technicianName}
              onChange={(e) => setFormData({ ...formData, technicianName: e.target.value })}
              className="w-full border rounded-lg p-2"
              required
            >
              <option value="">Selecciona un técnico</option>
              {technicians.map((t: Technician) => (
                <option key={t.id} value={t.name}>
                  {t.name} {t.lastName}
                </option>
              ))}
            </select>
          </div>

          {/* Tipo de servicio */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Tipo de servicio</label>
            <select
              value={formData.serviceTypeName}
              onChange={(e) => setFormData({ ...formData, serviceTypeName: e.target.value })}
              className="w-full border rounded-lg p-2"
              required
            >
              <option value="">Selecciona tipo de servicio</option>
              {serviceTypes.map((s: ServiceType) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Descripción */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border rounded-lg p-2"
              rows={3}
            />
          </div>

          {/* Dirección (visible y editable) */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Dirección</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full border rounded-lg p-2"
            />
          </div>

          {/* Fecha programada */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Fecha programada</label>
            <input
              type="datetime-local"
              value={formatScheduledDate(formData.scheduledDate)} // Formatear la fecha al formato correcto
              onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
              className="w-full border rounded-lg p-2"
            />
          </div>

          {/* Materiales (UI editable) */}
          <div className="border-t pt-4 mt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">🧰 Materiales y herramientas</h3>

            {materials.length === 0 && (
              <p className="text-sm text-gray-500 mb-2">No hay materiales agregados aún.</p>
            )}

            {materials.map((mat, idx) => (
              <div key={idx} className="flex gap-2 mb-2 items-center">
                <input
                  type="number"
                  placeholder="Cant."
                  value={mat.quantity}
                  onChange={(e) => updateMaterial(idx, 'quantity', e.target.value)}
                  className="w-20 border rounded-lg p-2"
                />
                <input
                  type="text"
                  placeholder="Nombre del material"
                  value={mat.name}
                  onChange={(e) => updateMaterial(idx, 'name', e.target.value)}
                  className="flex-1 border rounded-lg p-2"
                />
                <button type="button" onClick={() => removeMaterial(idx)} className="text-red-500">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addMaterial}
              className="flex items-center text-primary-600 hover:text-primary-800 font-medium mt-2"
            >
              <PlusCircle size={18} className="mr-1" /> Añadir material
            </button>
          </div>

          {/* BOTÓN GUARDAR */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition"
            >
              Guardar tarea
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
