/**
 * 全局类型定义
 * 包含用户、消费记录、分类等核心数据类型
 */

// 用户类型
export interface User {
  id: string
  email: string
  name: string
  createdAt?: string
  updatedAt?: string
}

// 消费记录类型
export interface Expense {
  id: string
  userId: string
  amount: number
  category: string
  description: string
  date: string
  createdAt?: string
  updatedAt?: string
}

// 分类类型
export interface Category {
  id: string
  name: string
  icon: string
  color: string
  type: 'expense' | 'income'
}

// 预算类型
export interface Budget {
  id: string
  userId: string
  categoryId: string
  amount: number
  period: 'monthly' | 'yearly'
  startDate: string
  endDate: string
  createdAt?: string
  updatedAt?: string
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// 分页参数类型
export interface PaginationParams {
  page: number
  limit: number
}

// 分页响应类型
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// 登录请求类型
export interface LoginRequest {
  email: string
  password: string
}

// 注册请求类型
export interface RegisterRequest {
  name: string
  email: string
  password: string
}

// 登录响应类型
export interface LoginResponse {
  user: User
  token: string
}
