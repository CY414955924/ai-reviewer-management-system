// controllers/answerHistoryController.js
const AnswerHistoryModel = require('../models/answerHistoryModel.js')

 class AnswerHistoryController {
  // 创建答题记录
  static async create(req, res) {
    try {
      const {
        questionId:question_id,
        questionName:question_name,
        answer,
        totalScore:total_score,
        overallEvaluation:overall_evaluation,
        strengths,
        weaknesses,
        suggestions,
        referenceAnswer:reference_answer
      } = req.body
        
      
      if (!question_id || !question_name || !answer || 
          total_score === undefined || !overall_evaluation) {
        return res.status(400).json({
          code: 400,
          message: '缺少必要字段'
        })
      }
      
      const historyId = await AnswerHistoryModel.create({
        user_id: req.user.uid,
        question_id,
        question_name,
        answer,
        total_score,
        overall_evaluation,
        strengths,
        weaknesses,
        suggestions,
        reference_answer
      })
      
      res.status(200).json({
        code: 200,
        data: { id: historyId },
        message: '答题记录保存成功'
      })
    } catch (error) {
      console.error('保存答题记录失败:', error)
      res.status(500).json({
        code: 500,
        message: '保存答题记录失败',
        error: error.message
      })
    }
  }
  
  // 获取用户答题历史
  static async getHistory(req, res) {
      try {
          console.log('getHistory')
          console.log(res)
        console.log(req.body)
      const { page = 1, pageSize = 20, questionId } = req.body
      
      const histories = await AnswerHistoryModel.findByUserId(
        req.user.uid, 
        { page: parseInt(page), limit: parseInt(pageSize), questionId }
      )
      
      res.json({
        code: 200,
        data: histories,
        message: '获取答题历史成功'
      })
    } catch (error) {
      console.error('获取答题历史失败:', error)
      res.status(500).json({
        code: 500,
        message: '获取答题历史失败',
        error: error.message
      })
    }
  }
  
  // 获取用户对特定问题的所有回答
  static async getQuestionHistory(req, res) {
    try {
      const { questionId } = req.body
      
      if (!questionId) {
        return res.status(400).json({
          code: 400,
          message: '缺少问题ID'
        })
      }
      
      const histories = await AnswerHistoryModel.findByUserAndQuestion(
        req.user.uid,
        questionId
      )
      
      res.json({
        code: 200,
        data: histories,
        message: '获取问题回答历史成功'
      })
    } catch (error) {
      console.error('获取问题回答历史失败:', error)
      res.status(500).json({
        code: 500,
        message: '获取问题回答历史失败',
        error: error.message
      })
    }
  }
  
  // 获取用户答题统计
  static async getStats(req, res) {
    try {
      const stats = await AnswerHistoryModel.getUserStats(req.user.uid)
      
      res.json({
        code: 200,
        data: stats,
        message: '获取统计信息成功'
      })
    } catch (error) {
      console.error('获取统计信息失败:', error)
      res.status(500).json({
        code: 500,
        message: '获取统计信息失败',
        error: error.message
      })
    }
  }
 }

 module.exports = AnswerHistoryController