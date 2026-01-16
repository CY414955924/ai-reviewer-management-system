// routes/answerHistoryRoute.js
const express = require('express');
const AnswerHistoryController = require('../controllers/answerHistoryController')
const AuthController = require('../controllers/authController');
const router = express.Router()

// 所有路由都需要认证
router.use(AuthController.authenticateToken)

// 答题历史记录
router.post('/create', AnswerHistoryController.create) // 创建答题记录
router.post('/list', AnswerHistoryController.getHistory) // 获取答题历史列表
router.get('/stats', AnswerHistoryController.getStats) // 获取答题统计
router.post('/question', AnswerHistoryController.getQuestionHistory) // 获取特定问题的所有回答

module.exports = router