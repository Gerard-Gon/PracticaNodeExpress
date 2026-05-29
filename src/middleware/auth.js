const jwt = require('jsonwebtoken');

// Recibe (req, res, next)
// "next" = continuar al siguiente paso si todo está bien
function verifyToken(req, res, next) {

  // El token viene en el header así:
  // Authorization: Bearer eyJhbGci...
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ error: 'Token requerido' });

  // Extraer solo el token (quitar "Bearer ")
  const token = authHeader.split(' ')[1];

  try {
    // Verificar y decodificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Guardar los datos del usuario en req.user
    req.user = decoded; // → { userId, role }

    next(); // ✓ Token válido, continuar
  } catch (e) {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

module.exports = verifyToken;