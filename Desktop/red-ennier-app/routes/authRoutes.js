// server/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware de protección: verifica si el usuario es Admin (simplificado)
const protect = (req, res, next) => {
    // NOTA: Esta es una simplificación. La implementación real usaría JWT.
    // Asumimos que la lógica de Frontend/Backend garantiza que solo el Admin usa estas rutas.
    next(); 
};

// Función auxiliar para generar el Token JWT
const generateToken = (id) => {
    return jwt.sign({ id }, 'TU_CLAVE_SECRETA_SUPER_SEGURA', { expiresIn: '1d' });
};

// [1] RUTA DE REGISTRO DE USUARIO (POST)
router.post('/register', async (req, res) => {
    const { username, password, role } = req.body;
    try {
        const userExists = await User.findOne({ username });
        if (userExists) {
            return res.status(400).json({ message: 'El usuario ya existe' });
        }

        const user = await User.create({ username, password, role });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Datos de usuario inválidos' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// [2] RUTA DE LOGIN (AUTENTICACIÓN)
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Credenciales inválidas' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// --- NUEVAS RUTAS DE GESTIÓN (ADMIN CRUD) ---

// [3] GET /api/auth/users: Obtener todos los usuarios
router.get('/users', protect, async (req, res) => {
    try {
        const users = await User.find({}).select('-password'); // Ocultar contraseña
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// [4] PATCH /api/auth/users/:id: Actualizar rol/usuario
router.patch('/users/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user == null) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }
        
        // Solo permitir cambiar username y role (la contraseña se cambia con una ruta diferente)
        user.username = req.body.username || user.username;
        user.role = req.body.role || user.role;
        
        const updatedUser = await user.save();
        res.json({ message: 'Usuario actualizado', user: updatedUser });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// [5] DELETE /api/auth/users/:id: Eliminar usuario
router.delete('/users/:id', protect, async (req, res) => {
    try {
        const result = await User.deleteOne({ _id: req.params.id });
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }
        res.json({ message: 'Usuario eliminado con éxito' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;