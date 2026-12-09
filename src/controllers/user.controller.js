// Administración de usuarios

const User = require('../models/user.model');
const Role = require('../models/role.model');
const Status = require('../models/status.model');

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Listados de usuarios, roles y estados
exports.list = async (req, res) => res.json(await User.findAll());
exports.roles = async (req, res) => res.json(await Role.findAll());
exports.statuses = async (req, res) => res.json(await Status.findAll());

// Consultar un usuario por id
exports.getOne = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID de usuario inválido' });

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
  res.json(User.withoutPassword(user));
};

// Cambia nombre, rol o estado de un usuario
exports.update = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID de usuario inválido' });

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  // Si un dato no se envía, se conserva el actual
  const name = body.name ?? user.name;
  const roleId = body.role_id ?? user.role_id;
  const statusId = body.status_id ?? user.status_id;

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'name no puede estar vacío' });
  }
  if (!Number.isInteger(roleId) || !(await Role.findById(roleId))) {
    return res.status(400).json({ message: 'role_id no existe' });
  }
  if (!Number.isInteger(statusId) || !(await Status.findById(statusId))) {
    return res.status(400).json({ message: 'status_id no existe' });
  }

  await User.update(user.id, { name: name.trim(), roleId, statusId });
  res.json(User.withoutPassword(await User.findById(user.id)));
};
