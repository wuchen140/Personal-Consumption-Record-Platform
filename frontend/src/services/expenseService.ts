import { expenseApi } from '../utils/api'
import type { Expense, PaginationParams } from '../types'

/**
 * 查询参数类型定义
 */
export interface ExpenseQueryParams extends Partial<PaginationParams> {
  startDate?: string
  endDate?: string
  category?: string
  minAmount?: number
  maxAmount?: number
  keyword?: string
}

/**
 * 消费记录服务模块
 * 处理消费记录的增删改查等API调用
 */
export const expenseService = {
  /**
   * 获取消费记录列表
   * @param params - 查询参数，支持分页、日期范围、分类筛选等
   * @returns 分页的消费记录列表
   */
  getExpenses: (params?: ExpenseQueryParams) => expenseApi.list(params),

  /**
   * 获取单条消费记录详情
   * @param id - 消费记录ID
   * @returns 单条消费记录详情
   */
  getExpenseById: (id: string) => expenseApi.get(id),

  /**
   * 创建消费记录
   * @param data - 消费记录数据
   * @returns 创建的消费记录
   */
  createExpense: (data: Partial<Expense>) => expenseApi.create(data),

  /**
   * 更新消费记录
   * @param id - 消费记录ID
   * @param data - 要更新的数据
   * @returns 更新后的消费记录
   */
  updateExpense: (id: string, data: Partial<Expense>) => expenseApi.update(id, data),

  /**
   * 删除消费记录
   * @param id - 消费记录ID
   * @returns 删除操作结果
   */
  deleteExpense: (id: string) => expenseApi.delete(id)
}
