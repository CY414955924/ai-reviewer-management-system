const Database = require("../utils/db");

class AnswerHistoryModel {
    // 新增答题记录
    static async create(historyData) {
        console.log("model", historyData);
        const sql = `
      INSERT INTO answer_histories 
      (user_id, question_id, question_name, answer, score, 
       overall_evaluation, strengths, weaknesses, suggestions, reference_answer)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const values = [
            historyData.user_id,
            historyData.question_id,
            historyData.question_name,
            historyData.answer,
            historyData.total_score,
            historyData.overall_evaluation,
            JSON.stringify(historyData.strengths || []),
            JSON.stringify(historyData.weaknesses || []),
            JSON.stringify(historyData.suggestions || []),
            historyData.reference_answer || "",
        ];

        // const [result] = await Database.query(sql, values);
        const result = await Database.query(sql, values);
        return result.insertId;
    }

    // 根据用户ID查询答题历史
    static async findByUserId(userId, options = {}) {
           const { page = 1, limit = 20 } = options;

    let sql = `
        SELECT 
            question_id,
            question_name,
            MAX(created_at) as created_at
        FROM answer_histories 
        WHERE user_id = ? AND is_deleted = 0
        GROUP BY question_id, question_name
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
    `;
    
    const offset = (page - 1) * limit;
    const params = [userId, limit, offset];

    const rows = await Database.query(sql, params);

    return rows;
    }

    // 获取用户对特定问题的所有回答
    static async findByUserAndQuestion(userId, questionId) {
        const sql = `
      SELECT * FROM answer_histories 
      WHERE user_id = ? AND question_id = ? AND is_deleted = 0
      ORDER BY created_at DESC
    `;
        const rows = await Database.query(sql, [userId, questionId]);

        return rows;
    }

    // 获取用户答题统计
    static async getUserStats(userId) {
        const sql = `
      SELECT 
        COUNT(*) as total_answers,
        COUNT(DISTINCT question_id) as total_questions,
        AVG(total_score) as avg_score,
        MAX(total_score) as best_score,
        MIN(total_score) as worst_score,
        MAX(created_at) as latest_answer
      FROM answer_histories 
      WHERE user_id = ? AND is_deleted = 0
    `;
        const [rows] = await Database.query(sql, [userId]);
        return rows[0];
    }
}

module.exports = AnswerHistoryModel;
