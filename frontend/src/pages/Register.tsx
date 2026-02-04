import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

/**
 * Register 注册页面组件
 * 提供用户注册功能，支持用户名、邮箱、密码注册
 */
function Register() {
  const navigate = useNavigate()
  const { register, isLoading, error, clearError } = useAuthStore()
  
  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [localError, setLocalError] = useState('')

  // 清除错误信息
  useEffect(() => {
    clearError()
  }, [clearError])

  /**
   * 处理输入框变化
   * @param e - 输入事件对象
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setLocalError('')
  }

  /**
   * 处理表单提交
   * @param e - 表单提交事件
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError('')

    // 验证必填字段
    if (!formData.name.trim()) {
      setLocalError('请输入用户名')
      return
    }

    if (!formData.email.trim()) {
      setLocalError('请输入邮箱')
      return
    }

    // 验证密码长度
    if (formData.password.length < 6) {
      setLocalError('密码长度至少为6位')
      return
    }

    // 验证密码一致性
    if (formData.password !== formData.confirmPassword) {
      setLocalError('两次输入的密码不一致')
      return
    }

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })
      // 注册成功后跳转到登录页
      navigate('/login', { 
        state: { message: '注册成功，请登录' }
      })
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : '注册失败，请稍后重试')
    }
  }

  // 显示的错误信息（优先显示本地错误）
  const displayError = localError || error

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">注册</h2>

        {displayError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">用户名</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入用户名"
              required
              disabled={isLoading}
              maxLength={50}
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">邮箱</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入邮箱"
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">密码</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入密码（至少6位）"
              required
              disabled={isLoading}
              minLength={6}
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">确认密码</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请再次输入密码"
              required
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            {isLoading ? '注册中...' : '注册'}
          </button>
        </form>

        <p className="mt-4 text-center text-gray-600">
          已有账号?{' '}
          <Link to="/login" className="text-blue-500 hover:text-blue-600">
            立即登录
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
