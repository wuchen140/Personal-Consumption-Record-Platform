import jwt from 'jsonwebtoken'
import { config } from '../config/config'

/**
 * JWT令牌负载类型
 */
interface TokenPayload {
  id: string
  email?: string
  username?: string
  type?: string
}

/**
 * 令牌过期信息类型
 */
interface TokenExpirationInfo {
  expiresIn: string
  expiresAt: Date
}

/**
 * 令牌工具模块
 * 提供JWT令牌的生成、验证和解码功能
 */
export const tokenUtils = {
  /**
   * 生成访问令牌（Access Token）
   * 用于API请求认证，有效期较短（默认7天）
   * @param payload - 令牌负载，包含用户ID、邮箱等信息
   * @returns 签名的JWT访问令牌字符串
   */
  generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn
    })
  },

  /**
   * 生成刷新令牌（Refresh Token）
   * 用于获取新的访问令牌，有效期较长（默认30天）
   * @param userId - 用户ID
   * @returns 签名的JWT刷新令牌字符串
   */
  generateRefreshToken(userId: string): string {
    return jwt.sign(
      { id: userId, type: 'refresh' },
      config.jwtRefreshSecret,
      { expiresIn: config.jwtRefreshExpiresIn }
    )
  },

  /**
   * 验证访问令牌
   * @param token - 待验证的JWT令牌字符串
   * @returns 解码后的负载或null（验证失败时）
   */
  verifyAccessToken(token: string): TokenPayload | null {
    try {
      return jwt.verify(token, config.jwtSecret) as TokenPayload
    } catch {
      return null
    }
  },

  /**
   * 验证刷新令牌
   * @param token - 待验证的JWT令牌字符串
   * @returns 解码后的负载或null（验证失败时）
   */
  verifyRefreshToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, config.jwtRefreshSecret) as TokenPayload
      if (decoded.type !== 'refresh') {
        return null
      }
      return decoded
    } catch {
      return null
    }
  },

  /**
   * 解码令牌（不验证签名）
   * 仅用于查看令牌内容，不应用于安全验证
   * @param token - 待解码的JWT令牌字符串
   * @returns 解码后的负载或null（解码失败时）
   */
  decodeToken(token: string): TokenPayload | null {
    try {
      return jwt.decode(token) as TokenPayload
    } catch {
      return null
    }
  },

  /**
   * 获取令牌过期信息
   * @param token - JWT令牌字符串
   * @returns 过期时间信息，包含过期时间和剩余时间描述
   */
  getTokenExpiration(token: string): TokenExpirationInfo | null {
    try {
      const decoded = jwt.decode(token) as jwt.JwtPayload
      if (!decoded.exp) {
        return null
      }

      const expiresAt = new Date(decoded.exp * 1000)
      const now = new Date()
      const diffMs = expiresAt.getTime() - now.getTime()
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
      const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

      let expiresIn: string
      if (diffDays > 0) {
        expiresIn = `${diffDays}天`
      } else if (diffHours > 0) {
        expiresIn = `${diffHours}小时`
      } else {
        expiresIn = '即将过期'
      }

      return { expiresIn, expiresAt }
    } catch {
      return null
    }
  },

  /**
   * 检查令牌是否即将过期
   * @param token - JWT令牌字符串
   * @param thresholdHours - 阈值小时数，默认24小时
   * @returns 布尔值，表示是否即将过期
   */
  isTokenExpiringSoon(token: string, thresholdHours: number = 24): boolean {
    try {
      const decoded = jwt.decode(token) as jwt.JwtPayload
      if (!decoded.exp) {
        return true
      }

      const expiresAt = new Date(decoded.exp * 1000)
      const threshold = new Date(Date.now() + thresholdHours * 60 * 60 * 1000)
      return expiresAt < threshold
    } catch {
      return true
    }
  }
}

export default tokenUtils
