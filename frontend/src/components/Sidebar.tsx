import { Link, useLocation } from 'react-router-dom'

/**
 * Sidebar 侧边栏组件
 * 提供导航菜单，包含首页、统计、设置等链接
 */
function Sidebar() {
  const location = useLocation()

  /**
   * 判断当前路径是否激活
   */
  const isActive = (path: string) => {
    return location.pathname === path ? 'bg-blue-600' : 'hover:bg-blue-600'
  }

  const menuItems = [
    { path: '/', label: '首页' },
    { path: '/statistics', label: '统计' },
    { path: '/budget', label: '预算' },
    { path: '/settings', label: '设置' },
  ]

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-gray-800 text-white pt-4">
      <nav>
        <ul>
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`block px-6 py-3 ${isActive(item.path)} transition-colors`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
