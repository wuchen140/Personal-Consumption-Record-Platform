import { Response } from 'express'
import mongoose from 'mongoose'
import { Expense } from '../models/Expense'
import logger from '../utils/logger'

/**
 * 扩展Express Request接口
 */
interface AuthenticatedRequest extends Express.Request {
  user?: {
    id: string
    email: string
    name: string
  }
}

/**
 * 消费记录控制器
 * 处理消费记录的增删改查请求
 */
export const expenseController = {
  /**
   * 获取消费记录列表
   * GET /api/expenses
   */
  list: async (
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> => {
    try {
      const userId = req.user?.id
      const {
        page = 1,
        limit = 10,
        startDate,
        endDate,
        category,
      } = req.query

      // 构建查询条件
      const query: Record<string, unknown> = { userId: new mongoose.Types.ObjectId(userId) }

      if (startDate && endDate) {
        query.date = {
          $gte: new Date(startDate as string),
          $lte: new Date(endDate as string),
        }
      }

      if (category) {
        query.category = category
      }

      // 计算分页
      const pageNum = Math.max(1, parseInt(page as string, 10))
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10)))
      const skip = (pageNum - 1) * limitNum

      // 查询数据
      const [expenses, total] = await Promise.all([
        Expense.find(query)
          .sort({ date: -1 })
          .skip(skip)
          .limit(limitNum),
        Expense.countDocuments(query),
      ])

      res.json({
        success: true,
        data: {
          items: expenses,
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      })
    } catch (error) {
      logger.error('获取消费记录列表失败:', error)
      res.status(500).json({ success: false, message: '获取列表失败' })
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

      const expense = await Expense.findOne({
        _id: id,
        userId: new mongoose.Types.ObjectId(userId),
      })

      if (!expense) {
        res.status(404).json({ success: false, message: '记录不存在' })
        return
      }

      res.json({
        success: true,
        data: expense,
      })
    } catch (error) {
      logger.error('获取消费记录失败:', error)
      res.status(500).json({ success: false, message: '获取记录失败' })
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
      const { amount, category, description, date } = req.body

      const expense = await Expense.create({
        userId: new mongoose.Types.ObjectId(userId),
        amount,
        category,
        description,
        date: date || new Date(),
      })

      logger.info(`创建消费记录成功: ${userId}`)

      res.status(201).json({
        success: true,
        message: '创建成功',
        data: expense,
      })
    } catch (error) {
      logger.error('创建消费记录失败:', error)
      res.status(500).json({ success: false, message: '创建失败' })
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
      const { amount, category, description, date } = req.body

      const expense = await Expense.findOneAndUpdate(
        {
          _id: id,
          userId: new mongoose.Types.ObjectId(userId),
        },
        { amount, category, description, date },
        { new: true, runValidators: true }
      )

      if (!expense) {
        res.status(404).json({ success: false, message: '记录不存在' })
        return
      }

      res.json({
        success: true,
        message: '更新成功',
        data: expense,
      })
    } catch (error) {
      logger.error('更新消费记录失败:', error)
      res.status(500).json({ success: false, message: '更新失败' })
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

      const expense = await Expense.findOneAndDelete({
        _id: id,
        userId: new mongoose.Types.ObjectId(userId),
      })

      if (!expense) {
        res.status(404).json({ success: false, message: '记录不存在' })
        return
      }

      logger.info(`删除消费记录成功: ${id}`)

      res.json({
        success: true,
        message: '删除成功',
      })
    } catch (error) {
      logger.error('删除消费记录失败:', error)
      res.status(500).json({ success: false, message: '删除失败' })
    }
  },
}

export default expenseController
