// Registro, login y perfil

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/user.model');
const Role = require('../models/role.model');
const Status = require('../models/status.model');

// Verifica que el valor sea un texto no vacío
const isText = (v) => typeof v === 'string' && v.trim() !== '';

// Registro de un usuario nuevo
exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!isText(name) || !isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'name, email y password son obligatorios' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: 'El email no es válido' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'La contraseña debe tener mínimo 8 caracteres' });
  }

  const normalized = email.trim().toLowerCase();
  // No se permiten correos repetidos
  if (await User.findByEmail(normalized)) {
    return res.status(409).json({ message: 'El email ya está registrado' });
  }

  // El registro público siempre crea un usuario normal y activo
  const role = await Role.findByName('user');
  const status = await Status.findByName('active');
  // La contraseña se guarda como hash, nunca en texto plano
  const id = await User.create({
    name: name.trim(),
    email: normalized,
    password: await bcrypt.hash(password, 10),
    roleId: role.id,
    statusId: status.id,
  });

  res.status(201).json(User.withoutPassword(await User.findById(id)));
};

// Inicio de sesión
exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'email y password son obligatorios' });
  }

  const user = await User.findByEmail(email.trim().toLowerCase());
  // Compara la contraseña enviada con el hash guardado
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }
  // Un usuario inactivo no puede entrar
  if (user.status !== 'active') {
    return res.status(403).json({ message: 'Usuario inactivo' });
  }

  // El token guarda el id y rol del usuario con expiración de 30 segundos
  const token = jwt.sign(
    { sub: String(user.id), role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  res.json({
    token,
    expiresIn: env.jwt.expiresIn,
    expiresInSeconds: env.jwt.expiresInSeconds,
    user: User.withoutPassword(user),
  });
};

// Devuelve el usuario autenticado
exports.profile = (req, res) => res.json(req.user);
