import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authService } from '../services/authService'
import type { User, LoginRequest, RegisterRequest, LoginResponse } from '../types'

/**
 * 测试模式开关 - 无需登录即可访问所有页面
 * 在开发测试时使用，上线前请删除
 */
const TEST_MODE = true

/**
 * 认证状态类型定义
 */
interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  setAuth: (user: User, token: string, refreshToken?: string) => void
  login: (credentials: LoginRequest) => Promise<void>
  register: (userData: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
}

/**
 * 测试模式下的模拟用户数据
 */
const TEST_USER: User = {
  id: 'test-user-id',
  username: '测试用户',
  email: 'test@example.com',
  avatar: undefined,
  preferences: {
    currency: 'CNY',
    theme: 'light',
    language: 'zh-CN'
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}

/**
 * useAuthStore 认证状态管理
 * 使用Zustand管理用户认证状态，支持持久化存储
 * 包含登录、注册、登出等认证相关的状态和方法
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      /**
       * 设置认证状态
       * @param user - 用户信息对象
       * @param token - 认证令牌
       * @param refreshToken - 刷新令牌（可选）
       */
      setAuth: (user: User, token: string, refreshToken?: string) => {
        set({ user, token, refreshToken: refreshToken || null, isAuthenticated: true, error: null })
        localStorage.setItem('token', token)
        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken)
        }
      },

      /**
       * 用户登录
       * @param credentials - 登录凭证
       */
      login: async (credentials: LoginRequest) => {
        // 测试模式：跳过API调用
        if (TEST_MODE) {
          console.log('🧪 测试模式：跳过登录API调用')
          set({ isLoading: true })
          await new Promise(resolve => setTimeout(resolve, 500)) // 模拟延迟
          setAuth(TEST_USER, 'test-token', 'test-refresh-token')
          set({ isLoading: false })
          return
        }

        set({ isLoading: true, error: null })
        try {
          const response = await authService.login(credentials)
          if (response.success && response.data) {
            const { user, token, refreshToken } = response.data as LoginResponse
            setAuth(user, token, refreshToken)
          } else {
            set({ error: response.message || '登录失败', isLoading: false })
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : '登录失败，请稍后重试'
          set({ error: message, isLoading: false })
          throw error
        }
      },

      /**
       * 用户注册
       * @param userData - 注册信息
       */
      register: async (userData: RegisterRequest) => {
        // 测试模式：跳过API调用
        if (TEST_MODE) {
          console.log('🧪 测试模式：跳过注册API调用')
          set({ isLoading: true })
          await new Promise(resolve => setTimeout(resolve, 500))
          set({ isLoading: false })
          return
        }

        set({ isLoading: true, error: null })
        try {
          const response = await authService.register(userData)
          if (response.success) {
            set({ isLoading: false })
          } else {
            set({ error: response.message || '注册失败', isLoading: false })
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : '注册失败，请稍后重试'
          set({ error: message, isLoading: false })
          throw error
        }
      },

      /**
       * 用户登出
       * 清除本地认证状态和token
       */
      logout: async () => {
        // 测试模式：跳过API调用
        if (!TEST_MODE) {
          try {
            await authService.logout()
          } catch (error) {
            console.error('登出API调用失败:', error)
          }
        }
        set({ user: null, token: null, refreshToken: null, isAuthenticated: false, error: null })
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
      },

      /**
       * 清除错误信息
       */
      clearError: () => set({ error: null })
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token, 
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated 
      })
    }
  )
)
