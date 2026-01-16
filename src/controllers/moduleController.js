const ModuleModel = require("../models/moduleModel");

class ModuleController {
    // 获取所有模块
    static async getAllModules(req, res) {
        try {
            const modules = await ModuleModel.findAll();
            res.json({
                code: 200,
                data: modules,
                message: "获取所有模块成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "服务器错误",
            });
        }
    }

    // 获取单个模块
    static async getModuleById(req, res) {
        try {
            const { id } = req.params;
            const module = await ModuleModel.findById(id);

            if (module) {
                res.json({
                    code: 200,
                    data: module,
                    message: "获取模块成功",
                });
            } else {
                res.status(404).json({
                    code: 404,
                    message: "模块不存在",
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

    // 创建模块
    static async createModule(req, res) {
        try {
            const { name } = req.body;
            if (!module_name) {
                return res.status(400).json({
                    code: 400,
                    message: "模块名称不能为空",
                });
            }

            const moduleData = { module_name: name };
            const module = await ModuleModel.create(moduleData);
            res.status(201).json({
                code: 201,
                data: module,
                message: "创建模块成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "服务器错误",  
            });
        }
    }
}


module.exports = ModuleController;
