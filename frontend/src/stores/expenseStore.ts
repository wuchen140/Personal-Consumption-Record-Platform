import { create } from 'zustand'
import { expenseService, type ExpenseQueryParams } from '../services/expenseService'
import type { Expense, PaginatedResponse } from '../types'

/**
 * 消费记录状态类型定义
 */
interface ExpenseState {
  expenses: Expense[]
  currentExpense: Expense | null
  total: number
  page: number
  limit: number
  totalPages: number
  isLoading: boolean
  error: string | null

  // 获取消费记录列表
  fetchExpenses: (params?: ExpenseQueryParams) => Promise<void>

  // 获取单条消费记录
  fetchExpenseById: (id: string) => Promise<void>

  // 创建消费记录
  createExpense: (data: Partial<Expense>) => Promise<void>

  // 更新消费记录
  updateExpense: (id: string, data: Partial<Expense>) => Promise<void>

  // 删除消费记录
  deleteExpense: (id: string) => Promise<void>

  // 清空当前选中的消费记录
  clearCurrentExpense: () => void

  // 清除错误信息
  clearError: () => void

  // 重置分页状态
  resetPagination: () => void
}

/**
 * useExpenseStore 消费记录状态管理
 * 使用Zustand管理消费记录相关状态
 * 包含消费记录的增删改查、分页、加载状态等功能
 */
export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  currentExpense: null,
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
  isLoading: false,
  error: null,

  /**
   * 获取消费记录列表
   * @param params - 查询参数，支持分页、筛选、排序等
   */
  fetchExpenses: async (params?: ExpenseQueryParams) => {
    set({ isLoading: true, error: null })
    try {
      const response = await expenseService.getExpenses(params)
      if (response.success && response.data) {
        const data = response.data as PaginatedResponse<Expense>
        set({
          expenses: data.items,
          total: data.total,
          page: data.page,
          limit: data.limit,
          totalPages: data.totalPages,
          isLoading: false
        })
      } else {
        set({ error: response.message || '获取消费记录失败', isLoading: false })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '获取消费记录失败，请稍后重试'
      set({ error: message, isLoading: false })
    }
  },

  /**
   * 获取单条消费记录详情
   * @param id - 消费记录ID
   */
  fetchExpenseById: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const response = await expenseService.getExpenseById(id)
      if (response.success && response.data) {
        set({ currentExpense: response.data as Expense, isLoading: false })
      } else {
        set({ error: response.message || '获取消费记录详情失败', isLoading: false })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '获取消费记录详情失败，请稍后重试'
      set({ error: message, isLoading: false })
    }
  },

  /**
   * 创建消费记录
   * @param data - 消费记录数据
   */
  createExpense: async (data: Partial<Expense>) => {
    set({ isLoading: true, error: null })
    try {
      const response = await expenseService.createExpense(data)
      if (response.success && response.data) {
        // 创建成功后刷新列表
        const { page, limit } = get()
        get().fetchExpenses({ page, limit })
      } else {
        set({ error: response.message || '创建消费记录失败', isLoading: false })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '创建消费记录失败，请稍后重试'
      set({ error: message, isLoading: false })
      throw error
    }
  },

  /**
   * 更新消费记录
   * @param id - 消费记录ID
   * @param data - 要更新的数据
   */
  updateExpense: async (id: string, data: Partial<Expense>) => {
    set({ isLoading: true, error: null })
    try {
      const response = await expenseService.updateExpense(id, data)
      if (response.success && response.data) {
        // 更新成功后刷新列表和当前记录
        const { page, limit } = get()
        get().fetchExpenses({ page, limit })
        set({ currentExpense: response.data as Expense, isLoading: false })
      } else {
        set({ error: response.message || '更新消费记录失败', isLoading: false })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '更新消费记录失败，请稍后重试'
      set({ error: message, isLoading: false })
      throw error
    }
  },

  /**
   * 删除消费记录
   * @param id - 消费记录ID
   */
  deleteExpense: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const response = await expenseService.deleteExpense(id)
      if (response.success) {
        // 删除成功后刷新列表
        const { page, limit, expenses } = get()
        // 如果删除的是当前页的最后一条记录且不是第一页，则跳转到前一页
        let newPage = page
        if (expenses.length === 1 && page > 1) {
          newPage = page - 1
          set({ page: newPage })
        }
        get().fetchExpenses({ page: newPage, limit })
      } else {
        set({ error: response.message || '删除消费记录失败', isLoading: false })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除消费记录失败，请稍后重试'
      set({ error: message, isLoading: false })
      throw error
    }
  },

  /**
   * 清空当前选中的消费记录
   */
  clearCurrentExpense: () => set({ currentExpense: null }),

  /**
   * 清除错误信息
   */
  clearError: () => set({ error: null }),

  /**
   * 重置分页状态到第一页
   */
  resetPagination: () => set({ page: 1 })
}))
