const mysql = require("mysql2/promise");
const { connect } = require("node:http2");
require("dotenv").config();

const dbConfig = {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
};

console.log('dbConfig',dbConfig)

// 创建连接池
const pool = mysql.createPool(dbConfig);

// 测试数据库连接
async function testConnection() {
    let connection;
    try {
        connection = await pool.getConnection();
        console.log("数据库连接成功");

        // 查询数据库版本
        const [rows] = await connection.query("SELECT VERSION() AS version");
        console.log(`数据库版本为 ${rows[0].version}`);

        return true;
    } catch (error) {
        console.error("数据库连接失败:", error.message || error);
        return false;
    } finally {
        if(connection) connection.release();
    }
}

module.exports = {
    pool,
    testConnection,
}
