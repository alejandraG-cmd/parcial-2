// Rutas de autenticación

const router = require('express').Router();
const auth = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth');

router.post('/register', auth.register);
router.post('/login', auth.login);
// El perfil es una ruta protegida
router.get('/profile', verifyToken, auth.profile);

module.exports = router;
