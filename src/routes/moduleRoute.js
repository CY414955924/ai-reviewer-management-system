const express = require('express');
const router = express.Router();
 
const ModuleController = require('../controllers/moduleController');

// 获取所有模块
router.get('/', ModuleController.getAllModules)

// 获取单个模块
router.get('/:id', ModuleController.getModuleById)

// 创建模块
router.post('/', ModuleController.createModule)

module.exports = router;