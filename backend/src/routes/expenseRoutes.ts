import { Router } from 'express'
import { expenseController } from '../controllers/expenseController'
import { authenticate } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  validateCreateExpense,
  validateUpdateExpense,
  validateQueryExpenses,
  validateGetExpense,
  validateDeleteExpense,
  validateBatchDeleteExpenses,
} from '../validators/expenseValidator'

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
 * 支持分页、筛选、排序和搜索
 *
 * 查询参数:
 * - page: 页码 (默认1)
 * - limit: 每页数量 (默认10, 最大100)
 * - sortBy: 排序字段 (date, amount, category, createdAt)
 * - sortOrder: 排序方向 (asc, desc)
 * - startDate: 开始日期 (ISO8601)
 * - endDate: 结束日期 (ISO8601)
 * - categoryId: 分类ID
 * - category: 分类名称
 * - minAmount: 最小金额
 * - maxAmount: 最大金额
 * - search: 搜索关键词
 */
router.get('/', validateQueryExpenses(), validate, expenseController.list)

/**
 * 获取单条消费记录
 * GET /api/expenses/:id
 */
router.get('/:id', validateGetExpense(), validate, expenseController.get)

/**
 * 获取消费统计信息
 * GET /api/expenses/stats/summary
 *
 * 查询参数:
 * - startDate: 开始日期 (ISO8601)
 * - endDate: 结束日期 (ISO8601)
 */
router.get('/stats/summary', expenseController.getStats)

/**
 * 创建消费记录
 * POST /api/expenses
 *
 * 请求体:
 * - amount: 金额 (必填, 正数)
 * - category: 分类 (必填, 最大50字符)
 * - date: 日期 (可选, ISO8601格式)
 * - description: 描述 (可选, 最大500字符)
 * - tags: 标签数组 (可选, 最多10个)
 * - categoryId: 分类ID (可选)
 * - location: 地点信息 (可选)
 * - paymentMethod: 支付方式 (可选, 最大50字符)
 * - isRecurring: 是否周期性消费 (可选, 布尔值)
 * - recurringRule: 周期性规则 (可选)
 * - attachments: 附件 (可选, 字符串数组)
 * - notes: 备注 (可选, 最大1000字符)
 */
router.post('/', validateCreateExpense(), validate, expenseController.create)

/**
 * 更新消费记录
 * PUT /api/expenses/:id
 *
 * 请求体 (所有字段可选):
 * - amount: 金额 (正数)
 * - category: 分类 (最大50字符)
 * - date: 日期 (ISO8601格式)
 * - description: 描述 (最大500字符)
 * - tags: 标签数组 (最多10个)
 * - categoryId: 分类ID
 * - location: 地点信息
 * - paymentMethod: 支付方式 (最大50字符)
 * - isRecurring: 是否周期性消费
 * - recurringRule: 周期性规则
 * - attachments: 附件
 * - notes: 备注 (最大1000字符)
 */
router.put('/:id', validateUpdateExpense(), validate, expenseController.update)

/**
 * 删除消费记录
 * DELETE /api/expenses/:id
 */
router.delete('/:id', validateDeleteExpense(), validate, expenseController.delete)

/**
 * 批量删除消费记录
 * POST /api/expenses/batch-delete
 *
 * 请求体:
 * - ids: ID数组 (必填, 1-100个ID)
 */
router.post('/batch-delete', validateBatchDeleteExpenses(), validate, expenseController.batchDelete)

export default router
