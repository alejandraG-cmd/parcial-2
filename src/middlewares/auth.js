// Protección de rutas

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/user.model');

// Revisa el token antes de permitir el acceso
exports.verifyToken = async (req, res, next) => {
  // El encabezado llega como: Bearer <token>
  const authHeader = req.headers.authorization || '';
  const [type, token] = authHeader.trim().split(/\s+/);
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token no enviado' });
  }

  let payload;
  try {
    // Comprueba la firma y la expiración (vigencia de 30s)
    payload = jwt.verify(token, env.jwt.secret, { algorithms: ['HS256'] });
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido';
    return res.status(401).json({ message });
  }

  const userId = Number(payload?.sub);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(401).json({ message: 'Token inválido' });
  }

  // Se consulta la base de datos para respetar cambios de rol o estado
  const user = await User.findById(userId);
  if (!user || user.status !== 'active') {
    return res.status(403).json({ message: 'Usuario inactivo o inexistente' });
  }

  // Se guarda el usuario para los siguientes pasos
  req.user = User.withoutPassword(user);
  next();
};

// Permite continuar solo a los roles indicados
exports.requireRole = (...roles) => (req, res, next) =>
  req.user && roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'No tienes permisos para esta acción' });
