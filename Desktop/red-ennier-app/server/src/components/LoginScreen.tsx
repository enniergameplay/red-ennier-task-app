import React, { useState } from 'react';
import axios from 'axios';
import { LogIn, User, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext'; 
import { useNavigate } from 'react-router-dom'; // <-- Importamos useNavigate

// --- CORRECCIÓN CRÍTICA: Apuntar al Backend en la Nube ---
const API_URL = 'https://red-ennier-task-app.onrender.com/api';

const LoginScreen: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate(); // <-- Hook de navegación
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await axios.post(`${API_URL}/auth/login`, { username, password });
      
      login(data);
      
      // --- CORRECCIÓN CLAVE: Redirección forzada después de un login exitoso ---
      navigate('/', { replace: true }); 
      // El 'replace: true' es crucial: reemplaza la entrada actual en el historial de navegación, 
      // evitando que el usuario vuelva a la página de login con el botón de "Atrás".

    } catch (e: any) {
      const errorMessage = e.response?.data?.message || 'Credenciales inválidas o error de red.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-2xl border border-gray-100">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-4">
            {/* Si tienes tu logo, puedes usarlo aquí */}
            <LogIn className="w-10 h-10 text-primary-600" />
          </div>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Iniciar Sesión
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            RED ENNIER TASK APP
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm text-center">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password123"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-bold text-white bg-primary-600 hover:bg-primary-700 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Entrando...' : (
              <>
                <LogIn className="w-5 h-5 mr-2" />
                Entrar
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
