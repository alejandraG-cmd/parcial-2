// Operaciones sobre productos

const Product = require('../models/product.model');

const isPlainObject = (value) =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Valida los datos y devuelve un mensaje si hay un error
const validate = ({ name, description, price, stock }) => {
  if (typeof name !== 'string' || !name.trim()) return 'name es obligatorio';
  if (typeof description !== 'string') return 'description debe ser texto';
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    return 'price debe ser un número mayor o igual a 0';
  }
  if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
    return 'stock debe ser un entero mayor o igual a 0';
  }
  return null;
};

const notFound = (res) => res.status(404).json({ message: 'Producto no encontrado' });

// Listar todos, con búsqueda opcional: ?name=tec
exports.list = async (req, res) => {
  const name = typeof req.query.name === 'string' ? req.query.name : '';
  res.json(await Product.findAll(name));
};

// Buscar uno por id
exports.getOne = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID de producto inválido' });

  const product = await Product.findById(id);
  return product ? res.json(product) : notFound(res);
};

// Crear
exports.create = async (req, res) => {
  const body = isPlainObject(req.body) ? req.body : {};
  const data = { description: '', stock: 0, ...body };
  const error = validate(data);
  if (error) return res.status(400).json({ message: error });
  res.status(201).json(await Product.create(data));
};

// Actualizar solo los campos enviados
exports.update = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID de producto inválido' });

  const current = await Product.findById(id);
  if (!current) return notFound(res);

  const body = isPlainObject(req.body) ? req.body : {};
  const { id: _id, created_at: _createdAt, updated_at: _updatedAt, ...allowed } = body;
  const data = { ...current, ...allowed };
  const error = validate(data);
  if (error) return res.status(400).json({ message: error });
  res.json(await Product.update(current.id, data));
};

// Eliminar
exports.remove = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'ID de producto inválido' });

  const removed = await Product.remove(id);
  return removed ? res.json({ message: 'Producto eliminado' }) : notFound(res);
};
