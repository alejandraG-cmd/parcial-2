// Lee y valida las variables del archivo .env

require('dotenv').config({ quiet: true });

// Sin clave secreta no se pueden firmar los tokens
if (!process.env.JWT_SECRET) {
  throw new Error('Falta JWT_SECRET. Copia .env.example como .env');
}

// Vigencia del token JWT en segundos (30 segundos)
const seconds = Number(process.env.JWT_EXPIRES_SECONDS || 30);
if (!Number.isInteger(seconds) || seconds < 1 || seconds > 30) {
  throw new Error('JWT_EXPIRES_SECONDS debe ser un entero entre 1 y 30');
}

// Configuración que usa el resto del proyecto
module.exports = {
  port: Number(process.env.PORT || 3000),
  mysql: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'api_node',
  },
  jsonDbPath: process.env.JSON_DB_PATH || './database/products.json',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: `${seconds}s`,
    expiresInSeconds: seconds,
  },
};
