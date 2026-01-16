// routes/openaiRoute.js
const express = require('express');
const OpenAIController = require('../controllers/openaiController');
const router = express.Router();

/**
 * @route POST /api/openai/evaluate
 * @desc 评估单个问答
 * @access Public
 */
router.post('/evaluate', OpenAIController.evaluate);

/**
 * @route POST /api/openai/evaluate/batch
 * @desc 批量评估问答
 * @access Public
 */
router.post('/evaluate/batch', OpenAIController.evaluateBatch);

/**
 * @route POST /api/openai/reference
 * @desc 生成参考答案
 * @access Public
 */
router.post('/reference', OpenAIController.generateReference);

/**
 * @route GET /api/openai/health
 * @desc 健康检查
 * @access Public
 */
router.get('/health', OpenAIController.healthCheck);

module.exports = router;