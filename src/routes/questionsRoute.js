const express = require('express');
const router = express.Router();

console.log('questionsRoute.js 文件加载')

const QuestionController = require('../controllers/questionsController');


router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Questions API 正常工作',
        endpoints: [
            'POST /addQuestion',
            'GET /test'
        ]
    });
});
// 获取所有题目详情
router.get('/getAllQuestionsDetail', QuestionController.getAllQuestions)

// 获取所有标题
router.get('/getAllQuestionsNameList', QuestionController.getAllQuestionsNameList)

// 根据id获取题目详情
router.get('/getQuestionDetailById/:id', QuestionController.getQuestionById)

// 根据moduleId获取题目列表
router.get('/getQuestionListByModuleId/:moduleId', QuestionController.getQuestionListByModuleId)


// 创建题目
router.post('/addQuestion', QuestionController.createQuestion);

// 根据id删除题目
router.post('/deleteQuestionById', QuestionController.deleteQuestionById);

// 根据id更新题目
router.post('/updateQuestionById', QuestionController.updateQuestionById);

module.exports = router;
