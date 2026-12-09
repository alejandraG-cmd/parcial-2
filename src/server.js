// Punto de arranque de la API

const app = require('./app');
const env = require('./config/env');
const mysql = require('./config/mysql');
const jsonDb = require('./config/jsonDb');

// Antes de encender el servidor se comprueban MySQL y la base de datos JSON
(async () => {
  try {
    // Consulta mínima para confirmar que MySQL responde
    await mysql.query('SELECT 1');
    // Inicializa el archivo JSON de productos si no existe
    await jsonDb.init();
    app.listen(env.port, () => console.log(`API en http://localhost:${env.port}`));
  } catch (err) {
    console.error('No se pudo iniciar la API:', err.message || err.code);
    // Si algo falla, se detiene el programa
    process.exit(1);
  }
})();
