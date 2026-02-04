import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Expenses from './pages/Expenses'
import { useAuthStore } from './hooks/useAuth'

/**
 * ProtectedRoute 路由保护组件
 * 检查用户是否已登录，未登录则跳转到登录页
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore()
  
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
      </Route>
      
      {/* 404重定向 - 所有未匹配的路由都跳转到首页 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
