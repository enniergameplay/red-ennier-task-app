// server/db.js
const mongoose = require('mongoose');

// URL DE CONEXIÓN ESTÁNDAR PARA MONGODB LOCAL
// Si usas Atlas (en la nube), DEBES cambiar esta URL por la tuya.
const MONGO_URI = 'mongodb+srv://enniergameplay_db_user:pQJjwLOYHQ8KBbEO@cluster0.e2i599p.mongodb.net/?appName=Cluster0'; 

const connectDB = async () => {
  try {
    // Intentar conectar a MongoDB.
    await mongoose.connect(MONGO_URI); 
    console.log('--- MongoDB: Conexión exitosa. ---');
  } catch (err) {
    console.error('--- MongoDB: Error de conexión: ---');
    console.error(err.message);
    // Salir del proceso con fallo si no se conecta
    process.exit(1); 
  }
};

module.exports = connectDB;