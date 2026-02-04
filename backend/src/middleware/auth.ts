import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config/config'
import { User } from '../models/User'
import logger from '../utils/logger'

/**
 * 扩展Express Request接口以包含用户信息
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        username: string
      }
      sessionId?: string
    }
  }
}

/**
 * 认证中间件选项
 */
interface AuthMiddlewareOptions {
  requireRefreshToken?: boolean
  allowExpiredToken?: boolean
}

/**
 * 统一API响应接口
 */
interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  code: number
}

/**
 * 认证中间件
 * 验证JWT token并附加用户信息到请求对象
 * 支持会话管理和刷新令牌验证
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
  options: AuthMiddlewareOptions = {}
): Promise<void> => {
  try {
    const { requireRefreshToken = false, allowExpiredToken = false } = options

    // 从Authorization头部获取token
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '未提供认证token',
        code: 401
      }
      res.status(401).json(response)
      return
    }

    const token = authHeader.split(' ')[1]

    // 验证token
    let decoded: jwt.JwtPayload
    try {
      decoded = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        // 如果允许使用过期token，尝试从refresh token获取新token
        if (allowExpiredToken && requireRefreshToken) {
          const response: ApiResponse<null> = {
            success: false,
            data: null,
            message: 'Token已过期，请使用刷新令牌获取新token',
            code: 401
          }
          res.status(401).json(response)
          return
        }

        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: 'Token已过期',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      if (error instanceof jwt.JsonWebTokenError) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '无效的Token',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      throw error
    }

    // 验证用户是否存在
    const user = await User.findById(decoded.id)
    if (!user) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '用户不存在',
        code: 401
      }
      res.status(401).json(response)
      return
    }

    // 验证用户是否被禁用
    // 注意：此处可添加用户状态检查逻辑，如用户被禁用则拒绝访问

    // 附加用户信息到请求对象
    req.user = {
      id: user._id.toString(),
      email: user.email,
      username: user.username
    }

    // 生成会话ID用于追踪
    req.sessionId = `${user._id}-${Date.now()}`

    next()
  } catch (error) {
    logger.error('认证中间件错误:', error)
    const response: ApiResponse<null> = {
      success: false,
      data: null,
      message: '认证失败',
      code: 500
    }
    res.status(500).json(response)
  }
}

/**
 * 可选认证中间件
 * 如果提供了token则验证用户，否则继续但不附加用户信息
 * 适用于公开但可能包含用户特定数据的接口
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next()
      return
    }

    const token = authHeader.split(' ')[1]

    try {
      const decoded = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload
      const user = await User.findById(decoded.id)

      if (user) {
        req.user = {
          id: user._id.toString(),
          email: user.email,
          username: user.username
        }
        req.sessionId = `${user._id}-${Date.now()}`
      }
    } catch {
      // token无效时不报错，静默继续
    }

    next()
  } catch (error) {
    logger.error('可选认证中间件错误:', error)
    next()
  }
}

/**
 * 刷新令牌验证中间件
 * 用于刷新令牌的端点验证
 */
export const verifyRefreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = req.body

    if (!refreshToken) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '未提供刷新令牌',
        code: 400
      }
      res.status(400).json(response)
      return
    }

    // 验证refresh token
    const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret) as { id: string; type: string }

    if (decoded.type !== 'refresh') {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '无效的刷新令牌类型',
        code: 401
      }
      res.status(401).json(response)
      return
    }

    // 验证用户和refresh token是否匹配
    const user = await User.findById(decoded.id)
    if (!user || user.refreshToken !== refreshToken) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '无效或已过期的刷新令牌',
        code: 401
      }
      res.status(401).json(response)
      return
    }

    // 附加用户信息到请求对象
    req.user = {
      id: user._id.toString(),
      email: user.email,
      username: user.username
    }

    next()
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '刷新令牌已过期，请重新登录',
        code: 401
      }
      res.status(401).json(response)
      return
    }

    if (error instanceof jwt.JsonWebTokenError) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '无效的刷新令牌',
        code: 401
      }
      res.status(401).json(response)
      return
    }

    logger.error('刷新令牌验证中间件错误:', error)
    const response: ApiResponse<null> = {
      success: false,
      data: null,
      message: '刷新令牌验证失败',
      code: 500
    }
    res.status(500).json(response)
  }
}

/**
 * 会话管理中间件
 * 记录和管理用户会话信息
 */
export const sessionManager = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 如果有用户信息，更新最后活动时间
    if (req.user) {
      const user = await User.findById(req.user.id)
      if (user) {
        // 此处可以更新用户的最后活动时间用于会话追踪
        logger.info(`用户会话活跃: ${user.email}, 会话ID: ${req.sessionId}`)
      }
    }

    next()
  } catch (error) {
    logger.error('会话管理中间件错误:', error)
    next()
  }
}

export default authenticate
