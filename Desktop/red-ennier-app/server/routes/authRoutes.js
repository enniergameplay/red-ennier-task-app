// server/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Asegúrate que el path es correcto

const JWT_SECRET = process.env.JWT_SECRET || 'TU_CLAVE_SECRETA_SUPER_SEGURA';
const TOKEN_EXPIRES = '12h'; // igual que en tu frontend/backend

// Generar token
const generateToken = (user) => {
  return jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });
};

// ====== REGISTER (mantener tu lógica actual) ======
router.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const exists = await User.findOne({ username });
    if (exists) return res.status(400).json({ message: 'El usuario ya existe' });

    const user = await User.create({ username, password, role });
    const token = generateToken(user);
    // no forzamos activeSession en register; se hace en login
    res.status(201).json({
      _id: user._id,
      username: user.username,
      role: user.role,
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error en registro' });
  }
});

// ====== LOGIN con control de sesión única ======
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Usuario no encontrado' });

    // usa el método del modelo (matchPassword) que ya tienes
    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Contraseña incorrecta' });

    // Si existe un token activo en DB, verifícalo
    if (user.activeSessionToken) {
      try {
        // si el token aún es válido -> bloquear login (a menos que sea exactamente el mismo token)
        const payload = jwt.verify(user.activeSessionToken, JWT_SECRET);
        // Si llega aquí, token activo todavía válido -> bloqueamos nuevo login
        return res.status(403).json({
          message: 'Ya existe una sesión activa para este usuario. Cierre sesión en el otro dispositivo o espere a que expire la sesión.',
        });
      } catch (err) {
        // Si falla la verificación (expiró o inválido) -> limpiar y permitir nuevo login
        user.activeSessionToken = null;
        await user.save();
      }
    }

    // Generar nuevo token y guardarlo
    const token = generateToken(user);
    user.activeSessionToken = token;
    await user.save();

    res.json({
      _id: user._id,
      username: user.username,
      role: user.role,
      token,
    });
  } catch (err) {
    console.error('Error en /login:', err);
    res.status(500).json({ message: 'Error en servidor' });
  }
});

// ====== LOGOUT: limpiar token activo ======
router.post('/logout', async (req, res) => {
  try {
    // Esperamos recibir el token o username (mejor token)
    const { token, username } = req.body;

    if (!token && !username) {
      return res.status(400).json({ message: 'Token o username requerido' });
    }

    let user = null;
    if (token) {
      user = await User.findOne({ activeSessionToken: token });
    } else if (username) {
      user = await User.findOne({ username });
    }

    if (!user) {
      return res.status(404).json({ message: 'Sesión no encontrada' });
    }

    user.activeSessionToken = null;
    await user.save();

    return res.json({ message: 'Sesión cerrada correctamente' });
  } catch (err) {
    console.error('Error en /logout:', err);
    res.status(500).json({ message: 'Error en servidor' });
  }
});

// ====== OPCIONAL: ruta para validar token y limpiar si expiró ======
router.post('/validate-token', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ valid: false });

    try {
      const payload = jwt.verify(token, JWT_SECRET);
      // Si aquí está OK -> token válido
      return res.json({ valid: true, payload });
    } catch (err) {
      // Token inválido/expirado: si está guardado en DB, limpiarlo
      const user = await User.findOne({ activeSessionToken: token });
      if (user) {
        user.activeSessionToken = null;
        await user.save();
      }
      return res.status(401).json({ valid: false });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ valid: false });
  }
});

module.exports = router;
