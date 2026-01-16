const { pool } = require("../config/database");

class Database {
    /**
     * 执行查询
     * @param {string} sql - SQL语句
     * @param {Array} params - 参数
     * @returns {Promise<Array>} - 查询结果
     */

    static async query(sql, params = []) {
        try {
            const [rows] = await pool.execute(sql, params);
            return rows;
        } catch (error) {
            console.error("数据库查询失败:", error.message || error);
            throw error;
        }
    }

    /**
     * 执行插入操作
     * @param {string} sql - SQL语句
     * @param {Array} params - 参数
     * @returns {Promise<Object>} - 插入结果
     */
    static async insert(sql, params = []) {
        try {
            const [result] = await pool.execute(sql, params);
            return {
                insertId: result.insertId,
                affectedRows: result.affectedRows,
            };
        } catch (error) {
            console.error("数据库插入失败:", error.message || error);
            throw error;
        }
    }

    /**
     * 执行更新操作
     * @param {string} sql - SQL语句
     * @param {Array} params - 参数
     * @returns {Promise<Object>} - 更新结果
     */
    static async update(sql, params = []) {
        try {
            const [result] = await pool.execute(sql, params);
            return {
                affectedRows: result.affectedRows,
                changedRows: result.changedRows,
            };
        } catch (error) {
            console.error("数据库更新失败:", error.message || error);
            throw error;
        }
    }

    /**
     * 开始事务
     * @param {Connection} connection - 数据库连接
     */
    static async beginTransaction() {
        const connection = await pool.getConnection();
        await connection.beginTransaction();
        return connection;
    }

    /**
     * 提交事务
     * @param {Connection} connection - 数据库连接
     */
    static async commitTransaction(connection) {
        try {
            await connection.commit();
        } finally {
            connection.release();
        }
    }

    /**
     * 回滚事务
     * @param {Connection} connection - 数据库连接
     */
    static async rollbackTransaction(connection) {
        try {
            await connection.rollback();
        } finally {
            connection.release();
        }
    }

    /**
     * 获取连接池统计信息
     */
    static async getPoolStats() {
        return {
            totalConnections: pool.totalConnections,
            activeConnections: pool.activeConnections,
            idleConnections: pool.idleConnections,
            taskQueueSize: pool.taskQueueSize,
        };
    }
}

module.exports = Database;
