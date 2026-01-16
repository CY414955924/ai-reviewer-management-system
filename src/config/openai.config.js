// config/openai.config.js
const { consola } = require('consola');

class OpenAIConfig {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.baseURL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    this.model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    this.organization = process.env.OPENAI_ORGANIZATION;
    
    this.validateConfig();
  }
  
  validateConfig() {
    if (!this.apiKey) {
      consola.error('请设置 OPENAI_API_KEY 环境变量');
      throw new Error('OpenAI API密钥未提供');
    }
    
    consola.success(`OpenAI配置加载成功: model=${this.model}`);
  }
  
  getConfig() {
    return {
      apiKey: this.apiKey,
      baseURL: this.baseURL,
      model: this.model,
      organization: this.organization,
      temperature: 0.3,
      maxTokens: 2000,
      timeout: 30000,
    };
  }
}

module.exports = new OpenAIConfig();