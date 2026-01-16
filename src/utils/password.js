// utils/password.js
const bcrypt = require('bcrypt');

class PasswordUtil {
    /** 生成密码哈希 */
    static async hashPassword(password) {
        const saltRounds = 10;  // 加盐轮数，值越大越安全但也越慢
        const salt = await bcrypt.genSalt(saltRounds);
        const hash = await bcrypt.hash(password, salt);
        return { hash, salt };
    }

    /** 验证密码 */
    static async verifyPassword(password, hash) {
        return await bcrypt.compare(password, hash);
    }

    /** 验证密码强度 */
    static validatePassword(password) {
        if (password.length < 6) {
            return { isValid: false, message: '密码长度至少6位' };
        }
        return { isValid: true, message: '密码强度合格' };
    }

    /** 验证用户名格式 */
    static validateUsername(username) {
        if (username.length < 3 || username.length > 50) {
            return { isValid: false, message: '用户名长度3-50位' };
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return { isValid: false, message: '用户名只能包含字母、数字和下划线' };
        }
        return { isValid: true, message: '用户名格式正确' };
    }

    /** 验证手机号格式 */
    static validatePhone(phone) {
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            return { isValid: false, message: '手机号格式不正确' };
        }
        return { isValid: true, message: '手机号格式正确' };
    }
}

module.exports = PasswordUtil;