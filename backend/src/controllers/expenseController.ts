import { Response, Request } from 'express'
import mongoose from 'mongoose'
import { Expense, IExpense } from '../models/Expense'
import logger from '../utils/logger'

/**
 * 扩展Express Request接口以包含用户信息
 */
interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    name: string
  }
}

/**
 * 统一API响应接口
 */
interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  code?: number
}

/**
 * 分页响应接口
 */
interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

/**
 * 消费记录查询参数接口
 */
interface ExpenseQueryParams {
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  startDate?: string
  endDate?: string
  categoryId?: string
  category?: string
  minAmount?: number
  maxAmount?: number
  search?: string
}

/**
 * 消费记录控制器
 * 处理消费记录的增删改查请求
 */
export const expenseController = {
  /**
   * 获取消费记录列表
   * 支持分页、筛选、排序和搜索功能
   * GET /api/expenses
   */
  list: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id

      /**
       * 解析查询参数
       */
      const params: ExpenseQueryParams = {
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 10,
        sortBy: (req.query.sortBy as string) || 'date',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        categoryId: req.query.categoryId as string,
        category: req.query.category as string,
        minAmount: req.query.minAmount ? parseFloat(req.query.minAmount as string) : undefined,
        maxAmount: req.query.maxAmount ? parseFloat(req.query.maxAmount as string) : undefined,
        search: req.query.search as string,
      }

      /**
       * 构建查询条件
       */
      const query: Record<string, unknown> = {
        userId: new mongoose.Types.ObjectId(userId),
      }

      /**
       * 日期范围筛选
       */
      if (params.startDate || params.endDate) {
        query.date = {}
        if (params.startDate) {
          (query.date as Record<string, unknown>)['$gte'] = new Date(params.startDate)
        }
        if (params.endDate) {
          (query.date as Record<string, unknown>)['$lte'] = new Date(params.endDate)
        }
      }

      /**
       * 分类筛选
       */
      if (params.categoryId) {
        query.categoryId = new mongoose.Types.ObjectId(params.categoryId)
      }

      if (params.category) {
        query.category = params.category
      }

      /**
       * 金额范围筛选
       */
      if (params.minAmount !== undefined || params.maxAmount !== undefined) {
        query.amount = {}
        if (params.minAmount !== undefined) {
          (query.amount as Record<string, unknown>)['$gte'] = params.minAmount
        }
        if (params.maxAmount !== undefined) {
          (query.amount as Record<string, unknown>)['$lte'] = params.maxAmount
        }
      }

      /**
       * 关键词搜索（使用文本索引）
       */
      if (params.search) {
        query.$text = { $search: params.search }
      }

      /**
       * 计算分页
       */
      const pageNum = Math.max(1, params.page || 1)
      const limitNum = Math.min(100, Math.max(1, params.limit || 10))
      const skip = (pageNum - 1) * limitNum

      /**
       * 构建排序对象
       */
      const sortOrder = params.sortOrder === 'asc' ? 1 : -1
      const sort: { [key: string]: 1 | -1 } = {}

      switch (params.sortBy) {
        case 'date':
          sort.date = sortOrder
          break
        case 'amount':
          sort.amount = sortOrder
          break
        case 'category':
          sort.category = sortOrder
          break
        case 'createdAt':
          sort.createdAt = sortOrder
          break
        default:
          sort.date = -1
      }

      /**
       * 并行执行查询和数据统计
       */
      const [expenses, total] = await Promise.all([
        Expense.find(query)
          .sort(sort)
          .skip(skip)
          .limit(limitNum)
          .lean() as Promise<IExpense[]>,
        Expense.countDocuments(query),
      ])

      /**
       * 响应数据
       */
      const response: PaginatedResponse<IExpense> = {
        success: true,
        data: expenses,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      }

      logger.info(`获取消费记录列表成功: 用户=${userId}, 页码=${pageNum}, 数量=${expenses.length}`)

      res.json(response)
    } catch (error) {
      logger.error('获取消费记录列表失败:', error)
      res.status(500).json({
        success: false,
        message: '获取列表失败',
        code: 500,
      } as ApiResponse<null>)
    }
  },

  /**
   * 获取单条消费记录
   * GET /api/expenses/:id
   */
  get: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id
      const { id } = req.params

      /**
       * 验证ObjectId格式
       */
      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          message: '消费记录ID格式无效',
          code: 400,
        } as ApiResponse<null>)
        return
      }

      const expense = await Expense.findOne({
        _id: id,
        userId: new mongoose.Types.ObjectId(userId),
      }).lean()

      if (!expense) {
        res.status(404).json({
          success: false,
          message: '记录不存在',
          code: 404,
        } as ApiResponse<null>)
        return
      }

      logger.info(`获取消费记录成功: 用户=${userId}, 记录ID=${id}`)

      res.json({
        success: true,
        data: expense,
        message: '获取成功',
      } as ApiResponse<IExpense>)
    } catch (error) {
      logger.error('获取消费记录失败:', error)
      res.status(500).json({
        success: false,
        message: '获取记录失败',
        code: 500,
      } as ApiResponse<null>)
    }
  },

  /**
   * 创建消费记录
   * POST /api/expenses
   */
  create: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id

      /**
       * 构建创建数据
       */
      const expenseData = {
        ...req.body,
        userId: new mongoose.Types.ObjectId(userId),
        date: req.body.date ? new Date(req.body.date) : new Date(),
      }

      /**
       * 创建消费记录
       */
      const expense = await Expense.create(expenseData)

      logger.info(`创建消费记录成功: 用户=${userId}, 记录ID=${expense._id}, 金额=${expense.amount}`)

      res.status(201).json({
        success: true,
        data: expense,
        message: '创建成功',
        code: 201,
      } as ApiResponse<IExpense>)
    } catch (error) {
      logger.error('创建消费记录失败:', error)
      res.status(500).json({
        success: false,
        message: '创建失败',
        code: 500,
      } as ApiResponse<null>)
    }
  },

  /**
   * 更新消费记录
   * PUT /api/expenses/:id
   */
  update: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id
      const { id } = req.params

      /**
       * 验证ObjectId格式
       */
      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          message: '消费记录ID格式无效',
          code: 400,
        } as ApiResponse<null>)
        return
      }

      /**
       * 构建更新数据
       */
      const updateData: Record<string, unknown> = {}

      /**
       * 处理可选更新字段
       */
      if (req.body.amount !== undefined) {
        updateData.amount = req.body.amount
      }
      if (req.body.category !== undefined) {
        updateData.category = req.body.category
      }
      if (req.body.description !== undefined) {
        updateData.description = req.body.description
      }
      if (req.body.date !== undefined) {
        updateData.date = new Date(req.body.date)
      }
      if (req.body.tags !== undefined) {
        updateData.tags = req.body.tags
      }
      if (req.body.categoryId !== undefined) {
        updateData.categoryId = new mongoose.Types.ObjectId(req.body.categoryId)
      }
      if (req.body.location !== undefined) {
        updateData.location = req.body.location
      }
      if (req.body.paymentMethod !== undefined) {
        updateData.paymentMethod = req.body.paymentMethod
      }
      if (req.body.isRecurring !== undefined) {
        updateData.isRecurring = req.body.isRecurring
      }
      if (req.body.recurringRule !== undefined) {
        updateData.recurringRule = req.body.recurringRule
      }
      if (req.body.attachments !== undefined) {
        updateData.attachments = req.body.attachments
      }
      if (req.body.notes !== undefined) {
        updateData.notes = req.body.notes
      }

      /**
       * 执行更新操作
       */
      const expense = await Expense.findOneAndUpdate(
        {
          _id: id,
          userId: new mongoose.Types.ObjectId(userId),
        },
        updateData,
        { new: true, runValidators: true }
      ).lean()

      if (!expense) {
        res.status(404).json({
          success: false,
          message: '记录不存在',
          code: 404,
        } as ApiResponse<null>)
        return
      }

      logger.info(`更新消费记录成功: 用户=${userId}, 记录ID=${id}`)

      res.json({
        success: true,
        data: expense,
        message: '更新成功',
      } as ApiResponse<IExpense>)
    } catch (error) {
      logger.error('更新消费记录失败:', error)
      res.status(500).json({
        success: false,
        message: '更新失败',
        code: 500,
      } as ApiResponse<null>)
    }
  },

  /**
   * 删除消费记录
   * DELETE /api/expenses/:id
   */
  delete: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id
      const { id } = req.params

      /**
       * 验证ObjectId格式
       */
      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          message: '消费记录ID格式无效',
          code: 400,
        } as ApiResponse<null>)
        return
      }

      /**
       * 执行删除操作
       */
      const expense = await Expense.findOneAndDelete({
        _id: id,
        userId: new mongoose.Types.ObjectId(userId),
      })

      if (!expense) {
        res.status(404).json({
          success: false,
          message: '记录不存在',
          code: 404,
        } as ApiResponse<null>)
        return
      }

      logger.info(`删除消费记录成功: 用户=${userId}, 记录ID=${id}`)

      res.json({
        success: true,
        message: '删除成功',
      } as ApiResponse<null>)
    } catch (error) {
      logger.error('删除消费记录失败:', error)
      res.status(500).json({
        success: false,
        message: '删除失败',
        code: 500,
      } as ApiResponse<null>)
    }
  },

  /**
   * 批量删除消费记录
   * POST /api/expenses/batch-delete
   */
  batchDelete: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id
      const { ids } = req.body

      /**
       * 验证IDs数组
       */
      if (!Array.isArray(ids) || ids.length === 0) {
        res.status(400).json({
          success: false,
          message: '请提供有效的ID数组',
          code: 400,
        } as ApiResponse<null>)
        return
      }

      /**
       * 验证所有ObjectId格式
       */
      const validIds = ids.filter((id: string) => mongoose.Types.ObjectId.isValid(id))

      if (validIds.length === 0) {
        res.status(400).json({
          success: false,
          message: '所有ID格式均无效',
          code: 400,
        } as ApiResponse<null>)
        return
      }

      /**
       * 执行批量删除
       */
      const deleteResult = await Expense.deleteMany({
        _id: { $in: validIds },
        userId: new mongoose.Types.ObjectId(userId),
      })

      logger.info(`批量删除消费记录成功: 用户=${userId}, 请求数量=${ids.length}, 删除数量=${deleteResult.deletedCount}`)

      res.json({
        success: true,
        message: `成功删除 ${deleteResult.deletedCount} 条记录`,
        data: {
          deletedCount: deleteResult.deletedCount,
          requestedCount: ids.length,
        },
      } as ApiResponse<{ deletedCount: number; requestedCount: number }>)
    } catch (error) {
      logger.error('批量删除消费记录失败:', error)
      res.status(500).json({
        success: false,
        message: '批量删除失败',
        code: 500,
      } as ApiResponse<null>)
    }
  },

  /**
   * 获取消费统计信息
   * GET /api/expenses/stats/summary
   */
  getStats: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id

      const { startDate, endDate } = req.query

      /**
       * 构建日期范围查询
       */
      const dateMatch: Record<string, unknown> = {
        userId: new mongoose.Types.ObjectId(userId),
      }

      if (startDate || endDate) {
        dateMatch.date = {}
        if (startDate) {
          (dateMatch.date as Record<string, unknown>)['$gte'] = new Date(startDate as string)
        }
        if (endDate) {
          (dateMatch.date as Record<string, unknown>)['$lte'] = new Date(endDate as string)
        }
      }

      /**
       * 执行聚合统计
       */
      const [totalStats, categoryStats, dailyStats] = await Promise.all([
        /**
         * 总消费统计
         */
        Expense.aggregate([
          { $match: dateMatch },
          {
            $group: {
              _id: null,
              totalAmount: { $sum: '$amount' },
              count: { $sum: 1 },
              avgAmount: { $avg: '$amount' },
              maxAmount: { $max: '$amount' },
              minAmount: { $min: '$amount' },
            },
          },
        ]),

        /**
         * 分类消费统计
         */
        Expense.aggregate([
          { $match: dateMatch },
          {
            $group: {
              _id: '$category',
              totalAmount: { $sum: '$amount' },
              count: { $sum: 1 },
            },
          },
          { $sort: { totalAmount: -1 } },
          { $limit: 10 },
        ]),

        /**
         * 每日消费统计
         */
        Expense.aggregate([
          { $match: dateMatch },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$date' },
              },
              totalAmount: { $sum: '$amount' },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
      ])

      const responseData = {
        total: totalStats[0] || {
          totalAmount: 0,
          count: 0,
          avgAmount: 0,
          maxAmount: 0,
          minAmount: 0,
        },
        byCategory: categoryStats,
        dailyTrend: dailyStats,
      }

      logger.info(`获取消费统计成功: 用户=${userId}`)

      res.json({
        success: true,
        data: responseData,
        message: '获取统计成功',
      } as ApiResponse<typeof responseData>)
    } catch (error) {
      logger.error('获取消费统计失败:', error)
      res.status(500).json({
        success: false,
        message: '获取统计失败',
        code: 500,
      } as ApiResponse<null>)
    }
  },
}

export default expenseController
