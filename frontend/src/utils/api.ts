import axios from 'axios'
import type { ApiResponse, LoginRequest, RegisterRequest, LoginResponse, Expense } from '../types'

/**
 * API基础配置
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

/**
 * 创建Axios实例
 * 配置请求拦截器和响应拦截器
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器 - 添加认证token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理错误响应
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

/**
 * 认证相关API
 */
export const authApi = {
  /**
   * 用户登录
   */
  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await api.post('/auth/login', data)
    return response.data
  },

  /**
   * 用户注册
   */
  register: async (data: RegisterRequest): Promise<ApiResponse<void>> => {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  /**
   * 获取当前用户信息
   */
  me: async (): Promise<ApiResponse<import('../types').User>> => {
    const response = await api.get('/auth/me')
    return response.data
  },
}

/**
 * 消费记录相关API
 */
export const expenseApi = {
  /**
   * 获取消费记录列表
   */
  list: async (params?: {
    page?: number
    limit?: number
    startDate?: string
    endDate?: string
    category?: string
  }): Promise<ApiResponse<import('../types').PaginatedResponse<Expense>>> => {
    const response = await api.get('/expenses', { params })
    return response.data
  },

  /**
   * 获取单条消费记录
   */
  get: async (id: string): Promise<ApiResponse<Expense>> => {
    const response = await api.get(`/expenses/${id}`)
    return response.data
  },

  /**
   * 创建消费记录
   */
  create: async (data: Partial<Expense>): Promise<ApiResponse<Expense>> => {
    const response = await api.post('/expenses', data)
    return response.data
  },

  /**
   * 更新消费记录
   */
  update: async (id: string, data: Partial<Expense>): Promise<ApiResponse<Expense>> => {
    const response = await api.put(`/expenses/${id}`, data)
    return response.data
  },

  /**
   * 删除消费记录
   */
  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/expenses/${id}`)
    return response.data
  },
}

export default api
