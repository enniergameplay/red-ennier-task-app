const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Clave secreta del token
const JWT_SECRET = process.env.JWT_SECRET || 'clave_super_secreta';

// --- LOGIN ---
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: 'Usuario no encontrado.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Contraseña incorrecta.' });
    }

    // Verificar si ya tiene sesión activa
    if (user.activeSessionToken) {
      try {
        jwt.verify(user.activeSessionToken, JWT_SECRET);
        return res.status(403).json({
          message: 'Este usuario ya tiene una sesión activa en otro dispositivo.'
        });
      } catch {
        // Si el token expiró, permitimos un nuevo inicio de sesión
      }
    }

    // Crear un nuevo token
    const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, JWT_SECRET, {
      expiresIn: '8h',
    });

    // Guardar token activo en el usuario
    await user.setActiveSession(token);

    res.json({
      message: 'Inicio de sesión exitoso',
      token,
      user: { id: user._id, username: user.username, role: user.role },
    });

  } catch (error) {
    console.error('Error en /login:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// --- LOGOUT ---
router.post('/logout', async (req, res) => {
  const { username } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: 'Usuario no encontrado.' });

    await user.clearActiveSession();
    res.json({ message: 'Sesión cerrada correctamente.' });
  } catch (error) {
    console.error('Error en /logout:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// --- VALIDAR TOKEN ---
router.post('/validate', async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: 'Token no proporcionado.' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado.' });

    // Asegurar que el token coincida con el activo
    if (user.activeSessionToken !== token) {
      return res.status(403).json({ message: 'Sesión inválida o expirada.' });
    }

    res.json({ message: 'Token válido', user: decoded });
  } catch (error) {
    res.status(403).json({ message: 'Token inválido o expirado.' });
  }
});

module.exports = router;
