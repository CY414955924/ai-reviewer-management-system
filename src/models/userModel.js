// utils/db.js
const Database = require("../utils/db");

class UserModel {
    /** 创建用户 */
    static async create(userData) {
        const { username, phone, password_hash, password_salt } = userData;
        const sql = `
            INSERT INTO users (username, phone, password_hash, password_salt)
            VALUES (?, ?, ?, ?)
        `;
        const result = await Database.insert(sql, [username, phone, password_hash, password_salt]);
        return { 
            userId: result.insertId, 
            username, 
            phone 
        };
    }

    /** 根据用户名查询用户 */
    static async findByUsername(username) {
        const sql = `
            SELECT id, username, phone, password_hash, password_salt, 
                   status, last_login_at, created_at, updated_at
            FROM users
            WHERE username = ?
        `;
        const result = await Database.query(sql, [username]);
        return result[0] || null;
    }

    /** 根据手机号查询用户 */
    static async findByPhone(phone) {
        const sql = `
            SELECT id, username, phone, password_hash, password_salt, 
                   status, last_login_at, created_at, updated_at
            FROM users
            WHERE phone = ?
        `;
        const result = await Database.query(sql, [phone]);
        return result[0] || null;
    }

    /** 根据用户名或手机号查询用户 */
    static async findByAccount(account) {
        const sql = `
            SELECT id, username, phone, password_hash, password_salt, 
                   status, last_login_at, created_at, updated_at
            FROM users
            WHERE username = ? OR phone = ?
        `;
        const result = await Database.query(sql, [account, account]);
        return result[0] || null;
    }

    /** 根据ID查询用户 */
    static async findById(userId) {
        const sql = `
            SELECT id, username, phone, status, 
                   last_login_at, created_at, updated_at
            FROM users
            WHERE id = ?
        `;
        const result = await Database.query(sql, [userId]);
        return result[0] || null;
    }

    /** 更新用户最后登录时间 */
    static async updateLastLogin(userId) {
        const sql = `
            UPDATE users
            SET last_login_at = NOW()
            WHERE id = ?
        `;
        const result = await Database.update(sql, [userId]);
        return result.affectedRows > 0;
    }

    /** 更新用户状态 */
    static async updateStatus(userId, status) {
        const sql = `
            UPDATE users
            SET status = ?, updated_at = NOW()
            WHERE id = ?
        `;
        const result = await Database.update(sql, [status, userId]);
        return result.affectedRows > 0;
    }

    /** 更新用户信息 */
    static async update(userId, userData) {
        const { username, phone } = userData;
        const sql = `
            UPDATE users
            SET username = ?, phone = ?, updated_at = NOW()
            WHERE id = ?
        `;
        const result = await Database.update(sql, [username, phone, userId]);
        return result.affectedRows > 0;
    }

    /** 更新用户密码 */
    static async updatePassword(userId, password_hash, password_salt) {
        const sql = `
            UPDATE users
            SET password_hash = ?, password_salt = ?, updated_at = NOW()
            WHERE id = ?
        `;
        const result = await Database.update(sql, [password_hash, password_salt, userId]);
        return result.affectedRows > 0;
    }

    /** 检查用户名是否存在 */
    static async isUsernameExists(username) {
        const sql = `
            SELECT COUNT(*) as count
            FROM users
            WHERE username = ?
        `;
        const result = await Database.query(sql, [username]);
        return result[0].count > 0;
    }

    /** 检查手机号是否存在 */
    static async isPhoneExists(phone) {
        const sql = `
            SELECT COUNT(*) as count
            FROM users
            WHERE phone = ?
        `;
        const result = await Database.query(sql, [phone]);
        return result[0].count > 0;
    }

    /** 删除用户 */
    static async delete(userId) {
        const sql = `
            DELETE FROM users
            WHERE id = ?
        `;
        const result = await Database.query(sql, [userId]);
        return result.affectedRows > 0;
    }

    /** 获取所有用户（管理员用） */
    static async findAll(limit = 20, offset = 0) {
        const sql = `
            SELECT id, username, phone, status, 
                   last_login_at, created_at, updated_at
            FROM users
            ORDER BY id DESC
            LIMIT ? OFFSET ?
        `;
        return await Database.query(sql, [limit, offset]);
    }

    /** 获取用户数量 */
    static async count() {
        const sql = `
            SELECT COUNT(*) AS total
            FROM users
        `;
        const result = await Database.query(sql);
        return result[0].total;
    }

    /** 搜索用户 */
    static async search(keyword) {
        const sql = `
            SELECT id, username, phone, status, 
                   last_login_at, created_at, updated_at
            FROM users
            WHERE username LIKE ? OR phone LIKE ?
            ORDER BY id DESC
        `;
        return await Database.query(sql, [`%${keyword}%`, `%${keyword}%`]);
    }

    /** 创建用户会话 */
    static async createSession(sessionData) {
        const { id, user_id, refresh_token, expires_at } = sessionData;
        const sql = `
            INSERT INTO user_sessions (id, user_id, refresh_token, expires_at)
            VALUES (?, ?, ?, ?)
        `;
        const result = await Database.insert(sql, [id, user_id, refresh_token, expires_at]);
        return result.insertId;
    }

    /** 根据刷新令牌查找会话 */
    static async findSessionByRefreshToken(refreshToken) {
        const sql = `
            SELECT id, user_id, refresh_token, expires_at, created_at
            FROM user_sessions
            WHERE refresh_token = ?
        `;
        const result = await Database.query(sql, [refreshToken]);
        return result[0] || null;
    }

    /** 根据ID查找会话 */
    static async findSessionById(sessionId) {
        const sql = `
            SELECT id, user_id, refresh_token, expires_at, created_at
            FROM user_sessions
            WHERE id = ?
        `;
        const result = await Database.query(sql, [sessionId]);
        return result[0] || null;
    }

    /** 删除会话 */
    static async deleteSession(sessionId) {
        const sql = `
            DELETE FROM user_sessions
            WHERE id = ?
        `;
        const result = await Database.query(sql, [sessionId]);
        return result.affectedRows > 0;
    }

    /** 删除用户的所有会话 */
    static async deleteAllUserSessions(userId) {
        const sql = `
            DELETE FROM user_sessions
            WHERE user_id = ?
        `;
        const result = await Database.query(sql, [userId]);
        return result.affectedRows;
    }

    /** 获取用户的会话列表 */
    static async getUserSessions(userId) {
        const sql = `
            SELECT id, refresh_token, expires_at, created_at
            FROM user_sessions
            WHERE user_id = ?
            ORDER BY created_at DESC
        `;
        return await Database.query(sql, [userId]);
    }

    /** 清理过期会话 */
    static async cleanupExpiredSessions() {
        const sql = `
            DELETE FROM user_sessions
            WHERE expires_at < NOW()
        `;
        const result = await Database.query(sql);
        return result.affectedRows;
    }
}

module.exports = UserModel;