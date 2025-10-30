// server/routes/technicianRoutes.js
const express = require('express');
const router = express.Router();
const Technician = require('../models/Technician'); 
const Task = require('../models/Task'); // Necesario para la eliminación en cascada

// Rutas API para Técnicos (CRUD)

// GET /api/technicians: Obtener todos los técnicos
router.get('/', async (req, res) => {
  try {
    const technicians = await Technician.find();
    res.json(technicians);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/technicians: Crear un nuevo técnico
router.post('/', async (req, res) => {
  const technician = new Technician(req.body);
  try {
    const newTechnician = await technician.save();
    res.status(201).json(newTechnician);
  } catch (err) {
    res.status(400).json({ message: 'Error al crear el técnico: ' + err.message });
  }
});

// PATCH /api/technicians/:id: Actualizar un técnico por ID
router.patch('/:id', async (req, res) => {
  try {
    const technician = await Technician.findById(req.params.id);
    if (technician == null) {
      return res.status(404).json({ message: 'Técnico no encontrado' });
    }
    Object.assign(technician, req.body);
    const updatedTechnician = await technician.save();
    res.json(updatedTechnician);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/technicians/:id: Eliminar un técnico por ID y sus tareas asociadas
router.delete('/:id', async (req, res) => {
  try {
    const technician = await Technician.findById(req.params.id);
    if (technician == null) {
      return res.status(404).json({ message: 'Técnico no encontrado' });
    }

    // 1. ELIMINACIÓN EN CASCADA: Eliminar todas las tareas asociadas a este técnico
    // Usamos el ID del técnico que es un campo de referencia en el modelo de Tarea
    await Task.deleteMany({ technicianId: req.params.id });

    // 2. Eliminar el técnico
    await Technician.deleteOne({ _id: req.params.id });
    
    res.json({ message: `Técnico y tareas asociadas eliminados con éxito.` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;