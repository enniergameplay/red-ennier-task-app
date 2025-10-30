const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const connectDB = require('./db'); 

// --- Importamos TODAS las rutas ---
const authRoutes = require('./routes/authRoutes'); 
const taskRoutes = require('./routes/taskRoutes'); 
const technicianRoutes = require('./routes/technicianRoutes'); 
const customerRoutes = require('./routes/customerRoutes'); 
const serviceTypeRoutes = require('./routes/serviceTypeRoutes'); 

const app = express();
// Usa process.env.PORT en producción (Render) y 5000 localmente
const PORT = process.env.PORT || 5000; 

// --- CONEXIÓN A LA BASE DE DATOS ---
connectDB();

// --- MIDDLEWARE ---

// CONFIGURACIÓN DE CORS (CRÍTICA)
const allowedOrigins = [
  'http://localhost:3000', // Frontend local
  'http://localhost:3001', // Si usas npm start
  'https://red-ennier-task-app.onrender.com' // Tu Backend en Render (por si despliegas el Frontend aquí)
  // Añadir la URL pública de Render para el Frontend si se llega a desplegar
];

app.use(cors({
  origin: (origin, callback) => {
    // Permitir si el origen está en la lista blanca o si no tiene origen (como postman o apps móviles)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('No permitido por CORS'));
    }
  },
  credentials: true // Importante: Permite que se envíen cookies y headers de autenticación
}));

app.use(bodyParser.json()); 

// --- RUTAS DE LA API (ENDPOINT BASE: /api) ---
app.use('/api/auth', authRoutes); 
app.use('/api/tasks', taskRoutes);
app.use('/api/technicians', technicianRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/services', serviceTypeRoutes);

// --- RUTA DE PRUEBA Y ESTADO ---
app.get('/', (req, res) => {
  res.send('Servidor de RED ENNIER TASK APP funcionando y conectado a MongoDB.');
});

// --- INICIAR EL SERVIDOR ---
app.listen(PORT, () => {
  console.log(`Servidor Node.js corriendo en el puerto ${PORT}`);
});
