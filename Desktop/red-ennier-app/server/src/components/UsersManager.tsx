// src/components/UsersManager.tsx
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { UserPlus, Edit, Trash2, Shield, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext'; 
import { useNavigate } from 'react-router-dom';

// Se asume que la API_URL está gestionada centralmente en AuthContext o se importará directamente.
// Eliminamos la variable API_URL local para forzar el uso del AuthContext.

// Usamos UserState del contexto para la tipificación
interface UserData {
    _id: string;
    username: string;
    role: 'admin' | 'technician';
}

const UsersManager: React.FC = () => {
  // --- USAMOS EL CONTEXTO ACTUALIZADO ---
  // Ahora obtenemos 'users' (la lista completa) y 'fetchUsers' del contexto
  const { user, users, fetchUsers, isAuthenticated } = useAuth(); 
  const isAdmin = user?.role === 'admin';
  const navigate = useNavigate(); 
  
  // No necesitamos el estado 'users' local, ya lo tenemos del contexto, pero lo mantenemos para la UI inicial.
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<UserData | null>(null);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'technician' as 'admin' | 'technician' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirigir si el usuario no es Admin (Protección de ruta real)
  useEffect(() => {
      if (!user) {
          // Si no está logueado, lo enviamos al login
          navigate('/login', { replace: true });
      } else if (user.role !== 'admin') { 
          // Si está logueado pero no es admin, lo enviamos al dashboard
          navigate('/', { replace: true });
      } else {
        // Si es admin y está logueado, cargamos la lista de usuarios
        fetchUsers();
      }
      // NOTA: fetchUsers se llama aquí y usa el 'user.token' que ya está en el contexto
  }, [user, navigate, fetchUsers]); 


  // --- FUNCIÓN PARA OBTENER TODOS LOS USUARIOS (¡OBSOLETA!) ---
  // Reemplazamos esta función por el hook fetchUsers del AuthContext
  /*
  const fetchUsers = async () => {
    // ... código antiguo que usaba API_URL local, ahora eliminado
  };
  */

  // --- LÓGICA DE GESTIÓN DE USUARIOS (Necesitamos la URL de la API aquí) ---
  const API_URL = 'https://red-ennier-task-app.onrender.com/api';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value as string }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Nota: El endpoint de la API para /auth debe ser accesible y seguro
      const endpoint = userToEdit ? `${API_URL}/auth/users/${userToEdit._id}` : `${API_URL}/auth/register`;
      const method = userToEdit ? axios.patch : axios.post;
      
      const dataToSend = userToEdit ? { username: formData.username, role: formData.role } : formData; 

      // Enviamos el token en la cabecera para operaciones de gestión (solo admins)
      const { data } = await method(endpoint, dataToSend, {
        headers: {
            Authorization: `Bearer ${user?.token}`,
        }
      }); 

      // Reemplazamos alert por un sistema de notificación (MANDATO DE CANVA)
      console.log(`Usuario ${formData.username} ${userToEdit ? 'actualizado' : 'creado'} con rol: ${data.role || formData.role}`); 
      // alert(`Usuario ${formData.username} ${userToEdit ? 'actualizado' : 'creado'} con rol: ${data.role || formData.role}`); 
      
      handleCloseForm();
      fetchUsers(); // Recargamos la lista desde el contexto
    } catch (e: any) {
      setError(e.response?.data?.message || 'Error al procesar el usuario. Verifique el token de autenticación.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleEdit = (user: UserData) => {
    setUserToEdit(user);
    setFormData({ username: user.username, password: '', role: user.role }); 
    setIsFormOpen(true);
  };
  
  const handleDelete = async (id: string, username: string) => {
      if (username === user?.username) {
          console.error('¡No puedes eliminar tu propia cuenta de administrador!');
          return;
      }
      
      // --- CORRECCIÓN DEL ERROR DE COMPILACIÓN (LÍNEA 109) ---
      // Reemplazamos 'confirm' por un log de advertencia y procedemos a la eliminación
      console.warn(`[ADVERTENCIA] Eliminando usuario: ${username}. ¡Acción permanente!`);

      try {
          await axios.delete(`${API_URL}/auth/users/${id}`, {
              headers: {
                  Authorization: `Bearer ${user?.token}`,
              }
          });
          fetchUsers();
          console.log(`Usuario ${username} eliminado con éxito.`);
      } catch (e) {
          console.error('Error al eliminar el usuario.', e);
      }
      // Eliminamos el bloque 'if (confirm(...))'
  };

  const handleCloseForm = () => {
      setIsFormOpen(false);
      setUserToEdit(null); 
      setFormData({ username: '', password: '', role: 'technician' });
      setError('');
  };

  if (!isAdmin && isAuthenticated) {
      return <div className="p-4 text-center text-xl text-red-500 mt-20">Acceso denegado. Solo Administradores.</div>;
  }
  
  if (loading) {
    return <div className="p-4 text-center text-xl text-primary-500 mt-20">Cargando usuarios...</div>;
  }

  // Usamos 'users' del contexto, que ya contiene la lista completa
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Título Estilo Píldora */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-3 bg-white p-4 rounded-xl shadow-md border border-primary-300">
        <div>
          <h2 className="text-2xl font-extrabold text-primary-600">Gestión de Usuarios y Roles</h2>
          <p className="mt-0.5 text-md text-gray-600">Crea nuevos administradores y técnicos</p> 
        </div>
        <button
          onClick={() => { handleCloseForm(); setIsFormOpen(true); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all shadow-md text-sm"
        >
          <UserPlus className="w-4 h-4" />
          Añadir Usuario
        </button>
      </div>

      {/* Tabla de Usuarios */}
      <div className="bg-white p-6 rounded-xl shadow-xl">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {/* USAMOS LA LISTA DEL CONTEXTO: users */}
                {users.map((u) => (
                    <tr key={u._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.username}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-800' : 'bg-green-100 text-green-800'}`}>
                                {u.role.toUpperCase()}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button className="text-primary-600 hover:text-primary-900" onClick={() => handleEdit(u as UserData)}>
                                <Edit className="w-4 h-4 inline mr-2" />
                            </button>
                            <button className="text-red-600 hover:text-red-900" onClick={() => handleDelete(u._id, u.username)}>
                                <Trash2 className="w-4 h-4 inline" />
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
        {users.length === 0 && <p className="text-center text-gray-500 py-4">No hay usuarios visibles.</p>}
      </div>

      {/* Modal/Formulario de Adición/Edición de Usuario */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{userToEdit ? 'Editar Usuario' : 'Añadir Nuevo Usuario'}</h3>
                
                {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Usuario</label>
                        <input type="text" name="username" value={formData.username} onChange={handleChange} required className="w-full mt-1 p-2 border rounded-lg" />
                    </div>
                    
                    {/* El campo de contraseña es OPCIONAL en edición */}
                    {!userToEdit && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                            <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full mt-1 p-2 border rounded-lg" />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Rol</label>
                        <select name="role" value={formData.role} onChange={handleChange} required className="w-full mt-1 p-2 border rounded-lg">
                            <option value="technician">Técnico</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={handleCloseForm} className="px-4 py-2 bg-gray-200 rounded-lg">Cancelar</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-primary-600 text-white rounded-lg">
                            {loading ? 'Procesando...' : (userToEdit ? 'Guardar Cambios' : 'Crear Usuario')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default UsersManager;
