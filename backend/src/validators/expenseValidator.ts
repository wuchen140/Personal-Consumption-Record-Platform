import { body, param, query, ValidationChain } from 'express-validator'

/**
 * 消费记录验证规则
 * 使用 express-validator 对消费记录的创建和更新进行数据验证
 */

/**
 * 创建消费记录的验证规则
 * @returns 验证链数组
 */
export const validateCreateExpense = (): ValidationChain[] => {
  return [
    /**
     * 验证金额 - 必须为正数
     */
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('金额必须大于0'),

    /**
     * 验证分类 - 必填，最大50字符
     */
    body('category')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('分类为必填项')
      .isLength({ min: 1, max: 50 })
      .withMessage('分类名称不能超过50个字符'),

    /**
     * 验证日期 - ISO8601格式
     */
    body('date')
      .optional()
      .isISO8601()
      .withMessage('日期格式无效，应为ISO8601格式'),

    /**
     * 验证描述 - 可选，最大500字符
     */
    body('description')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 500 })
      .withMessage('描述不能超过500个字符'),

    /**
     * 验证标签 - 可选数组，最多10个标签
     */
    body('tags')
      .optional()
      .isArray()
      .withMessage('标签必须为数组格式')
      .custom((tags: string[]) => {
        if (tags.length > 10) {
          throw new Error('标签数量不能超过10个')
        }
        return true
      }),

    /**
     * 验证分类ID - 可选，有效的ObjectId
     */
    body('categoryId')
      .optional()
      .isMongoId()
      .withMessage('分类ID格式无效'),

    /**
     * 验证地点名称 - 可选，最大100字符
     */
    body('location.name')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 100 })
      .withMessage('地点名称不能超过100个字符'),

    /**
     * 验证地点纬度 - 可选，范围-90到90
     */
    body('location.latitude')
      .optional()
      .isFloat({ min: -90, max: 90 })
      .withMessage('纬度必须在-90到90之间'),

    /**
     * 验证地点经度 - 可选，范围-180到180
     */
    body('location.longitude')
      .optional()
      .isFloat({ min: -180, max: 180 })
      .withMessage('经度必须在-180到180之间'),

    /**
     * 验证支付方式 - 可选，最大50字符
     */
    body('paymentMethod')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 50 })
      .withMessage('支付方式不能超过50个字符'),

    /**
     * 验证是否为周期性消费
     */
    body('isRecurring')
      .optional()
      .isBoolean()
      .withMessage('isRecurring必须为布尔值'),

    /**
     * 验证周期性规则频率
     */
    body('recurringRule.frequency')
      .optional()
      .isIn(['daily', 'weekly', 'monthly', 'yearly'])
      .withMessage('周期性频率只能是daily、weekly、monthly或yearly'),

    /**
     * 验证周期性规则结束日期
     */
    body('recurringRule.endDate')
      .optional()
      .isISO8601()
      .withMessage('结束日期格式无效')
      .custom((value: string) => {
        if (value && new Date(value) <= new Date()) {
          throw new Error('结束日期必须晚于当前日期')
        }
        return true
      }),

    /**
     * 验证周期性规则星期几
     */
    body('recurringRule.dayOfWeek')
      .optional()
      .isInt({ min: 0, max: 6 })
      .withMessage('星期几必须在0到6之间'),

    /**
     * 验证周期性规则日期
     */
    body('recurringRule.dayOfMonth')
      .optional()
      .isInt({ min: 1, max: 31 })
      .withMessage('日期必须在1到31之间'),

    /**
     * 验证附件 - 可选字符串数组
     */
    body('attachments')
      .optional()
      .isArray()
      .withMessage('附件必须为数组格式'),

    /**
     * 验证备注 - 可选，最大1000字符
     */
    body('notes')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('备注不能超过1000个字符'),
  ]
}

/**
 * 更新消费记录的验证规则
 * @returns 验证链数组
 */
export const validateUpdateExpense = (): ValidationChain[] => {
  return [
    /**
     * 验证ID参数 - 必须为有效的MongoDB ObjectId
     */
    param('id')
      .isMongoId()
      .withMessage('消费记录ID格式无效'),

    /**
     * 验证金额 - 可选更新，必须为正数
     */
    body('amount')
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage('金额必须大于0'),

    /**
     * 验证分类 - 可选更新
     */
    body('category')
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .withMessage('分类不能为空')
      .isLength({ min: 1, max: 50 })
      .withMessage('分类名称不能超过50个字符'),

    /**
     * 验证日期 - 可选更新
     */
    body('date')
      .optional()
      .isISO8601()
      .withMessage('日期格式无效，应为ISO8601格式'),

    /**
     * 验证描述 - 可选更新
     */
    body('description')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 500 })
      .withMessage('描述不能超过500个字符'),

    /**
     * 验证标签 - 可选更新
     */
    body('tags')
      .optional()
      .isArray()
      .withMessage('标签必须为数组格式')
      .custom((tags: string[]) => {
        if (tags.length > 10) {
          throw new Error('标签数量不能超过10个')
        }
        return true
      }),

    /**
     * 验证分类ID - 可选更新
     */
    body('categoryId')
      .optional()
      .isMongoId()
      .withMessage('分类ID格式无效'),

    /**
     * 验证地点 - 可选更新
     */
    body('location')
      .optional()
      .isObject()
      .withMessage('地点必须为对象格式'),

    /**
     * 验证支付方式 - 可选更新
     */
    body('paymentMethod')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 50 })
      .withMessage('支付方式不能超过50个字符'),

    /**
     * 验证周期性消费 - 可选更新
     */
    body('isRecurring')
      .optional()
      .isBoolean()
      .withMessage('isRecurring必须为布尔值'),

    /**
     * 验证周期性规则 - 可选更新
     */
    body('recurringRule')
      .optional()
      .isObject()
      .withMessage('周期性规则必须为对象格式'),

    /**
     * 验证附件 - 可选更新
     */
    body('attachments')
      .optional()
      .isArray()
      .withMessage('附件必须为数组格式'),

    /**
     * 验证备注 - 可选更新
     */
    body('notes')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('备注不能超过1000个字符'),
  ]
}

/**
 * 查询消费记录列表的验证规则
 * @returns 验证链数组
 */
export const validateQueryExpenses = (): ValidationChain[] => {
  return [
    /**
     * 验证页码 - 默认为1
     */
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('页码必须为正整数')
      .toInt(),

    /**
     * 验证每页数量 - 默认为10，最大100
     */
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('每页数量必须在1到100之间')
      .toInt(),

    /**
     * 验证排序字段
     */
    query('sortBy')
      .optional()
      .isIn(['date', 'amount', 'category', 'createdAt'])
      .withMessage('排序字段只能是date、amount、category或createdAt'),

    /**
     * 验证排序方向
     */
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('排序方向只能是asc或desc'),

    /**
     * 验证开始日期
     */
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('开始日期格式无效'),

    /**
     * 验证结束日期
     */
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('结束日期格式无效')
      .custom((value: string, { req }) => {
        if (value && req.query?.startDate && new Date(value) < new Date(req.query.startDate as string)) {
          throw new Error('结束日期必须晚于开始日期')
        }
        return true
      }),

    /**
     * 验证分类ID
     */
    query('categoryId')
      .optional()
      .isMongoId()
      .withMessage('分类ID格式无效'),

    /**
     * 验证分类名称
     */
    query('category')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 50 })
      .withMessage('分类名称不能超过50个字符'),

    /**
     * 验证最小金额
     */
    query('minAmount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('最小金额必须大于0')
      .toFloat(),

    /**
     * 验证最大金额
     */
    query('maxAmount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('最大金额必须大于0')
      .toFloat()
      .custom((value: string, { req }) => {
        if (value && req.query?.minAmount && parseFloat(value) < parseFloat(req.query.minAmount as string)) {
          throw new Error('最大金额必须大于最小金额')
        }
        return true
      }),

    /**
     * 验证搜索关键词
     */
    query('search')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 100 })
      .withMessage('搜索关键词不能超过100个字符'),
  ]
}

/**
 * 获取单条消费记录的验证规则
 * @returns 验证链数组
 */
export const validateGetExpense = (): ValidationChain[] => {
  return [
    /**
     * 验证ID参数 - 必须为有效的MongoDB ObjectId
     */
    param('id')
      .isMongoId()
      .withMessage('消费记录ID格式无效'),
  ]
}

/**
 * 删除消费记录的验证规则
 * @returns 验证链数组
 */
export const validateDeleteExpense = (): ValidationChain[] => {
  return [
    /**
     * 验证ID参数 - 必须为有效的MongoDB ObjectId
     */
    param('id')
      .isMongoId()
      .withMessage('消费记录ID格式无效'),
  ]
}

/**
 * 批量删除消费记录的验证规则
 * @returns 验证链数组
 */
export const validateBatchDeleteExpenses = (): ValidationChain[] => {
  return [
    /**
     * 验证ID数组 - 必须为非空数组且所有ID都是有效的ObjectId
     */
    body('ids')
      .isArray({ min: 1, max: 100 })
      .withMessage('IDs必须为数组，且数量在1到100之间')
      .custom((ids: string[]) => {
        for (const id of ids) {
          if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            throw new Error(`无效的ID格式: ${id}`)
          }
        }
        return true
      }),
  ]
}

export default {
  validateCreateExpense,
  validateUpdateExpense,
  validateQueryExpenses,
  validateGetExpense,
  validateDeleteExpense,
  validateBatchDeleteExpenses,
}
