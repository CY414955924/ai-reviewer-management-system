// controllers/openaiController.js
const { consola } = require('consola');
const openaiService = require('../service/openai.service');
// const QuestionModel = require('../models/questionModel');

class OpenAIController {
  /**
   * 评估问答
   */
  static async evaluate(req, res) {
    try {
      const { question, answer, options = {} } = req.body;
      
      if (!question || !answer) {
        return res.status(400).json({
          code: 400,
          message: '问题和回答不能为空',
        });
      }
      
      consola.info(`收到评估请求: ${question.substring(0, 30)}...`);
      
      // 调用AI服务评估
      const evaluationResult = await openaiService.evaluateQA(question, answer, options);
      
        console.log('evaluationResult',evaluationResult)
        
      // 可选：保存到数据库
    //   if (options.saveToDB !== false) {
    //     try {
    //       await QuestionModel.create({
    //         question,
    //         user_answer: answer,
    //         evaluation_result: JSON.stringify(evaluationResult),
    //         score: evaluationResult.score,
    //         evaluated_at: new Date()
    //       });
    //     } catch (dbError) {
    //       consola.warn('保存到数据库失败:', dbError);
    //     }
    //   }
      
      res.json({
        code: 200,
        data: evaluationResult,
        message: '评估成功',
      });
    } catch (error) {
      consola.error('评估失败:', error);
      res.status(500).json({
        code: 500,
        error: error.message,
        message: '评估失败，请稍后重试',
      });
    }
  }
  
  /**
   * 生成参考答案
   */
  static async generateReference(req, res) {
    try {
      const { question, options = {} } = req.body;
      
      if (!question) {
        return res.status(400).json({
          code: 400,
          message: '问题不能为空',
        });
      }
      
      consola.info(`生成参考答案: ${question.substring(0, 30)}...`);
      
      const referenceAnswer = await openaiService.generateReferenceAnswer(question, options);
      
      res.json({
        code: 200,
        data: referenceAnswer,
        message: '参考答案生成成功',
      });
    } catch (error) {
      consola.error('生成参考答案失败:', error);
      res.status(500).json({
        code: 500,
        error: error.message,
        message: '生成参考答案失败',
      });
    }
  }
  
  /**
   * 批量评估
   */
  static async evaluateBatch(req, res) {
    try {
      const { items, options = {} } = req.body;
      
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          code: 400,
          message: '请提供有效的问答列表',
        });
      }
      
      // 限制批量数量
      const maxBatchSize = options.maxBatchSize || 5;
      const itemsToProcess = items.slice(0, maxBatchSize);
      
      consola.info(`收到批量评估请求: ${itemsToProcess.length} 个项目`);
      
      const results = [];
      const errors = [];
      
      // 逐个评估
      for (const [index, item] of itemsToProcess.entries()) {
        try {
          const result = await openaiService.evaluateQA(
            item.question, 
            item.answer, 
            { ...options, ...item.options }
          );
          
          results.push({
            index: index + 1,
            ...result
          });
          
          // 添加延迟，避免API限制
          if (index < itemsToProcess.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (error) {
          errors.push({
            index: index + 1,
            question: item.question.substring(0, 30) + '...',
            error: error.message
          });
        }
      }
      
      // 计算统计信息
      const stats = this.calculateBatchStats(results);
      
      res.json({
        code: 200,
        data: {
          items: results,
          statistics: stats,
          errors: errors.length > 0 ? errors : undefined,
          summary: this.generateBatchSummary(results, stats)
        },
        message: `批量评估完成，成功: ${results.length}，失败: ${errors.length}`,
      });
    } catch (error) {
      consola.error('批量评估失败:', error);
      res.status(500).json({
        code: 500,
        error: error.message,
        message: '批量评估失败',
      });
    }
  }
  
  /**
   * 计算批量统计信息
   */
  static calculateBatchStats(results) {
    if (!results.length) return {};
    
    const scores = results.map(r => r.score);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    return {
      total: results.length,
      averageScore: parseFloat(avgScore.toFixed(2)),
      maxScore: Math.max(...scores),
      minScore: Math.min(...scores),
      scoreDistribution: {
        excellent: scores.filter(s => s >= 8).length,
        good: scores.filter(s => s >= 6 && s < 8).length,
        average: scores.filter(s => s >= 4 && s < 6).length,
        poor: scores.filter(s => s < 4).length
      }
    };
  }
  
  /**
   * 生成批量总结
   */
  static generateBatchSummary(results, stats) {
    if (results.length === 0) {
      return {
        overallAssessment: '没有有效评估结果',
        performanceLevel: '未知',
        keyStrengths: [],
        keyAreasForImprovement: [],
        recommendations: ['请检查输入数据']
      };
    }
    
    const getPerformanceLevel = (score) => {
      if (score >= 8) return '优秀';
      if (score >= 6) return '良好';
      if (score >= 4) return '一般';
      return '需要改进';
    };
    
    // 提取常见优缺点
    const allStrengths = results.flatMap(r => r.strengths || []);
    const allWeaknesses = results.flatMap(r => r.weaknesses || []);
    
    const countOccurrences = (array) => {
      const count = {};
      array.forEach(item => {
        if (item) count[item] = (count[item] || 0) + 1;
      });
      return count;
    };
    
    const strengthCount = countOccurrences(allStrengths);
    const weaknessCount = countOccurrences(allWeaknesses);
    
    const getTopItems = (countMap, limit = 3) => {
      return Object.entries(countMap)
        .sort(([,a], [,b]) => b - a)
        .slice(0, limit)
        .map(([item, count]) => `${item} (${count}次)`);
    };
    
    return {
      overallAssessment: `共评估 ${stats.total} 个问答，平均分 ${stats.averageScore.toFixed(1)}/10`,
      performanceLevel: getPerformanceLevel(stats.averageScore),
      keyStrengths: getTopItems(strengthCount),
      keyAreasForImprovement: getTopItems(weaknessCount),
      recommendations: this.generateRecommendations(stats)
    };
  }
  
  static generateRecommendations(stats) {
    const recommendations = [];
    
    if (stats.averageScore < 6) {
      recommendations.push('整体回答质量有待提高，建议加强基础知识学习');
    }
    
    if (stats.scoreDistribution.poor > stats.total * 0.3) {
      recommendations.push('有相当比例的回答需要大幅改进，建议重点训练');
    }
    
    if (stats.scoreDistribution.excellent < stats.total * 0.2) {
      recommendations.push('优秀回答比例较低，建议学习更高阶的解题思路');
    }
    
    return recommendations.length > 0 ? recommendations : ['继续保持当前学习状态，逐步提升'];
  }
  
  /**
   * 健康检查
   */
  static async healthCheck(req, res) {
    try {
      // 测试连接
      const testResult = await openaiService.evaluateQA(
        '什么是人工智能？',
        '人工智能是计算机科学的一个分支。',
        { maxTokens: 100, temperature: 0.1 }
      );
      
      res.json({
        code: 200,
        data: {
          status: 'healthy',
          service: 'openai',
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          apiKeyConfigured: !!process.env.OPENAI_API_KEY,
          timestamp: new Date().toISOString(),
          testResult: {
            score: testResult.score,
            responseTime: '正常'
          }
        },
        message: 'OpenAI服务运行正常',
      });
    } catch (error) {
      res.status(503).json({
        code: 503,
        error: error.message,
        message: 'OpenAI服务异常',
      });
    }
  }
}

module.exports = OpenAIController;