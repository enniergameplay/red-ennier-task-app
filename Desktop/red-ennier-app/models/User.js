// server/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); 

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'technician'], default: 'technician' },
    createdAt: { type: Date, default: Date.now },
});

// --- ENCRIPTACIÓN: Antes de guardar, hashear la contraseña (Esto ya es correcto) ---
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// --- FUNCIÓN DE COMPARACIÓN CORREGIDA ---
UserSchema.methods.matchPassword = async function(enteredPassword) {
    // 1. Si la contraseña en la DB es texto simple (lo que hicimos manualmente antes), la comparamos directamente.
    if (!this.password.startsWith('$2a$') && this.password === enteredPassword) {
        return true;
    }
    
    // 2. Intentamos la comparación con hash (para contraseñas seguras).
    try {
        return await bcrypt.compare(enteredPassword, this.password);
    } catch (error) {
        // Esto maneja cualquier error de formato de hash (si el hash de la DB es viejo o nulo)
        return false;
    }
};

module.exports = mongoose.model('User', UserSchema);