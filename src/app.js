// Configuración de Express: middlewares, rutas y errores

const express = require('express');
const cors = require('cors');

const app = express();
// Permite peticiones desde otros orígenes
app.use(cors());
// Convierte el cuerpo JSON de la petición en req.body
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'API funcionando' }));
// Cada grupo de rutas tiene su propio prefijo
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/products', require('./routes/product.routes'));

// Si ninguna ruta coincide, responde 404
app.use((req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));

// Manejo general de errores
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El JSON enviado no es válido' });
  }
  console.error(err);
  res.status(500).json({ message: 'Error interno del servidor' });
});

module.exports = app;
