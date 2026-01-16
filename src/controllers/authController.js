// controllers/authController.js
const UserModel = require("../models/userModel");
const PasswordUtil = require("../utils/password");
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class AuthController {
    // 用户注册
    static async register(req, res) {
        try {
            const { username, phone, password, confirmPassword } = req.body;
            
            // 验证必填字段
            if (!username || !phone || !password) {
                return res.status(400).json({
                    code: 400,
                    message: "用户名、手机号和密码不能为空",
                });
            }
            
            // 验证密码确认
            if (password !== confirmPassword) {
                return res.status(400).json({
                    code: 400,
                    message: "两次输入的密码不一致",
                });
            }
            
            // 验证用户名格式
            const usernameValidation = PasswordUtil.validateUsername(username);
            if (!usernameValidation.isValid) {
                return res.status(400).json({
                    code: 400,
                    message: usernameValidation.message,
                });
            }
            
            // 验证手机号格式
            const phoneValidation = PasswordUtil.validatePhone(phone);
            if (!phoneValidation.isValid) {
                return res.status(400).json({
                    code: 400,
                    message: phoneValidation.message,
                });
            }
            
            // 验证密码强度
            const passwordValidation = PasswordUtil.validatePassword(password);
            if (!passwordValidation.isValid) {
                return res.status(400).json({
                    code: 400,
                    message: passwordValidation.message,
                });
            }
            
            // 检查用户名是否已存在
            const usernameExists = await UserModel.isUsernameExists(username);
            if (usernameExists) {
                return res.status(400).json({
                    code: 400,
                    message: "用户名已存在",
                });
            }
            
            // 检查手机号是否已存在
            const phoneExists = await UserModel.isPhoneExists(phone);
            if (phoneExists) {
                return res.status(400).json({
                    code: 400,
                    message: "手机号已存在",
                });
            }
            
            // 生成密码哈希
            const { hash, salt } = await PasswordUtil.hashPassword(password);
            
            // 创建用户
            const userData = {
                username: username,
                phone: phone,
                password_hash: hash,
                password_salt: salt
            };
            
            const user = await UserModel.create(userData);
            
            res.status(200).json({
                code: 200,
                data: {
                    userId: user.userId,
                    username: user.username,
                    phone: user.phone
                    // phone: this.maskPhone(user.phone)
                },
                message: "注册成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "注册失败，请稍后重试",
            });
        }
    }
    
    // 用户登录
    static async login(req, res) {
        try {
            const { account, password } = req.body;
            
            // 验证必填字段
            if (!account || !password) {
                return res.status(400).json({
                    code: 400,
                    message: "账号和密码不能为空",
                });
            }
            
            // 查找用户（支持用户名或手机号登录）
            const user = await UserModel.findByAccount(account);

            console.log('user',user)
            
            if (!user) {
                return res.status(401).json({
                    code: 401,
                    message: "用户不存在，请先注册",
                });
            }
            
            // 检查用户状态
            if (user.status !== 1) {
                return res.status(403).json({
                    code: 403,
                    message: "账户已被禁用",
                });
            }
            
            // 验证密码
            const isValidPassword = await PasswordUtil.verifyPassword(password, user.password_hash);
            
            console.log('isValidPassword',isValidPassword)
            if (!isValidPassword) {
                return res.status(406).json({
                    code: 406,
                    message: "密码错误",
                });
            }
            
            // 更新最后登录时间
            await UserModel.updateLastLogin(user.id);
            

            // 生成访问令牌
            const accessToken = AuthController.generateAccessToken(user.id, user.username);

            // 生成刷新令牌
            const refreshToken = crypto.randomBytes(32).toString('hex');
            const sessionId = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7); // 7天后过期
            
            // 保存会话
            await UserModel.createSession({
                id: sessionId,
                user_id: user.id,
                refresh_token: refreshToken,
                expires_at: expiresAt
            });
            
            res.json({
                code: 200,
                data: {
                    token: accessToken,
                    // refreshToken: refreshToken,
                    expiresIn: 7200, // 2小时
                    // tokenType: "Bearer",
                    user: {
                        id: user.id,
                        username: user.username,
                        phone: user.phone,
                        // phone: this.maskPhone(user.phone),
                        // lastLoginAt: user.last_login_at
                    }
                },
                message: "登录成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "登录失败，请稍后重试",
            });
        }
    }
    
    // 刷新访问令牌
    static async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            
            if (!refreshToken) {
                return res.status(400).json({
                    code: 400,
                    message: "刷新令牌不能为空",
                });
            }
            
            // 查找会话
            const session = await UserModel.findSessionByRefreshToken(refreshToken);
            
            if (!session) {
                return res.status(401).json({
                    code: 401,
                    message: "刷新令牌无效",
                });
            }
            
            // 检查会话是否过期
            if (new Date(session.expires_at) < new Date()) {
                return res.status(401).json({
                    code: 401,
                    message: "刷新令牌已过期",
                });
            }
            
            // 查找用户
            const user = await UserModel.findById(session.user_id);
            
            if (!user) {
                return res.status(404).json({
                    code: 404,
                    message: "用户不存在",
                });
            }
            
            // 生成新的访问令牌
            const newAccessToken = AuthController.generateAccessToken(user.id, user.username);
            
            res.json({
                code: 200,
                data: {
                    accessToken: newAccessToken,
                    expiresIn: 7200
                },
                message: "令牌刷新成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "刷新令牌失败",
            });
        }
    }
    
    // 获取当前用户信息
    static async getCurrentUser(req, res) {
        try {
            const userId = req.user?.uid;
            
            if (!userId) {
                return res.status(401).json({
                    code: 401,
                    message: "用户未认证",
                });
            }
            
            const user = await UserModel.findById(userId);
            
            if (!user) {
                return res.status(404).json({
                    code: 404,
                    message: "用户不存在",
                });
            }
            
            res.json({
                code: 200,
                data: {
                    username: user.username,
                    phone: user.phone,
                },
                message: "获取用户信息成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "获取用户信息失败",
            });
        }
    }
    
    // 修改密码
    static async changePassword(req, res) {
        try {
            const userId = req.user?.userId;
            const { oldPassword, newPassword, confirmPassword } = req.body;
            
            if (!userId) {
                return res.status(401).json({
                    code: 401,
                    message: "用户未认证",
                });
            }
            
            if (!oldPassword || !newPassword) {
                return res.status(400).json({
                    code: 400,
                    message: "原密码和新密码不能为空",
                });
            }
            
            if (newPassword !== confirmPassword) {
                return res.status(400).json({
                    code: 400,
                    message: "两次输入的新密码不一致",
                });
            }
            
            // 查找用户
            const user = await UserModel.findByUsername(req.user?.username);
            
            if (!user) {
                return res.status(404).json({
                    code: 404,
                    message: "用户不存在",
                });
            }
            
            // 验证原密码
            const isValidOldPassword = await PasswordUtil.verifyPassword(oldPassword, user.password_hash);
            if (!isValidOldPassword) {
                return res.status(401).json({
                    code: 401,
                    message: "原密码错误",
                });
            }
            
            // 验证新密码强度
            const passwordValidation = PasswordUtil.validatePassword(newPassword);
            if (!passwordValidation.isValid) {
                return res.status(400).json({
                    code: 400,
                    message: passwordValidation.message,
                });
            }
            
            // 生成新密码哈希
            const { hash, salt } = await PasswordUtil.hashPassword(newPassword);
            
            // 更新密码
            const updated = await UserModel.updatePassword(user.id, hash, salt);
            
            if (!updated) {
                return res.status(500).json({
                    code: 500,
                    message: "修改密码失败",
                });
            }
            
            // 删除用户的所有会话
            await UserModel.deleteAllUserSessions(user.id);
            
            res.json({
                code: 200,
                message: "密码修改成功，请重新登录",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "修改密码失败",
            });
        }
    }
    
    // 退出登录
    static async logout(req, res) {
        try {
            const sessionId = req.user?.sessionId;
            
            if (sessionId) {
                await UserModel.deleteSession(sessionId);
            }
            
            res.json({
                code: 200,
                message: "退出成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "退出失败",
            });
        }
    }
    
    // 检查用户名是否可用
    static async checkUsername(req, res) {
        try {
            const { username } = req.query;
            
            if (!username) {
                return res.status(400).json({
                    code: 400,
                    message: "用户名不能为空",
                });
            }
            
            const exists = await UserModel.isUsernameExists(username);
            
            res.json({
                code: 200,
                data: {
                    available: !exists,
                    username: username
                },
                message: "检查成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "检查失败",
            });
        }
    }
    
    // 检查手机号是否可用
    static async checkPhone(req, res) {
        try {
            const { phone } = req.query;
            
            if (!phone) {
                return res.status(400).json({
                    code: 400,
                    message: "手机号不能为空",
                });
            }
            
            const exists = await UserModel.isPhoneExists(phone);
            
            res.json({
                code: 200,
                data: {
                    available: !exists,
                    phone: phone
                    // phone: this.maskPhone(phone)
                },
                message: "检查成功",
            });
        } catch (error) {
            res.status(500).json({
                code: 500,
                error: error.message,
                message: "检查失败",
            });
        }
    }
    
    // 生成访问令牌
    static generateAccessToken(userId, username) {
        console.log('generateAccessToken',userId, username)
        const secret = process.env.JWT_SECRET || 'jwt-dengcheng-0715';
        console.log('secret',secret)
        return jwt.sign(
            { 
                uid: userId, 
                un: username, 
                // type: 'a'  // a-access r-refresh
            },
            secret,
            { expiresIn: '2h' , algorithm: 'HS256'   }
        );
    }
    
    // 验证令牌中间件
    static authenticateToken(req, res, next) {
        try {
            const authHeader = req.headers.authorization;
            const token = authHeader && authHeader.split(' ')[1];
            

            if (!token) {
                return res.status(401).json({
                    code: 401,
                    message: "未提供认证令牌",
                });
            }
            
            const secret = process.env.JWT_SECRET || 'jwt-dengcheng-0715';
            const payload = jwt.verify(token, secret);
            
            console.log('payload',payload)

            req.user = payload;
            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    code: 401,
                    message: "令牌已过期",
                });
            }
            return res.status(401).json({
                code: 401,
                message: "令牌无效",
            });
        }
    }
    
    // 手机号脱敏处理
    static maskPhone(phone) {
        if (!phone || phone.length !== 11) return phone;
        return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    }
}

module.exports = AuthController;