// server/models/ServiceType.js
const mongoose = require('mongoose');

const ServiceTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  color: { type: String, required: true }, // Almacenará el código HEX, ej: #FFC200
});

module.exports = mongoose.model('ServiceType', ServiceTypeSchema);