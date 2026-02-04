/**
 * 应用配置
 * 读取环境变量并提供类型安全的配置访问
 */
export const config = {
  // 服务器端口
  port: parseInt(process.env.PORT || '3000', 10),

  // Node环境
  nodeEnv: process.env.NODE_ENV || 'development',

  // MongoDB连接字符串
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker',

  // JWT密钥
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',

  // JWT过期时间
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // CORS来源
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
}

export default config
