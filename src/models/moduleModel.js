const Database = require("../utils/db");

class ModuleModel {
    /** 获取所有模块 */
    static async findAll() {
        const sql = `
            SELECT module_id, module_name, created_at
            FROM modules
            ORDER BY module_id
        `;
        return await Database.query(sql);
    }

    /** 根据ID查询模块 */
    static async findById(moduleId) {
        const sql = `
            SELECT module_id, module_name, created_at
            FROM modules
            WHERE module_id = ?
        `;
        const result = await Database.query(sql, [moduleId]);
        return result[0] || null;
    }

    /** 创建模块 */
    static async create(moduleData) {
        const { moduleName } = moduleData;
        const sql = `
            INSERT INTO modules (module_name)
            VALUES (?)
        `;
        const result = await Database.insert(sql, [moduleName]);
        return { moduleId: result.insertId, ...moduleData };
    }

    /** 更新模块 */
    static async update(moduleId, moduleData) {
        const { moduleName } = moduleData;
        const sql = `
            UPDATE modules
            SET module_name = ?
            WHERE module_id = ?
        `;
        const result = await Database.update(sql, [moduleName, moduleId]);
        return result.affectedRows > 0;
    }

    /** 删除模块 */
    static async delete(moduleId) {
        const sql = `
            DELETE FROM modules
            WHERE module_id = ?
        `;
        // const result = await Database.update(sql, [moduleId]);
        const result = await Database.query(sql, [moduleId]);
        return result.affectedRows > 0;
    }

    /** 搜索模块 */
    static async search(keyword) {
        const sql = `
            SELECT module_id, module_name, created_at
            FROM modules
            WHERE module_name LIKE ?
            ORDER BY module_id
        `;
        const result = await Database.query(sql, [`%${keyword}%`]);
        return result;
    }

    /** 获取模块数量 */
    static async count() {
        const sql = `
            SELECT COUNT(*) AS total
            FROM modules
        `;
        const result = await Database.query(sql);
        return result[0].total;
    }
}

module.exports = ModuleModel;
