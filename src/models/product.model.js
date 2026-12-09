// Consultas y operaciones CRUD de productos sobre la base de datos JSON

const jsonDb = require('../config/jsonDb');

const findAll = async (name = '') => {
  const { products } = await jsonDb.read();
  const term = name.trim().toLowerCase();
  const filtered = term
    ? products.filter((product) => String(product.name || '').toLowerCase().includes(term))
    : products;

  return [...filtered].sort((a, b) => a.id - b.id);
};

const findById = async (id) => {
  const { products } = await jsonDb.read();
  return products.find((product) => product.id === id) || null;
};

const create = ({ name, description, price, stock }) =>
  jsonDb.mutate((store) => {
    const now = new Date().toISOString();
    store.lastId += 1;
    const product = {
      id: store.lastId,
      name: name.trim(),
      description: description.trim(),
      price,
      stock,
      created_at: now,
      updated_at: now,
    };
    store.products.push(product);
    return product;
  });

const update = (id, { name, description, price, stock }) =>
  jsonDb.mutate((store) => {
    const index = store.products.findIndex((product) => product.id === id);
    if (index === -1) return null;

    const current = store.products[index];
    const updated = {
      ...current,
      name: name.trim(),
      description: description.trim(),
      price,
      stock,
      updated_at: new Date().toISOString(),
    };
    store.products[index] = updated;
    return updated;
  });

const remove = (id) =>
  jsonDb.mutate((store) => {
    const index = store.products.findIndex((product) => product.id === id);
    if (index === -1) return false;

    store.products.splice(index, 1);
    return true;
  });

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
