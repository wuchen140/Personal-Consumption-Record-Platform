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
  name: string
  email: string
  password: string
}

/**
 * 认证控制器
 * 处理用户注册、登录、获取用户信息等请求
 */
export const authController = {
  /**
   * 用户注册
   * POST /api/auth/register
   */
  register: async (
    req: Request<{}, {}, RegisterRequest>,
    res: Response
  ): Promise<void> => {
    try {
      const { name, email, password } = req.body

      // 检查用户是否已存在
      const existingUser = await User.findOne({ email })
      if (existingUser) {
        res.status(400).json({ success: false, message: '邮箱已被注册' })
        return
      }

      // 创建新用户
      const user = await User.create({ name, email, password })

      // 生成token
      const token = jwt.sign(
        { id: user._id, email: user.email, name: user.name },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      )

      logger.info(`用户注册成功: ${email}`)

      res.status(201).json({
        success: true,
        message: '注册成功',
        data: {
          user: {
            id: user._id,
            email: user.email,
            name: user.name,
          },
          token,
        },
      })
    } catch (error) {
      logger.error('注册失败:', error)
      res.status(500).json({ success: false, message: '注册失败' })
    }
  },

  /**
   * 用户登录
   * POST /api/auth/login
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
        res.status(401).json({ success: false, message: '邮箱或密码错误' })
        return
      }

      // 验证密码
      const isMatch = await user.comparePassword(password)
      if (!isMatch) {
        res.status(401).json({ success: false, message: '邮箱或密码错误' })
        return
      }

      // 生成token
      const token = jwt.sign(
        { id: user._id, email: user.email, name: user.name },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
      )

      logger.info(`用户登录成功: ${email}`)

      res.json({
        success: true,
        message: '登录成功',
        data: {
          user: {
            id: user._id,
            email: user.email,
            name: user.name,
          },
          token,
        },
      })
    } catch (error) {
      logger.error('登录失败:', error)
      res.status(500).json({ success: false, message: '登录失败' })
    }
  },

  /**
   * 获取当前用户信息
   * GET /api/auth/me
   */
  me: async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: '未认证' })
        return
      }

      const user = await User.findById(req.user.id)
      if (!user) {
        res.status(404).json({ success: false, message: '用户不存在' })
        return
      }

      res.json({
        success: true,
        data: {
          id: user._id,
          email: user.email,
          name: user.name,
        },
      })
    } catch (error) {
      logger.error('获取用户信息失败:', error)
      res.status(500).json({ success: false, message: '获取用户信息失败' })
    }
  },
}

export default authController
