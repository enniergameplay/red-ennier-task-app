// server/routes/serviceTypeRoutes.js
const express = require('express');
const router = express.Router();
const ServiceType = require('../models/ServiceType'); 

// Rutas API para Tipos de Servicio (CRUD)

// GET /api/services: Obtener todos los tipos de servicio
router.get('/', async (req, res) => {
  try {
    const services = await ServiceType.find();
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/services: Crear un nuevo tipo de servicio
router.post('/', async (req, res) => {
  const service = new ServiceType(req.body);
  try {
    const newService = await service.save();
    res.status(201).json(newService);
  } catch (err) {
    res.status(400).json({ message: 'Error al crear el servicio: ' + err.message });
  }
});

// PATCH /api/services/:id: Actualizar un tipo de servicio por ID
router.patch('/:id', async (req, res) => {
  try {
    const service = await ServiceType.findById(req.params.id);
    if (service == null) {
      return res.status(404).json({ message: 'Servicio no encontrado' });
    }
    Object.assign(service, req.body);
    const updatedService = await service.save();
    res.json(updatedService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/services/:id: Eliminar un tipo de servicio por ID
router.delete('/:id', async (req, res) => {
  try {
    const result = await ServiceType.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0) {
        return res.status(404).json({ message: 'Servicio no encontrado' });
    }
    res.json({ message: 'Servicio eliminado con éxito' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;