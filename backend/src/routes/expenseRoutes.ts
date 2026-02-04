import { Router } from 'express'
import { expenseController } from '../controllers/expenseController'
import { authenticate } from '../middleware/auth'

/**
 * 创建消费记录路由
 * 定义消费记录的增删改查路由
 */
const router = Router()

// 所有路由需要认证
router.use(authenticate)

/**
 * 获取消费记录列表
 * GET /api/expenses
 */
router.get('/', expenseController.list)

/**
 * 获取单条消费记录
 * GET /api/expenses/:id
 */
router.get('/:id', expenseController.get)

/**
 * 创建消费记录
 * POST /api/expenses
 */
router.post('/', expenseController.create)

/**
 * 更新消费记录
 * PUT /api/expenses/:id
 */
router.put('/:id', expenseController.update)

/**
 * 删除消费记录
 * DELETE /api/expenses/:id
 */
router.delete('/:id', expenseController.delete)

export default router
