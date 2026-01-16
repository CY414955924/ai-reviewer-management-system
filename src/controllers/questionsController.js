const QuestionModel = require("../models/questionModel");

class QuestionController {
    static async createQuestion(req, res) {
        const { moduleId, questionName, questionAnalysis } = req.body;

        try {
            const questionData = {
                module_id: moduleId,
                question_name: questionName,
                question_analysis: questionAnalysis,
            };

            const question = await QuestionModel.create(questionData);

            res.status(200).json({
                code: 200,
                data: question,
                message: "新增成功",
            });
        } catch (error) {
            res.status(500).json({
                message: "Error creating question",
                error: error.message,
            });
        }
    }

    static async getAllQuestions(req, res) {
        try {
            const questions = await QuestionModel.findAllQuestions();
            res.status(200).json({
                code: 200,
                data: questions,
                message: "获取所有题目成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                message: "Error getting all questions",
                error: error.message,
            });
        }
    }
    static async getAllQuestionsNameList(req, res) {
        try {
            const questions = await QuestionModel.findAllQuestionsName();
            res.status(200).json({
                code: 200,
                data: questions,
                message: "获取所有题目名称列表成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                message: "Error getting all questions name list",
                error: error.message,
            });
        }
    }

    // 根据id获取单个题目详情
    static async getQuestionById(req, res) {
        try {
            const { id } = req.params;
            const question = await QuestionModel.findQuestionById(id);

            if (question) {
                res.json({
                    code: 200,
                    data: question,
                    message: "获取题目详情成功",
                });
            } else {
                res.status(404).json({
                    code: 404,
                    message: "题目不存在",
                });
            }
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "服务器错误",
            });
        }
    }

    static async getQuestionListByModuleId(req, res) {
        try {
            const { moduleId } = req.params;
            const questions = await QuestionModel.findQuestionListByModuleId(moduleId);

            if (questions) {
                res.json({
                    code: 200,
                    data: questions,
                    message: "获取题目详情成功",
                });
            } else {
                res.status(404).json({
                    code: 404,
                    message: "题目不存在",
                });
            }
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "服务器错误",
            });
        }
    }

    static async updateQuestionById(req, res) {
        try {
            const { questionId } = req.body;
            // 1. 参数验证
            if (!questionId) {
                return res.status(400).json({
                    success: false,
                    message: "题目ID不能为空",
                    code: 400,
                });
            }

            // 验证ID是否为有效数字
            const id = parseInt(questionId, 10);
            if (isNaN(id) || id <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "无效的题目ID",
                    code: 400,
                });
            }

            // 2. 调用Model层更新
            const result = await QuestionModel.updateById(req.body);

            if (result) {
                return res.status(200).json({
                    success: true,
                    message: "更新成功",
                    code: 200,
                    data: {
                        questionId: id,
                        deleted: true,
                    },
                });
            } else {
                return res.status(404).json({
                    success: false,
                    message: "题目不存在或更新失败",
                    code: 404,
                });
            }
        } catch (error) {
            console.error("更新题目失败:", error);

            return res.status(500).json({
                success: false,
                message: "更新失败，服务器内部错误",
                code: 500,
                error: process.env.NODE_ENV === "development" ? error.message : undefined,
            });
        }
    }
    static async deleteQuestionById(req, res) {
        try {
            console.log("req.params", req.params);
            const { questionId } = req.body;

            // 1. 参数验证
            if (!questionId) {
                return res.status(400).json({
                    success: false,
                    message: "题目ID不能为空",
                    code: 400,
                });
            }

            // 验证ID是否为有效数字
            const id = parseInt(questionId, 10);
            if (isNaN(id) || id <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "无效的题目ID",
                    code: 400,
                });
            }

            // 2. 调用Model层删除
            const result = await QuestionModel.deleteById(id);

            // 3. 处理删除结果
            if (result) {
                return res.status(200).json({
                    success: true,
                    message: "删除成功",
                    code: 200,
                    data: {
                        questionId: id,
                        deleted: true,
                    },
                });
            } else {
                return res.status(404).json({
                    success: false,
                    message: "题目不存在或删除失败",
                    code: 404,
                });
            }
        } catch (error) {
            console.error("删除题目失败:", error);

            return res.status(500).json({
                success: false,
                message: "删除失败，服务器内部错误",
                code: 500,
                error: process.env.NODE_ENV === "development" ? error.message : undefined,
            });
        }
    }
}

module.exports = QuestionController;
