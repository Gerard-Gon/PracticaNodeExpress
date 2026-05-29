const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../config/db');
const router  = express.Router();

// ─── REGISTRO ───────────────────────────────────────────────
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;

  // Verificar campos obligatorios
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Faltan datos' });

  // Encriptar la contraseña (10 = nivel de seguridad)
  const hash = bcrypt.hashSync(password, 10);

  try {
    db.prepare(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)'
    ).run(name, email, hash);

    res.status(201).json({ message: 'Usuario creado ✓' });
  } catch (e) {
    res.status(409).json({ error: 'El email ya está registrado' });
  }
});

// ─── LOGIN ──────────────────────────────────────────────────
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  // Buscar usuario en la BD
  const user = db.prepare(
    'SELECT * FROM users WHERE email = ?'
  ).get(email);

  if (!user)
    return res.status(401).json({ error: 'Credenciales inválidas' });

  // Comparar contraseña con el hash guardado
  const valid = bcrypt.compareSync(password, user.password);
  if (!valid)
    return res.status(401).json({ error: 'Credenciales inválidas' });

  // Generar el token JWT
  const token = jwt.sign(
    { userId: user.id, role: user.role }, // Datos a incluir
    process.env.JWT_SECRET,               // Clave secreta
    { expiresIn: '24h' }                  // Duración del token
  );

  res.json({ token, message: 'Login exitoso ✓' });
});

module.exports = router;