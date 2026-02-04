import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Expenses from './pages/Expenses'
import Categories from './pages/Categories'
import { useAuthStore } from './stores/authStore'

/**
 * 测试模式开关 - 无需登录即可访问所有页面
 * 在开发测试时使用，上线前请删除
 */
const TEST_MODE = true

/**
 * ProtectedRoute 路由保护组件
 * 检查用户是否已登录，未登录则跳转到登录页
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, setAuth, user } = useAuthStore()
  
  // 测试模式：自动登录模拟用户
  if (TEST_MODE && !isAuthenticated) {
    console.log('🧪 测试模式：自动登录模拟用户')
    // 设置模拟用户数据
    setAuth({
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
    }, 'test-token')
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

/**
 * App 主应用组件
 * 配置所有路由规则，包括公开路由和受保护的路由
 */
function App() {
  return (
    <Routes>
      {/* 测试模式：所有页面都无需登录 */}
      {TEST_MODE ? (
        <>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="categories" element={<Categories />} />
          </Route>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      ) : (
        <>
          {/* 公开路由 - 无需登录即可访问 */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* 受保护的路由 - 需要登录才能访问 */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* 首页 */}
            <Route index element={<Home />} />
            
            {/* 仪表盘页面 */}
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* 消费记录页面 */}
            <Route path="expenses" element={<Expenses />} />
            
            {/* 分类管理页面 */}
            <Route path="categories" element={<Categories />} />
          </Route>
          
          {/* 404重定向 - 所有未匹配的路由都跳转到首页 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      )}
    </Routes>
  )
}

export default App
