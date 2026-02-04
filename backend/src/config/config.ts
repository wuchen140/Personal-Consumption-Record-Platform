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

  // JWT访问令牌密钥
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',

  // JWT访问令牌过期时间
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // JWT刷新令牌密钥
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-token-key-change-in-production',

  // JWT刷新令牌过期时间
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',

  // CORS来源
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',

  // Bcrypt加密强度
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10),

  // 速率限制配置
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15分钟
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10), // 100次请求/窗口

  // 登录速率限制配置
  loginRateLimitWindowMs: parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS || '3600000', 10), // 1小时
  loginRateLimitMax: parseInt(process.env.LOGIN_RATE_LIMIT_MAX || '5', 10), // 5次尝试/小时

  // 日志级别
  logLevel: process.env.LOG_LEVEL || 'info',
}

export default config
