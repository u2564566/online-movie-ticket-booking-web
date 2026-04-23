const router = require('express').Router();
const { register, login, me, updateWallet } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, me);
router.put('/wallet', protect, updateWallet);

module.exports = router;
