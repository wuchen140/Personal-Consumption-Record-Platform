import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config/config'
import { User } from '../models/User'

/**
 * 扩展Request接口以包含用户信息
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        name: string
      }
    }
  }
}

/**
 * 认证中间件
 * 验证JWT token并附加用户信息到请求对象
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 从Authorization头部获取token
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: '未提供认证token' })
      return
    }

    const token = authHeader.split(' ')[1]

    // 验证token
    const decoded = jwt.verify(token, config.jwtSecret) as {
      id: string
      email: string
      name: string
    }

    // 获取用户信息
    const user = await User.findById(decoded.id)

    if (!user) {
      res.status(401).json({ success: false, message: '用户不存在' })
      return
    }

    // 附加用户信息到请求对象
    req.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    }

    next()
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ success: false, message: 'Token已过期' })
      return
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ success: false, message: '无效的Token' })
      return
    }

    res.status(500).json({ success: false, message: '认证失败' })
  }
}

export default authenticate
