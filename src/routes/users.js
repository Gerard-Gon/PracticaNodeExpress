const express     = require('express');
const db          = require('../config/db');
const verifyToken = require('../middleware/auth');
const router      = express.Router();

// Aplicar el middleware a TODAS las rutas de este archivo
router.use(verifyToken);

// ─── GET /users → Listar todos ──────────────────────────────
router.get('/', (req, res) => {
  const users = db.prepare(
    'SELECT id, name, email, role, createdAt FROM users'
  ).all(); // .all() devuelve un array
  res.json(users);
});

// ─── GET /users/:id → Ver uno ───────────────────────────────
router.get('/:id', (req, res) => {
  const user = db.prepare(
    'SELECT id, name, email, role FROM users WHERE id = ?'
  ).get(req.params.id); // .get() devuelve uno o undefined

  if (!user) return res.status(404).json({ error: 'No encontrado' });
  res.json(user);
});

// ─── POST /users → Crear ────────────────────────────────────
router.post('/', (req, res) => {
  const { name, email, role } = req.body;
  if (!name || !email)
    return res.status(400).json({ error: 'Nombre y email requeridos' });

  const result = db.prepare(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
  ).run(name, email, 'temporal', role || 'user');

  res.status(201).json({ id: result.lastInsertRowid, name, email });
});

// ─── PUT /users/:id → Editar ────────────────────────────────
router.put('/:id', (req, res) => {
  const { name, email } = req.body;
  const { changes } = db.prepare(
    'UPDATE users SET name = ?, email = ? WHERE id = ?'
  ).run(name, email, req.params.id);

  if (changes === 0)
    return res.status(404).json({ error: 'Usuario no encontrado' });

  res.json({ message: 'Actualizado ✓' });
});

// ─── DELETE /users/:id → Eliminar ───────────────────────────
router.delete('/:id', (req, res) => {
  const { changes } = db.prepare(
    'DELETE FROM users WHERE id = ?'
  ).run(req.params.id);

  if (changes === 0)
    return res.status(404).json({ error: 'Usuario no encontrado' });

  res.json({ message: 'Eliminado ✓' });
});

module.exports = router;