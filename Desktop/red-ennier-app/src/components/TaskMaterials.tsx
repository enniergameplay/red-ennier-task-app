import React, { useState, useEffect } from 'react';
import { Plus, Trash } from 'lucide-react';

interface TaskMaterialsProps {
  materials: string[];  // Materiales pasados como prop
  onChange: (materials: string[]) => void;  // Función para actualizar los materiales
}

const TaskMaterials: React.FC<TaskMaterialsProps> = ({ materials, onChange }) => {
  const [newMaterial, setNewMaterial] = useState('');

  // Actualizar los materiales cuando se reciben nuevos props (al editar la tarea)
  useEffect(() => {
    setNewMaterial('');
  }, [materials]);

  const addMaterial = () => {
    if (newMaterial.trim() !== '') {
      onChange([...materials, newMaterial.trim()]);  // Añadir nuevo material
      setNewMaterial('');
    }
  };

  const removeMaterial = (index: number) => {
    const updated = materials.filter((_, i) => i !== index);
    onChange(updated);  // Eliminar material
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Materiales y herramientas
      </label>

      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={newMaterial}
          onChange={(e) => setNewMaterial(e.target.value)}
          placeholder="Ej: Cinta aislante, Router, Taladro..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          type="button"
          onClick={addMaterial}
          className="flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <ul className="space-y-2">
        {materials.map((material, index) => (
          <li
            key={index}
            className="flex justify-between items-center bg-white p-2 rounded-lg shadow-sm border"
          >
            <span className="text-gray-700">{material}</span>
            <button
              type="button"
              onClick={() => removeMaterial(index)}
              className="text-red-500 hover:text-red-700 transition-colors"
            >
              <Trash className="w-4 h-4" />
            </button>
          </li>
        ))}
        {materials.length === 0 && (
          <p className="text-sm text-gray-500 italic">
            No se han agregado materiales todavía.
          </p>
        )}
      </ul>
    </div>
  );
};

export default TaskMaterials;
