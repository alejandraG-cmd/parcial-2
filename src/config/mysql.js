// Conexión a MySQL

const mysql = require('mysql2/promise');
const env = require('./env');

// Un pool reutiliza conexiones, con un máximo de 10
module.exports = mysql.createPool({ ...env.mysql, connectionLimit: 10 });
