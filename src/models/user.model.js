// Consultas de usuarios en MySQL

const pool = require('../config/mysql');

// Consulta base que une el usuario con su rol y su estado
const SELECT = `
  SELECT u.id, u.name, u.email, u.password, u.role_id, u.status_id,
         r.name AS role, s.name AS status
  FROM users u
  JOIN roles r ON r.id = u.role_id
  JOIN status s ON s.id = u.status_id`;

// Quita la contraseña antes de responder al cliente
const withoutPassword = ({ password, ...user }) => user;

module.exports = {
  withoutPassword,
  async findAll() {
    const [rows] = await pool.query(`${SELECT} ORDER BY u.id`);
    return rows.map(withoutPassword);
  },
  async findById(id) {
    const [rows] = await pool.execute(`${SELECT} WHERE u.id = ?`, [id]);
    return rows[0];
  },
  // Se usa en el registro y en el login
  async findByEmail(email) {
    const [rows] = await pool.execute(`${SELECT} WHERE u.email = ?`, [email]);
    return rows[0];
  },
  // Los signos ? evitan la inyección SQL
  async create({ name, email, password, roleId, statusId }) {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role_id, status_id) VALUES (?, ?, ?, ?, ?)',
      [name, email, password, roleId, statusId]
    );
    return result.insertId;
  },
  async update(id, { name, roleId, statusId }) {
    await pool.execute(
      'UPDATE users SET name = ?, role_id = ?, status_id = ? WHERE id = ?',
      [name, roleId, statusId, id]
    );
  },
};
