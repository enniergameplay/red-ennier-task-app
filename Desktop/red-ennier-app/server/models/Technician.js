// server/models/Technician.js
const mongoose = require('mongoose');

const TechnicianSchema = new mongoose.Schema({
  name: { type: String, required: true },
  lastName: { type: String, required: true },
  dni: { type: String, unique: true, required: true },
  phone: { type: String },
  photoUrl: { type: String },
});

module.exports = mongoose.model('Technician', TechnicianSchema);