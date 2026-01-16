const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();

// 导入路由
const moduleRouter = require("./routes/moduleRoute");
const questionRouter = require("./routes/questionsRoute");
const authRouter = require("./routes/authRoute");
const openaiRoutes = require('./routes/openaiRoute'); 
const answerHistoryRoute = require('./routes/answerHistoryRoute')

// 导入数据库配置
const { testConnection } = require("./config/database");

// const PORT = 3001;

const PORT = process.env.PORT || 3000;
const API_PREFIX = process.env.API_PREFIX || "/api/v1";

// 中间件
app.use(
    cors({
        origin: "*",
        credentials: true,
    }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 中间件 - 显示所有请求
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

// 路由
// app.use(`${API_PREFIX}/modules`, moduleRouter, (req, res, next) => {
//     console.log(111, req, res)
//     next();
// });
app.use(`${API_PREFIX}/modules`, moduleRouter);
app.use(`${API_PREFIX}/questions`, questionRouter);
app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/openai`, openaiRoutes);
app.use(`${API_PREFIX}/answer-history`, answerHistoryRoute);

// 测试端点
app.get("/api/v1/test", (req, res) => {
    console.log("✅ /api/v1/test 被调用");
    res.json({
        success: true,
        message: "服务器正常",
        port: PORT,
        time: new Date().toISOString(),
    });
});

// 根路径
app.get("/", (req, res) => {
    res.json({
        message: "API 服务器运行中",
        endpoints: ["/api/v1/test"],
        port: PORT,
    });
});

// // 启动服务器
// app.listen(PORT, 'localhost', () => {
//     console.log('='.repeat(50));
//     console.log(`🚀 服务器运行在端口 ${PORT}`);
//     console.log(`🔗 测试链接: http://localhost:${PORT}/api/v1/test`);
//     console.log('='.repeat(50));
// });

// 启动服务器
async function startServer() {
    try {
        // 测试数据库连接
        const dbConnected = await testConnection();
        if (!dbConnected) {
            console.warn("数据库连接失败，请检查数据库配置");
        }
        app.listen(PORT, () => {
            console.log("=".repeat(50));
            console.log(`🚀 服务器运行在端口 ${PORT}`);
            console.log(`🔗 测试链接: http://localhost:${PORT}/api/v1/test`);
            console.log("=".repeat(50));
        });
    } catch (error) {
        console.error("数据库连接失败：", error);
        process.exit(1);
    }
}

startServer();

// 优雅关闭
process.on("SIGINT", () => {
    console.log("\n🛑 正在关闭服务器...");
    process.exit(0);
});
