// server/routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User'); // Necesitamos el modelo de usuario para esta prueba


// --- RUTA TEMPORAL PARA REGISTRAR USUARIO ADMIN (SOLO EJECUTAR UNA VEZ) ---
router.get('/register_admin_custom', async (req, res) => {
    try {
        const usernameAdmin = 'Ennier';
        const passwordAdmin = 'G89qpjksr**';
        const usernameTec = 'Ronald';
        const passwordTec = 'kaawisita';

        // 1. Crear Administrador
        let userExists = await User.findOne({ username: usernameAdmin });
        if (!userExists) {
            await User.create({ 
                username: usernameAdmin, 
                password: passwordAdmin,
                role: 'admin' 
            });
        }
        
        // 2. Crear Técnico
        userExists = await User.findOne({ username: usernameTec });
        if (!userExists) {
            await User.create({ 
                username: usernameTec, 
                password: passwordTec,
                role: 'technician' 
            });
        }

        res.json({ 
            message: 'USUARIOS DE PRUEBA CREADOS CON ÉXITO Y CON CONTRASEÑA ENCRIPTADA.', 
            admin_user: usernameAdmin,
            tecnico_user: usernameTec
        });
    } catch (err) {
        res.status(500).json({ message: 'Error al crear usuarios: ' + err.message });
    }
});
// --- FIN RUTA TEMPORAL ---


// GET /api/tasks: Obtener todas las tareas (Ruta original)
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ scheduledDate: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Fallo al obtener tareas de la DB. Verifique la conexión o el modelo. Error: ' + err.message });
  }
});

// ... [El resto de las rutas POST, PATCH, DELETE se mantienen igual]
router.post('/', async (req, res) => {
    // Código POST
    const lastTask = await Task.findOne().sort({ createdAt: -1 });
    const nextTaskId = lastTask ? parseInt(lastTask.code.split('-')[1]) + 1 : 1;
    const newCode = `TSK-${String(nextTaskId).padStart(3, '0')}`;

    const task = new Task({
      ...req.body,
      code: newCode,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  
    try {
      const newTask = await task.save();
      res.status(201).json(newTask);
    } catch (err) {
      res.status(400).json({ message: 'Error al crear la tarea: ' + err.message });
    }
});

router.patch('/:id', async (req, res) => {
    // Código PATCH
    try {
        const task = await Task.findById(req.params.id);
        if (task == null) {
          return res.status(404).json({ message: 'Tarea no encontrada' });
        }
    
        Object.assign(task, req.body);
        task.updatedAt = new Date();
    
        const updatedTask = await task.save();
        res.json(updatedTask);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
});

router.delete('/:id', async (req, res) => {
    // Código DELETE
    try {
        const result = await Task.deleteOne({ _id: req.params.id });
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Tarea no encontrada' });
        }
        res.json({ message: 'Tarea eliminada con éxito' });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
});

module.exports = router;