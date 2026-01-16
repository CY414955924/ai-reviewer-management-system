// services/openai.service.js
const { OpenAI } = require('openai');
const { consola } = require('consola');
const config = require('../config/openai.config');

class OpenAIService {
  constructor() {
    this.config = config.getConfig();
    this.client = this.createClient();
  }
  
  createClient() {
    try {
      const client = new OpenAI({
        apiKey: this.config.apiKey,
        baseURL: this.config.baseURL,
        organization: this.config.organization,
        timeout: this.config.timeout,
      });
      
      consola.success('OpenAI客户端初始化成功');
      return client;
    } catch (error) {
      consola.error('OpenAI客户端初始化失败:', error);
      throw error;
    }
  }
  
  /**
   * 评估问答
   */
  async evaluateQA(question, answer, options = {}) {
    try {
      const prompt = this.buildEvaluationPrompt(question, answer, options);
      
      consola.info(`开始评估问答: ${question.substring(0, 50)}...`);
      
      const response = await this.client.chat.completions.create({
        model: options.model || this.config.model,
        temperature: options.temperature || 0.3,
        max_tokens: options.maxTokens || 1500,
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt(options)
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      });
      
      if (!response.choices?.[0]?.message?.content) {
        throw new Error('AI响应内容为空');
      }
      
      const result = this.parseEvaluationResult(response.choices[0].message.content);
      
      consola.success(`问答评估完成，得分: ${result.score}`);
      
        // this.generateReferenceAnswer(question);
        
      return {
        ...result,
        metadata: {
          question,
          answer,
          model: options.model || this.config.model,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      consola.error('评估问答失败:', error);
      throw error;
    }
  }
  
  /**
   * 生成参考答案
   */
  async generateReferenceAnswer(question, options = {}) {
    try {
      const prompt = this.buildReferenceAnswerPrompt(question, options);
      
      consola.info(`生成参考答案: ${question.substring(0, 50)}...`);
      
      const response = await this.client.chat.completions.create({
        model: options.model || this.config.model,
        temperature: options.temperature || 0.2,
        max_tokens: options.maxTokens || 1000,
        messages: [
          {
            role: 'system',
            content: '你是一个知识渊博的专家，请生成准确、完整、清晰的参考答案。'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      });
      
      if (!response.choices?.[0]?.message?.content) {
        throw new Error('AI响应内容为空');
      }
        
      
      return {
        question,
        referenceAnswer: response.choices[0].message.content.trim(),
        model: options.model || this.config.model,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      consola.error('生成参考答案失败:', error);
      throw error;
    }
  }
  
  /**
   * 构建评估提示
   */
  buildEvaluationPrompt(question, answer, options = {}) {
    const { maxScore = 10, subject = '通用知识' } = options;
    
    return `请评估以下问答：

            **问题**：
            ${question}

            **用户回答**：
            ${answer}

            **评估要求**：
            1. 评分（0-${maxScore}分）：${maxScore}分制
            2. 评分维度：
            - 准确性（0-3分）：回答是否准确无误
            - 完整性（0-3分）：是否全面覆盖问题要点
            - 清晰度（0-2分）：表达是否清晰易懂
            - 逻辑性（0-2分）：论证是否逻辑严密
            3. 请提供：
            - 整体评价
            - 优点分析
            - 不足之处
            - 具体改进建议
            - 参考答案（如果适用）

            请以结构化的方式，按给出的字段名，返回评估结果。
            整体评分的字段名为totalScore，
            整体评价的字段名为overall_evaluation，
            优点分析的字段名为strengths，
            不足之处的字段名为weaknesses，
            具体改进建议的字段名为improvement_suggestions，
            便于程序解析。`;
  }
  
  /**
   * 获取系统提示
   */
  getSystemPrompt(options = {}) {
    return `你是一个专业的问答评估专家。请客观、公正地评估用户的回答，提供有价值的反馈和改进建议。

        评分时要考虑：
        1. 回答的准确性和事实正确性
        2. 内容的完整性和覆盖范围
        3. 表达的清晰度和可理解性
        4. 逻辑的严密性和条理性
        5. 内容的实用性和应用价值

        请提供有建设性的反馈，帮助用户改进。`;
  }
  
  /**
   * 构建参考答案提示
   */
  buildReferenceAnswerPrompt(question, options = {}) {
    const { 
      difficulty = '中等',
      expectedLength = '中等',
      format = '段落'
    } = options;
    
    return `请为以下问题生成高质量的参考答案：

**问题**：
${question}

**要求**：
- 难度：${difficulty}
- 长度：${expectedLength}
- 格式：${format}
- 内容：准确、全面、有深度
- 结构：逻辑清晰，层次分明

请生成参考答案：`;
  }
  
  /**
   * 解析评估结果
   */
  parseEvaluationResult(content) {
    try {
      // 尝试提取总分
      const scoreMatch = content.match(/总分[：:]\s*(\d+(?:\.\d+)?)\s*\/\s*\d+/i) ||
                       content.match(/得分[：:]\s*(\d+(?:\.\d+)?)/i) ||
                       content.match(/(\d+(?:\.\d+)?)\s*分/);
      
      const score = scoreMatch ? parseFloat(scoreMatch[1]) : 0;
      
      // 提取各维度分数
      const scoreBreakdown = {};
      const dimensions = ['准确性', '完整性', '清晰度', '逻辑性'];
      
      dimensions.forEach(dim => {
        const regex = new RegExp(`${dim}[：:]\\s*(\\d+(?:\\.\\d+)?)\\s*分`, 'i');
        const match = content.match(regex);
        if (match) {
          scoreBreakdown[dim] = parseFloat(match[1]);
        }
      });
      
      // 提取各部分内容
      const extractSection = (sectionName) => {
        const regex = new RegExp(`${sectionName}[：:]([\\s\\S]*?)(?=\\n\\s*[\\u4e00-\\u9fa5]{2,}[：:]|$)`, 'i');
        const match = content.match(regex);
        return match ? match[1].trim() : '';
      };
      
      return {
        score,
        scoreBreakdown,
        analysis: extractSection('整体评价') || extractSection('评估'),
        strengths: this.extractListItems(extractSection('优点')),
        weaknesses: this.extractListItems(extractSection('不足')),
        suggestions: this.extractListItems(extractSection('建议') || extractSection('改进建议')),
        referenceAnswer: extractSection('参考答案') || '',
        rawContent: content
      };
    } catch (error) {
      consola.warn('解析评估结果失败，返回原始内容:', error);
      return {
        score: 0,
        scoreBreakdown: {},
        analysis: '评估解析失败',
        strengths: [],
        weaknesses: ['评估系统出现错误'],
        suggestions: ['请重试或联系管理员'],
        referenceAnswer: '',
        rawContent: content
      };
    }
  }
  
  /**
   * 提取列表项
   */
  extractListItems(text) {
    if (!text) return [];
    
    return text.split('\n')
      .filter(line => line.trim().match(/^[•\-*]\s+/) || line.trim().match(/^\d+[\.、]\s+/))
      .map(line => line.replace(/^[•\-*\d\.、\s]+/, '').trim())
      .filter(item => item.length > 0);
  }
}

module.exports = new OpenAIService();