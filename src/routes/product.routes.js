// Rutas de productos

const router = require('express').Router();
const products = require('../controllers/product.controller');
const { verifyToken, requireRole } = require('../middlewares/auth');

// Todas requieren token
router.use(verifyToken);
router.get('/', products.list);
router.get('/:id', products.getOne);
// Crear, actualizar y eliminar es solo para admin
router.post('/', requireRole('admin'), products.create);
router.put('/:id', requireRole('admin'), products.update);
router.delete('/:id', requireRole('admin'), products.remove);

module.exports = router;
