// Rutas de usuarios

const router = require('express').Router();
const users = require('../controllers/user.controller');
const { verifyToken, requireRole } = require('../middlewares/auth');

// Todas requieren token y rol admin
router.use(verifyToken, requireRole('admin'));
router.get('/', users.list);
router.get('/roles', users.roles);
router.get('/status', users.statuses);
router.get('/:id', users.getOne);
router.put('/:id', users.update);

module.exports = router;
