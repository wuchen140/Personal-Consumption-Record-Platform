import { Router } from 'express'
import { authController } from '../controllers/authController'
import { authenticate } from '../middleware/auth'

/**
 * 创建认证路由
 * 定义用户注册、登录相关路由
 */
const router = Router()

/**
 * 用户注册
 * POST /api/auth/register
 */
router.post('/register', authController.register)

/**
 * 用户登录
 * POST /api/auth/login
 */
router.post('/login', authController.login)

/**
 * 获取当前用户信息
 * GET /api/auth/me
 * 需要认证
 */
router.get('/me', authenticate, authController.me)

export default router
