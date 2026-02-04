import { authApi } from '../utils/api'
import type { LoginRequest, RegisterRequest, User } from '../types'

/**
 * 认证服务模块
 * 处理用户登录、注册、登出等认证相关API调用
 */
export const authService = {
  /**
   * 用户登录
   * @param credentials - 登录凭证，包含邮箱和密码
   * @returns 包含用户信息和token的响应
   */
  login: (credentials: LoginRequest) => authApi.login(credentials),

  /**
   * 用户注册
   * @param userData - 用户注册信息，包含用户名、邮箱和密码
   * @returns 注册结果响应
   */
  register: (userData: RegisterRequest) => authApi.register(userData),

  /**
   * 获取当前用户信息
   * @returns 当前登录用户的详细信息
   */
  getMe: () => authApi.me(),

  /**
   * 用户登出
   * @returns 登出结果响应
   */
  logout: async () => {
    try {
      await authApi.me()
    } catch {
      // 登出接口调用失败时仍清除本地状态
    }
  }
}
