// server/models/Customer.js
const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({ // Corregí la sintaxis 'new new' a 'new'
  name: { type: String, required: true },
  address: { type: String, required: true },
  mainPhone: { type: String, required: true },
  secondaryPhone: { type: String },
  contactPerson: { type: String, required: true },
  latitude: { type: String },
  longitude: { type: String },
});

module.exports = mongoose.model('Customer', CustomerSchema);