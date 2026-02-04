import express, { Application, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'

// 路由导入
import authRoutes from './routes/authRoutes'
import expenseRoutes from './routes/expenseRoutes'

// 加载环境变量
dotenv.config()

/**
 * 创建并配置Express应用
 * @returns 配置好的Express应用实例
 */
export const createApp = (): Application => {
  const app = express()

  // 解析JSON请求体
  app.use(express.json())

  // 解析URL编码请求体
  app.use(express.urlencoded({ extended: true }))

  // 配置CORS跨域资源共享
  app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }))

  // 安全中间件
  app.use(helmet())

  // HTTP请求日志
  app.use(morgan('combined'))

  // 健康检查路由
  app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  })

  // API路由配置
  app.use('/api/auth', authRoutes)
  app.use('/api/expenses', expenseRoutes)

  // 404处理
  app.use((req: Request, res: Response) => {
    res.status(404).json({ success: false, message: '资源不存在' })
  })

  // 全局错误处理中间件
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error('错误:', err)
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    })
  })

  return app
}

export default createApp
