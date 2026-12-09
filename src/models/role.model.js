// Consultas de la tabla roles en MySQL

const pool = require('../config/mysql');

module.exports = {
  async findAll() {
    const [rows] = await pool.query('SELECT id, name FROM roles ORDER BY id');
    return rows;
  },
  async findById(id) {
    const [rows] = await pool.execute('SELECT id, name FROM roles WHERE id = ?', [id]);
    return rows[0];
  },
  async findByName(name) {
    const [rows] = await pool.execute('SELECT id, name FROM roles WHERE name = ?', [name]);
    return rows[0];
  },
};
