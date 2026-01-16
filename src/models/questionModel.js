const Database = require("../utils/db");

class QuestionModel {
    // 获取所有题目信息 不分页
    static async findAllQuestions() {
        const sql = `
            SELECT question_id, question_name, question_analysis, module_id
            FROM questions
            ORDER BY question_id
        `;
        return await Database.query(sql);
    }

    // 获取所有题目（仅name）
    static async findAllQuestionsName() {
        const sql = `
            SELECT question_id, question_name, module_id
            FROM questions
            ORDER BY question_id
        `;
        return await Database.query(sql);
    }
    // 根据模版id获取题目列表
    static async findQuestionListByModuleId(moduleId) {
        const sql = `
            SELECT question_id, question_name, module_id
            FROM questions
            WHERE module_id = ?
        `;
        return await Database.query(sql, [moduleId]);
    }

    /** 根据ID查询题目 */
    static async findQuestionById(questionId) {
        const sql = `
            SELECT question_id, question_name, question_analysis, module_id
            FROM questions
            WHERE question_id = ?
        `;
        const result = await Database.query(sql, [questionId]);
        return result[0] || null;
    }

    // 创建题目
    static async create(questionData) {
        const { question_name, question_analysis, module_id } = questionData;
        const sql = `
      INSERT INTO questions (question_name, question_analysis, module_id) 
      VALUES (?, ?, ?)
    `;
        const result = await Database.insert(sql, [question_name, question_analysis, module_id]);
        return { question_id: result.insertId, ...questionData };
    }

    // 根据ID更新题目
    static async updateById(questionData) {
        const { questionId, questionName, questionAnalysis, moduleId } = questionData;
        // 1. 先检查题目是否存在
        const checkSql = "SELECT 1 FROM questions WHERE question_id = ?";
        const [exists] = await Database.query(checkSql, [questionId]);

        if (!exists || exists.length === 0) {
            return {
                success: false,
                message: "题目不存在",
                deleted: false,
            };
        }
        // 2. 执行更新
        const sql = `
            UPDATE questions 
            SET 
                question_name = ?,
                question_analysis = ?,
                module_id = ?,
                updated_at = NOW()
            WHERE question_id = ?
            `;
        const result = await Database.update(sql, [questionName, questionAnalysis, moduleId, questionId]);
        return result.affectedRows > 0;
    }

    // 根据ID删除题目
    static async deleteById(questionId) {
        // 参数验证
        if (!questionId || isNaN(questionId) || questionId <= 0) {
            throw new Error("无效的题目ID");
        }

        try {
            // 1. 先检查题目是否存在
            const checkSql = "SELECT 1 FROM questions WHERE question_id = ?";
            const [exists] = await Database.query(checkSql, [questionId]);

            if (!exists || exists.length === 0) {
                return {
                    success: false,
                    message: "题目不存在",
                    deleted: false,
                };
            }

            // 2. 执行删除
            const deleteSql = "DELETE FROM questions WHERE question_id = ?";
            const result = await Database.query(deleteSql, [questionId]);

            // 3. 验证删除结果
            if (result.affectedRows > 0) {
                console.log(`题目 ${questionId} 删除成功`);
                return {
                    success: true,
                    message: "删除成功",
                    deleted: true,
                    affectedRows: result.affectedRows,
                };
            } else {
                return {
                    success: false,
                    message: "删除失败，可能题目不存在",
                    deleted: false,
                };
            }
        } catch (error) {
            console.error("删除题目失败:", error);
            throw new Error(`删除题目失败: ${error.message}`);
        }
    }
}

module.exports = QuestionModel;
