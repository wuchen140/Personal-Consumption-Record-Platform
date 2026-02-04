import { Request, Response, NextFunction } from 'express'

/**
 * 统一API响应接口
 */
interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  code: number
}

/**
 * 验证结果类型
 */
interface ValidationResult {
  isValid: boolean
  errors: string[]
}

/**
 * 认证请求体验证规则
 */
export const authValidator = {
  /**
   * 验证注册请求参数
   * 验证用户名、邮箱、密码的格式和强度
   * @param req - Express请求对象
   * @param res - Express响应对象
   * @param next - Express下一个中间件函数
   */
  register: (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const { username, email, password } = req.body
    const errors: string[] = []

    // 验证用户名
    if (!username) {
      errors.push('用户名不能为空')
    } else if (username.length < 2) {
      errors.push('用户名至少需要2个字符')
    } else if (username.length > 30) {
      errors.push('用户名不能超过30个字符')
    }

    // 验证邮箱格式
    if (!email) {
      errors.push('邮箱不能为空')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('请输入有效的邮箱地址')
    }

    // 验证密码强度
    if (!password) {
      errors.push('密码不能为空')
    } else {
      if (password.length < 6) {
        errors.push('密码至少需要6个字符')
      }
      if (!/[A-Z]/.test(password)) {
        errors.push('密码需要包含至少一个大写字母')
      }
      if (!/[a-z]/.test(password)) {
        errors.push('密码需要包含至少一个小写字母')
      }
      if (!/[0-9]/.test(password)) {
        errors.push('密码需要包含至少一个数字')
      }
    }

    if (errors.length > 0) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '输入验证失败',
        code: 400
      }
      res.status(400).json({ ...response, errors })
      return
    }

    next()
  },

  /**
   * 验证登录请求参数
   * 验证邮箱和密码的格式
   * @param req - Express请求对象
   * @param res - Express响应对象
   * @param next - Express下一个中间件函数
   */
  login: (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const { email, password } = req.body
    const errors: string[] = []

    // 验证邮箱格式
    if (!email) {
      errors.push('邮箱不能为空')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('请输入有效的邮箱地址')
    }

    // 验证密码
    if (!password) {
      errors.push('密码不能为空')
    }

    if (errors.length > 0) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '输入验证失败',
        code: 400
      }
      res.status(400).json({ ...response, errors })
      return
    }

    next()
  },

  /**
   * 验证刷新令牌请求参数
   * @param req - Express请求对象
   * @param res - Express响应对象
   * @param next - Express下一个中间件函数
   */
  refreshToken: (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const { refreshToken } = req.body
    const errors: string[] = []

    if (!refreshToken) {
      errors.push('刷新令牌不能为空')
    }

    if (errors.length > 0) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '输入验证失败',
        code: 400
      }
      res.status(400).json({ ...response, errors })
      return
    }

    next()
  },

  /**
   * 验证更新密码请求参数
   * 验证当前密码和新密码的格式
   * @param req - Express请求对象
   * @param res - Express响应对象
   * @param next - Express下一个中间件函数
   */
  updatePassword: (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const { currentPassword, newPassword } = req.body
    const errors: string[] = []

    // 验证当前密码
    if (!currentPassword) {
      errors.push('当前密码不能为空')
    }

    // 验证新密码强度
    if (!newPassword) {
      errors.push('新密码不能为空')
    } else {
      if (newPassword.length < 6) {
        errors.push('新密码至少需要6个字符')
      }
      if (!/[A-Z]/.test(newPassword)) {
        errors.push('新密码需要包含至少一个大写字母')
      }
      if (!/[a-z]/.test(newPassword)) {
        errors.push('新密码需要包含至少一个小写字母')
      }
      if (!/[0-9]/.test(newPassword)) {
        errors.push('新密码需要包含至少一个数字')
      }
    }

    // 检查新旧密码是否相同
    if (currentPassword === newPassword) {
      errors.push('新密码不能与当前密码相同')
    }

    if (errors.length > 0) {
      const response: ApiResponse<null> = {
        success: false,
        data: null,
        message: '输入验证失败',
        code: 400
      }
      res.status(400).json({ ...response, errors })
      return
    }

    next()
  }
}

/**
 * 密码强度验证工具函数
 * @param password - 待验证的密码字符串
 * @returns 验证结果对象，包含是否有效和具体消息
 */
export const validatePasswordStrength = (
  password: string
): { valid: boolean; message: string } => {
  if (!password || password.length < 6) {
    return { valid: false, message: '密码至少需要6个字符' }
  }

  const checks = [
    { condition: /[A-Z]/.test(password), message: '大写字母' },
    { condition: /[a-z]/.test(password), message: '小写字母' },
    { condition: /[0-9]/.test(password), message: '数字' },
    { condition: /[^A-Za-z0-9]/.test(password), message: '特殊字符' }
  ]

  const failedChecks = checks.filter(check => !check.condition)

  if (failedChecks.length > 0) {
    const messages = failedChecks.map(c => c.message).join('、')
    return { valid: false, message: `密码需要包含${messages}` }
  }

  // 检查常见弱密码
  const commonPasswords = [
    'password',
    '123456',
    'qwerty',
    'abc123',
    'password123',
    'admin123'
  ]

  if (commonPasswords.includes(password.toLowerCase())) {
    return { valid: false, message: '密码过于常见，请使用更复杂的密码' }
  }

  return { valid: true, message: '密码强度足够' }
}

/**
 * 邮箱格式验证工具函数
 * @param email - 待验证的邮箱字符串
 * @returns 布尔值，表示邮箱格式是否有效
 */
export const validateEmailFormat = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * 用户名格式验证工具函数
 * @param username - 待验证的用户名字符串
 * @returns 验证结果对象，包含是否有效和具体消息
 */
export const validateUsername = (
  username: string
): { valid: boolean; message: string } => {
  if (!username || username.trim().length === 0) {
    return { valid: false, message: '用户名不能为空' }
  }

  if (username.length < 2) {
    return { valid: false, message: '用户名至少需要2个字符' }
  }

  if (username.length > 30) {
    return { valid: false, message: '用户名不能超过30个字符' }
  }

  // 用户名只能包含字母、数字、下划线
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { valid: false, message: '用户名只能包含字母、数字和下划线' }
  }

  return { valid: true, message: '用户名格式正确' }
}

export default authValidator
