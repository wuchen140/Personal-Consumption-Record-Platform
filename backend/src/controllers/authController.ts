import { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { User } from '../models/User'
import { config } from '../config/config'
import logger from '../utils/logger'

/**
 * 登录请求参数类型
 */
interface LoginRequest {
  email: string
  password: string
}

/**
 * 注册请求参数类型
 */
interface RegisterRequest {
  username: string
  email: string
  password: string
}

/**
 * 统一API响应接口
 * 所有API响应遵循此格式
 */
interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  code: number
}

/**
 * 认证控制器
 * 处理用户注册、登录、获取用户信息、刷新令牌、更新密码等请求
 */
export const authController = {
  /**
   * 用户注册
   * POST /api/auth/register
   * @param req - 请求对象，包含username、email、password
   * @param res - 响应对象，返回用户信息和accessToken
   */
  register: async (
    req: Request<{}, {}, RegisterRequest>,
    res: Response
  ): Promise<void> => {
    try {
      const { username, email, password } = req.body

      // 检查用户是否已存在
      const existingUser = await User.findOne({ email })
      if (existingUser) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '邮箱已被注册',
          code: 400
        }
        res.status(400).json(response)
        return
      }

      // 创建新用户
      const user = await User.create({ username, email, password })

      // 生成accessToken和refreshToken
      const accessToken = jwt.sign(
        { id: user._id, email: user.email, username: user.username },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      )
      const refreshToken = jwt.sign(
        { id: user._id, type: 'refresh' },
        config.jwtRefreshSecret,
        { expiresIn: config.jwtRefreshExpiresIn }
      )

      // 保存refreshToken到用户记录
      user.refreshToken = refreshToken
      await user.save()

      logger.info(`用户注册成功: ${email}`)

      const response: ApiResponse<{ user: { id: string; email: string; username: string }; token: string; refreshToken: string; expiresIn: string }> = {
        success: true,
        data: {
          user: {
            id: user._id.toString(),
            email: user.email,
            username: user.username
          },
          token: accessToken,
          refreshToken,
          expiresIn: config.jwtExpiresIn
        },
        message: '注册成功',
        code: 201
      }

      res.status(201).json(response)
    } catch (error) {
      logger.error('注册失败:', error)
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '注册失败',
        code: 500
      }
      res.status(500).json(response)
    }
  },

  /**
   * 用户登录
   * POST /api/auth/login
   * @param req - 请求对象，包含email、password
   * @param res - 响应对象，返回用户信息、accessToken、refreshToken
   */
  login: async (
    req: Request<{}, {}, LoginRequest>,
    res: Response
  ): Promise<void> => {
    try {
      const { email, password } = req.body

      // 查找用户（包含密码字段）
      const user = await User.findOne({ email }).select('+password')

      if (!user) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '邮箱或密码错误',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      // 验证密码
      const isMatch = await user.comparePassword(password)
      if (!isMatch) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '邮箱或密码错误',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      // 生成accessToken和refreshToken
      const accessToken = jwt.sign(
        { id: user._id, email: user.email, username: user.username },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      )
      const refreshToken = jwt.sign(
        { id: user._id, type: 'refresh' },
        config.jwtRefreshSecret,
        { expiresIn: config.jwtRefreshExpiresIn }
      )

      // 保存refreshToken到用户记录
      user.refreshToken = refreshToken
      await user.save()

      logger.info(`用户登录成功: ${email}`)

      const response: ApiResponse<{ user: { id: string; email: string; username: string }; token: string; refreshToken: string; expiresIn: string }> = {
        success: true,
        data: {
          user: {
            id: user._id.toString(),
            email: user.email,
            username: user.username
          },
          token: accessToken,
          refreshToken,
          expiresIn: config.jwtExpiresIn
        },
        message: '登录成功',
        code: 200
      }

      res.json(response)
    } catch (error) {
      logger.error('登录失败:', error)
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '登录失败',
        code: 500
      }
      res.status(500).json(response)
    }
  },

  /**
   * 获取当前用户信息
   * GET /api/auth/me
   * @param req - 请求对象，包含已认证的用户信息
   * @param res - 响应对象，返回当前用户信息
   */
  me: async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '未认证',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      const user = await User.findById(req.user.id)
      if (!user) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '用户不存在',
          code: 404
        }
        res.status(404).json(response)
        return
      }

      const response: ApiResponse<{ id: string; email: string; username: string; avatar?: string; preferences?: { currency: string; theme: string; language: string } }> = {
        success: true,
        data: {
          id: user._id.toString(),
          email: user.email,
          username: user.username,
          avatar: user.avatar,
          preferences: user.preferences
        },
        code: 200
      }

      res.json(response)
    } catch (error) {
      logger.error('获取用户信息失败:', error)
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '获取用户信息失败',
        code: 500
      }
      res.status(500).json(response)
    }
  },

  /**
   * 刷新访问令牌
   * POST /api/auth/refresh-token
   * @param req - 请求对象，包含refreshToken
   * @param res - 响应对象，返回新的accessToken和refreshToken
   */
  refreshToken: async (
    req: Request<{}, {}, { refreshToken: string }>,
    res: Response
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

      // 验证refreshToken
      const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret) as { id: string; type: string }

      if (decoded.type !== 'refresh') {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '无效的刷新令牌',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      // 查找用户并验证refreshToken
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

      // 生成新的accessToken和refreshToken
      const newAccessToken = jwt.sign(
        { id: user._id, email: user.email, username: user.username },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      )
      const newRefreshToken = jwt.sign(
        { id: user._id, type: 'refresh' },
        config.jwtRefreshSecret,
        { expiresIn: config.jwtRefreshExpiresIn }
      )

      // 更新refreshToken
      user.refreshToken = newRefreshToken
      await user.save()

      logger.info(`令牌刷新成功: ${user.email}`)

      const response: ApiResponse<{ token: string; refreshToken: string }> = {
        success: true,
        data: {
          token: newAccessToken,
          refreshToken: newRefreshToken
        },
        message: '令牌刷新成功',
        code: 200
      }

      res.json(response)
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

      logger.error('刷新令牌失败:', error)
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '刷新令牌失败',
        code: 500
      }
      res.status(500).json(response)
    }
  },

  /**
   * 更新用户密码
   * PUT /api/auth/password
   * @param req - 请求对象，包含currentPassword和newPassword
   * @param res - 响应对象，返回密码更新结果
   */
  updatePassword: async (
    req: Request<{}, {}, { currentPassword: string; newPassword: string }>,
    res: Response
  ): Promise<void> => {
    try {
      if (!req.user) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '未认证',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      const { currentPassword, newPassword } = req.body

      // 查找用户（包含密码字段）
      const user = await User.findById(req.user.id).select('+password')
      if (!user) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '用户不存在',
          code: 404
        }
        res.status(404).json(response)
        return
      }

      // 验证当前密码
      const isMatch = await user.comparePassword(currentPassword)
      if (!isMatch) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '当前密码错误',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      // 更新密码（会自动加密）
      user.password = newPassword
      user.refreshToken = '' // 使所有refreshToken失效，强制重新登录
      await user.save()

      logger.info(`用户密码更新: ${user.email}`)

      const response: ApiResponse<null> = {
        success: true,
        data: null,
        message: '密码更新成功，请重新登录',
        code: 200
      }

      res.json(response)
    } catch (error) {
      logger.error('密码更新失败:', error)
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '密码更新失败',
        code: 500
      }
      res.status(500).json(response)
    }
  },

  /**
   * 用户登出
   * POST /api/auth/logout
   * @param req - 请求对象
   * @param res - 响应对象，返回登出结果
   */
  logout: async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        const response: ApiResponse<null> = {
          success: false,
          data: null,
          message: '未认证',
          code: 401
        }
        res.status(401).json(response)
        return
      }

      // 使refreshToken失效
      const user = await User.findById(req.user.id)
      if (user) {
        user.refreshToken = ''
        await user.save()
      }

      logger.info(`用户登出: ${req.user.email}`)

      const response: ApiResponse<null> = {
        success: true,
        data: null,
        message: '登出成功',
        code: 200
      }

      res.json(response)
    } catch (error) {
      logger.error('登出失败:', error)
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '登出失败',
        code: 500
      }
      res.status(500).json(response)
    }
  }
}

export default authController
