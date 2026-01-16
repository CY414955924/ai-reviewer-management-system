// routes/authRoutes.js
const express = require('express');
const AuthController = require('../controllers/authController');
const router = express.Router();

// 公开路由
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refreshToken);
router.get('/check/username', AuthController.checkUsername);
router.get('/check/phone', AuthController.checkPhone);

// 需要认证的路由
router.get('/me', AuthController.authenticateToken, AuthController.getCurrentUser);
router.put('/password/change', AuthController.authenticateToken, AuthController.changePassword);
router.post('/logout', AuthController.authenticateToken, AuthController.logout);

module.exports = router;