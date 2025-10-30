// server/routes/customerRoutes.js
const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Task = require('../models/Task'); // Necesario para la eliminación en cascada

// Rutas API para Clientes (CRUD)

// GET /api/customers: Obtener todos los clientes
router.get('/', async (req, res) => {
  try {
    const customers = await Customer.find();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/customers: Crear un nuevo cliente
router.post('/', async (req, res) => {
  const customer = new Customer(req.body);
  try {
    const newCustomer = await customer.save();
    res.status(201).json(newCustomer);
  } catch (err) {
    res.status(400).json({ message: 'Error al crear el cliente: ' + err.message });
  }
});

// PATCH /api/customers/:id: Actualizar un cliente por ID
router.patch('/:id', async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (customer == null) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }
    Object.assign(customer, req.body);
    const updatedCustomer = await customer.save();
    res.json(updatedCustomer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/customers/:id: Eliminar un cliente por ID y sus tareas asociadas
router.delete('/:id', async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (customer == null) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }
    
    // 1. ELIMINACIÓN EN CASCADA: Eliminar todas las tareas asociadas a este cliente
    await Task.deleteMany({ clientName: customer.name });

    // 2. Eliminar el cliente
    await Customer.deleteOne({ _id: req.params.id });
    
    res.json({ message: `Cliente y ${customer.name}'s tareas asociadas eliminadas con éxito.` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;