import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuth'

/**
 * Header 头部组件
 * 显示应用标题、用户信息和退出按钮
 */
function Header() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  /**
   * 处理用户退出登录
   */
  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white shadow-md z-50 flex items-center justify-between px-6">
      <h1 className="text-xl font-bold text-gray-800">
        个人消费记录平台
      </h1>
      <div className="flex items-center gap-4">
        <span className="text-gray-600">
          欢迎, {user?.name || '用户'}
        </span>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          退出登录
        </button>
      </div>
    </header>
  )
}

export default Header
