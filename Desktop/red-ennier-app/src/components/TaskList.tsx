import React from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import TaskCard from './TaskCard'; 
import { Plus } from 'lucide-react';

const TaskList: React.FC = () => {
  const { tasks } = useTaskContext();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-5 bg-white p-4 rounded-xl shadow-md border border-primary-300">
        <h2 className="text-2xl font-extrabold text-primary-600">Mis Tareas</h2>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <Plus className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-xl text-gray-500">No hay tareas programadas.</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))
        )}
      </div>
    </div>
  );
};

export default TaskList;
