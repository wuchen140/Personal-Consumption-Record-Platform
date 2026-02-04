import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * 用户类型定义
 */
interface User {
  id: string
  email: string
  name: string
}

/**
 * 认证状态类型定义
 */
interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
}

/**
 * useAuthStore 认证状态管理
 * 使用Zustand管理用户认证状态，支持持久化存储
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      /**
       * 设置用户登录状态
       * @param user - 用户信息对象
       */
      login: (user: User) => {
        set({
          user,
          isAuthenticated: true,
        })
      },

      /**
       * 清除用户登录状态
       */
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        })
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
