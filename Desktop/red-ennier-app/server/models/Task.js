const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  // DATOS PRINCIPALES
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  status: { type: String, enum: ['PENDIENTE', 'EN PROCESO', 'COMPLETADA', 'NO COMPLETADA'], default: 'PENDIENTE' },
  
  // RELACIONES CON CLIENTE
  clientName: { type: String, required: true },
  clientPhone: { type: String },
  address: { type: String },
  
  // COORDENADAS
  latitude: { type: String }, 
  longitude: { type: String },

  // RELACIONES CON TÉCNICO
  technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician' }, 
  technicianName: { type: String },
  
  // RELACIONES CON SERVICIO
  serviceTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceType' },
  serviceTypeName: { type: String },

  // LOGÍSTICA Y TIEMPO
  scheduledDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },

  // DATOS DE CIERRE DE SERVICIO
  failureDescription: { type: String },
  solutionDescription: { type: String },
  images: [String], // Array de URLs
});

// Evitar el error de sobreescritura de modelo
const Task = mongoose.models.Task || mongoose.model('Task', TaskSchema);

module.exports = Task;
