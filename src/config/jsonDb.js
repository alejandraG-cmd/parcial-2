// Persistencia de productos en base de datos JSON

const fs = require('fs/promises');
const path = require('path');
const env = require('./env');

const dbPath = path.resolve(env.jsonDbPath);

// Cola secuencial para evitar condiciones de carrera en lecturas/escrituras concurrentes
let queue = Promise.resolve();

const runSerialized = (task) => {
  const next = queue.then(task, task);
  queue = next.catch(() => {});
  return next;
};

const normalizeStore = (raw) => {
  if (Array.isArray(raw)) {
    const lastId = raw.reduce((max, item) => Math.max(max, Number(item?.id) || 0), 0);
    return { lastId, products: raw };
  }

  if (raw && typeof raw === 'object' && Array.isArray(raw.products)) {
    const maxProductId = raw.products.reduce((max, item) => Math.max(max, Number(item?.id) || 0), 0);
    const lastId = Number.isInteger(raw.lastId) && raw.lastId >= maxProductId ? raw.lastId : maxProductId;
    return { lastId, products: raw.products };
  }

  throw new Error('El archivo JSON de productos tiene un formato inválido');
};

const readStore = async () => {
  try {
    const content = await fs.readFile(dbPath, 'utf8');
    if (!content.trim()) {
      return { lastId: 0, products: [] };
    }
    return normalizeStore(JSON.parse(content));
  } catch (err) {
    if (err.code === 'ENOENT') {
      return { lastId: 0, products: [] };
    }
    throw err;
  }
};

const writeStore = async (store) => {
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, `${JSON.stringify(store, null, 2)}\n`, 'utf8');
};

/**
 * Inicializa la carpeta y el archivo JSON si aún no existen, o valida su estructura.
 */
const init = () =>
  runSerialized(async () => {
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    try {
      await fs.access(dbPath);
      const store = await readStore();
      await writeStore(store);
    } catch (err) {
      if (err.code === 'ENOENT') {
        await writeStore({ lastId: 0, products: [] });
        return;
      }
      throw err;
    }
  });

/**
 * Lee el almacén actual de productos de forma segura.
 */
const read = () => runSerialized(() => readStore());

/**
 * Ejecuta una mutación atómica sobre el almacén JSON y guarda los cambios.
 */
const mutate = (callback) =>
  runSerialized(async () => {
    const store = await readStore();
    const result = await callback(store);
    await writeStore(store);
    return result;
  });

module.exports = { init, read, mutate, dbPath };
