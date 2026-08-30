const router = require('express').Router();
const c = require('../controller/authController.js');
const { protect } = require('../middleware/auth.js');

router.post('/super-admin/login', c.superAdminLogin);
router.post('/admin/signup', c.adminSignup);
router.post('/admin/login', c.adminLogin);
router.post('/user/signup', c.userSignup);
router.post('/user/login', c.userLogin);
router.get('/me', protect, c.me);

module.exports = router;