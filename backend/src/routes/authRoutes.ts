import { Router } from 'express'
import { authController } from '../controllers/authController'
import { authenticate, verifyRefreshToken } from '../middleware/auth'

/**
 * 创建认证路由
 * 定义用户注册、登录、刷新令牌、更新密码、登出等路由
 */
const router = Router()

/**
 * 用户注册
 * POST /api/auth/register
 * 请求体: { username, email, password }
 */
router.post('/register', authController.register)

/**
 * 用户登录
 * POST /api/auth/login
 * 请求体: { email, password }
 * 响应: { success, data: { user, token, refreshToken, expiresIn }, message, code }
 */
router.post('/login', authController.login)

/**
 * 刷新访问令牌
 * POST /api/auth/refresh-token
 * 请求体: { refreshToken }
 * 响应: { success, data: { token, refreshToken }, message, code }
 */
router.post('/refresh-token', verifyRefreshToken, authController.refreshToken)

/**
 * 获取当前用户信息
 * GET /api/auth/me
 * 请求头: Authorization: Bearer <token>
 * 需要认证
 */
router.get('/me', authenticate, authController.me)

/**
 * 更新用户密码
 * PUT /api/auth/password
 * 请求头: Authorization: Bearer <token>
 * 请求体: { currentPassword, newPassword }
 * 需要认证
 */
router.put('/password', authenticate, authController.updatePassword)

/**
 * 用户登出
 * POST /api/auth/logout
 * 请求头: Authorization: Bearer <token>
 * 需要认证
 * 使refreshToken失效
 */
router.post('/logout', authenticate, authController.logout)

export default router
