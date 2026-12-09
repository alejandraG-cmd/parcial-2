// Prepara las bases de datos (npm run db:init)

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const jsonDb = require('../src/config/jsonDb');

(async () => {
  const { database, ...server } = env.mysql;
  const conn = await mysql.createConnection({ ...server, multipleStatements: true });
  const db = mysql.escapeId(database);
  // Crea la base de datos y las tablas
  await conn.query(`CREATE DATABASE IF NOT EXISTS ${db}; USE ${db};`);
  await conn.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

  // Crea el administrador de prueba
  const email = (process.env.ADMIN_EMAIL || 'admin@demo.com').toLowerCase();
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123*', 10);
  await conn.execute(
    'INSERT IGNORE INTO users (name, email, password, role_id, status_id) VALUES (?, ?, ?, 1, 1)',
    ['Administrador', email, hash]
  );
  await conn.end();

  await jsonDb.init();
  console.log(`Bases de datos listas (MySQL + JSON). Admin: ${email}`);
  process.exit(0);
})().catch((err) => {
  console.error('Error al crear las bases de datos:', err.message || err.code);
  process.exit(1);
});
