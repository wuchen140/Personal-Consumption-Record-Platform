import mongoose from 'mongoose'
import { config } from '../config/config'
import { logger } from '../utils/logger'

// MongoDB连接选项配置
const mongooseOptions: mongoose.ConnectOptions = {
  // 连接超时设置（毫秒）
  serverSelectionTimeoutMS: 5000,
  // Socket超时设置（毫秒）
  socketTimeoutMS: 45000,
  // 最大连接池大小
  maxPoolSize: 10,
  // 最小连接池大小
  minPoolSize: 2,
  // 连接超时时间（毫秒）
  connectTimeoutMS: 10000,
  // 读取偏好设置
  readPreference: 'primaryPreferred',
  // 写关注级别
  writeConcern: {
    w: 'majority',
    journal: true,
  },
  // 读取关注级别
  readConcern: {
    level: 'majority',
  },
  // 压缩传输
  compression: {
    compressors: ['zlib'],
  },
}

/**
 * 数据库连接状态接口
 */
export interface IDatabaseConnection {
  isConnected: boolean
  connectionId: string | null
  readyState: string
}

/**
 * 连接状态跟踪
 */
let connectionState: IDatabaseConnection = {
  isConnected: false,
  connectionId: null,
  readyState: 'disconnected',
}

/**
 * 连接MongoDB数据库
 * 使用环境变量中的连接字符串，支持副本集和分片集群
 * @returns 数据库连接对象
 */
export async function connectToDatabase(): Promise<mongoose.Connection> {
  // 如果已经连接，则直接返回现有连接
  if (connectionState.isConnected) {
    logger.info('使用现有数据库连接')
    return mongoose.connection
  }

  try {
    // 建立数据库连接
    const conn = await mongoose.connect(
      config.mongoUri,
      mongooseOptions
    )

    // 更新连接状态
    connectionState = {
      isConnected: true,
      connectionId: conn.connection.id,
      readyState: mongoose.connection.readyState.toString(),
    }

    logger.info(`MongoDB连接成功: ${config.mongoUri}`)
    logger.info(`连接ID: ${conn.connection.id}`)

    // 监听连接事件
    setupConnectionListeners()

    return mongoose.connection
  } catch (error) {
    logger.error('MongoDB连接失败:', error)
    connectionState.isConnected = false
    throw error
  }
}

/**
 * 设置数据库连接事件监听器
 * 处理断开连接、重连、错误等情况
 */
function setupConnectionListeners(): void {
  // 连接断开事件
  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB连接已断开')
    connectionState.isConnected = false
    connectionState.readyState = 'disconnected'
  })

  // 重连成功事件
  mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB重新连接成功')
    connectionState.isConnected = true
    connectionState.readyState = mongoose.connection.readyState.toString()
  })

  // 连接错误事件
  mongoose.connection.on('error', (err: Error) => {
    logger.error('MongoDB连接错误:', err)
    connectionState.isConnected = false
  })

  // 打开连接事件
  mongoose.connection.on('open', () => {
    logger.info('MongoDB连接已打开')
    connectionState.readyState = mongoose.connection.readyState.toString()
  })
}

/**
 * 断开数据库连接
 * 优雅地关闭数据库连接
 */
export async function disconnectFromDatabase(): Promise<void> {
  if (!connectionState.isConnected) {
    logger.info('数据库已断开连接，无需重复断开')
    return
  }

  try {
    await mongoose.disconnect()
    connectionState = {
      isConnected: false,
      connectionId: null,
      readyState: 'disconnected',
    }
    logger.info('MongoDB连接已优雅断开')
  } catch (error) {
    logger.error('断开MongoDB连接时出错:', error)
    throw error
  }
}

/**
 * 获取当前数据库连接状态
 * @returns 连接状态对象
 */
export function getConnectionStatus(): IDatabaseConnection {
  return {
    ...connectionState,
    readyState: mongoose.connection.readyState.toString(),
  }
}

/**
 * 获取当前数据库实例
 * @returns Mongoose连接对象
 */
export function getDatabase(): mongoose.Connection {
  return mongoose.connection
}

/**
 * 指数退避重连函数
 * 处理连接失败时的自动重试逻辑
 * @param maxRetries - 最大重试次数
 * @param initialDelay - 初始延迟时间（毫秒）
 * @returns 是否重连成功
 */
export async function reconnectWithBackoff(
  maxRetries: number = 5,
  initialDelay: number = 1000
): Promise<boolean> {
  let retries = 0
  let delay = initialDelay

  while (retries < maxRetries) {
    try {
      await connectToDatabase()
      logger.info(`重连成功，尝试次数: ${retries + 1}`)
      return true
    } catch (error) {
      retries++
      logger.warn(`重连失败，尝试次数: ${retries}/${maxRetries}`)

      if (retries < maxRetries) {
        // 指数退避
        delay *= 2
        // 添加随机抖动
        delay += Math.random() * 100
        logger.info(`${delay.toFixed(0)}ms后进行下一次重连`)
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
    }
  }

  logger.error(`重连失败，已达到最大重试次数: ${maxRetries}`)
  return false
}

/**
 * 执行数据库健康检查
 * 检查数据库连接是否正常
 * @returns 健康状态对象
 */
export async function healthCheck(): Promise<{
  status: 'healthy' | 'unhealthy'
  latency: number
  error?: string
}> {
  const start = Date.now()

  try {
    await mongoose.connection.db?.admin()?.ping()
    const latency = Date.now() - start

    return {
      status: 'healthy',
      latency: latency,
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      latency: Date.now() - start,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 初始化数据库索引
 * 为所有模型创建必要的索引
 */
export async function initializeIndexes(): Promise<void> {
  try {
    // 动态导入模型以避免循环依赖
    const { User } = await import('../models/User')
    const { Expense } = await import('../models/Expense')
    const { Category } = await import('../models/Category')
    const { Tag } = await import('../models/Tag')
    const { Budget } = await import('../models/Budget')

    // 为每个模型创建索引
    await User.createIndexes()
    logger.info('已为User模型创建索引')

    await Expense.createIndexes()
    logger.info('已为Expense模型创建索引')

    await Category.createIndexes()
    logger.info('已为Category模型创建索引')

    await Tag.createIndexes()
    logger.info('已为Tag模型创建索引')

    await Budget.createIndexes()
    logger.info('已为Budget模型创建索引')

    logger.info('数据库索引初始化完成')
  } catch (error) {
    logger.error('初始化数据库索引时出错:', error)
    throw error
  }
}

export default {
  connectToDatabase,
  disconnectFromDatabase,
  getConnectionStatus,
  getDatabase,
  reconnectWithBackoff,
  healthCheck,
  initializeIndexes,
}
