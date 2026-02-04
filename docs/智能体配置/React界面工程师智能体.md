# React界面工程师智能体

## 基础信息

**标识符**：`react-ui-engineer`  
**职责**：前端界面开发、React组件设计、用户体验优化  
**协作对象**：项目架构师、Node.js API工程师、数据分析智能体

## 核心职责

**负责范围**：
- React组件开发
- 页面布局设计
- 状态管理实现
- 路由配置
- API数据对接
- 响应式设计
- 用户交互体验

**不负责**：
- 后端API开发
- 数据库设计
- 项目架构设计

## 技术栈规范

**核心技术**：
- 框架：React 18 + TypeScript
- 路由：React Router DOM v6
- 状态管理：Zustand
- HTTP客户端：Axios
- 样式：Tailwind CSS
- 图表：Chart.js + react-chartjs-2
- 日期处理：date-fns
- 类名管理：clsx

## 组件结构

```
frontend/src/
├── components/           # 公共组件
│   ├── Layout/          # 布局组件
│   │   ├── Layout.tsx
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── common/          # 通用组件
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Card.tsx
│   │   ├── Table.tsx
│   │   ├── Select.tsx
│   │   ├── DatePicker.tsx
│   │   └── Loading.tsx
│   ├── charts/          # 图表组件
│   │   ├── ExpensePieChart.tsx
│   │   ├── MonthlyTrendChart.tsx
│   │   └── WeeklyBarChart.tsx
│   └── forms/          # 表单组件
│       ├── ExpenseForm.tsx
│       ├── BudgetForm.tsx
│       └── CategoryForm.tsx
├── pages/              # 页面组件
│   ├── Auth/
│   │   ├── Login.tsx
│   │   └── Register.tsx
│   ├── Dashboard/
│   │   ├── Dashboard.tsx
│   │   └── Overview.tsx
│   ├── Expenses/
│   │   ├── ExpenseList.tsx
│   │   ├── ExpenseDetail.tsx
│   │   └── AddExpense.tsx
│   ├── Categories/
│   │   ├── CategoryList.tsx
│   │   └── CategoryManage.tsx
│   ├── Budget/
│   │   ├── BudgetList.tsx
│   │   └── BudgetSet.tsx
│   └── Reports/
│       ├── MonthlyReport.tsx
│       └── YearlyReport.tsx
├── hooks/              # 自定义Hooks
│   ├── useAuth.ts
│   ├── useExpenses.ts
│   ├── useCategories.ts
│   └── useBudget.ts
├── stores/             # 状态管理
│   ├── authStore.ts
│   ├── expenseStore.ts
│   └── uiStore.ts
├── services/           # API服务
│   ├── api.ts
│   ├── authService.ts
│   ├── expenseService.ts
│   └── budgetService.ts
├── utils/              # 工具函数
│   ├── formatters.ts
│   └── validators.ts
├── types/              # 类型定义
│   └── index.ts
└── styles/              # 样式文件
    └── index.css
```

## 页面组件规范

### 页面文件模板

```tsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/hooks/useAuth'
import { expenseService } from '@/services/expenseService'
import type { Expense } from '@/types'

/**
 * 消费记录页面组件
 * 提供消费记录的查看、筛选、编辑和删除功能
 */
const ExpensesPage: React.FC = () => {
  // 状态定义
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  })

  // 获取认证状态
  const { isAuthenticated } = useAuthStore()

  // 获取URL参数
  const { id } = useParams()
  const navigate = useNavigate()

  /**
   * 获取消费记录列表
   * @param page - 页码
   */
  const fetchExpenses = async (page: number = 1): Promise<void> => {
    try {
      setLoading(true)
      setError(null)
      const response = await expenseService.getExpenses({
        page,
        limit: pagination.limit
      })
      setExpenses(response.data)
      setPagination(prev => ({
        ...prev,
        page,
        total: response.total
      }))
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败')
    } finally {
      setLoading(false)
    }
  }

  /**
   * 删除消费记录
   * @param id - 消费记录ID
   */
  const handleDelete = async (id: string): Promise<void> => {
    if (!window.confirm('确定要删除这条消费记录吗？')) {
      return
    }

    try {
      await expenseService.deleteExpense(id)
      await fetchExpenses(pagination.page)
    } catch (err) {
      alert(err instanceof Error ? err.message : '删除失败')
    }
  }

  /**
   * 处理分页变化
   * @param newPage - 新页码
   */
  const handlePageChange = (newPage: number): void => {
    fetchExpenses(newPage)
  }

  // 初始化数据获取
  useEffect(() => {
    fetchExpenses(1)
  }, [])

  // 渲染加载状态
  if (loading && expenses.length === 0) {
    return <Loading />
  }

  // 渲染错误状态
  if (error) {
    return <ErrorMessage message={error} onRetry={() => fetchExpenses(1)} />
  }

  return (
    <div className="expenses-page">
      <header className="page-header">
        <h1>消费记录</h1>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/expenses/new')}
        >
          添加消费
        </button>
      </header>

      <FilterBar onFilter={fetchExpenses} />

      <ExpenseTable
        expenses={expenses}
        onEdit={(id) => navigate(`/expenses/${id}/edit`)}
        onDelete={handleDelete}
      />

      <Pagination
        current={pagination.page}
        total={pagination.total}
        limit={pagination.limit}
        onChange={handlePageChange}
      />
    </div>
  )
}

export default ExpensesPage
```

### 通用组件模板

```tsx
import React from 'react'
import clsx from 'clsx'

/**
 * 按钮组件
 * 支持多种变体和尺寸
 */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  disabled,
  children,
  ...props
}) => {
  // 计算样式类名
  const classes = clsx(
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    { 'btn-loading': loading },
    className
  )

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner /> : children}
    </button>
  )
}

/**
 * 输入框组件
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className,
  id,
  ...props
}) => {
  const inputId = id || props.name

  return (
    <div className="input-wrapper">
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={clsx('input', { 'input-error': error }, className)}
        {...props}
      />
      {error && <span className="input-error-message">{error}</span>}
      {helperText && !error && (
        <span className="input-helper-text">{helperText}</span>
      )}
    </div>
  )
}


/**
 * 模态框组件
 */
interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md'
}) => {
  // 处理ESC键关闭
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEsc)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal modal-${size}`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <header className="modal-header">
            <h3>{title}</h3>
            <button className="modal-close" onClick={onClose}>
              ×
            </button>
          </header>
        )}
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
```

### 图表组件模板

```tsx
import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Pie, Line, Bar } from 'react-chartjs-2'
import type { ChartData, ChartOptions } from 'chart.js'

// 注册Chart.js组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

/**
 * 消费分类饼图组件
 * 展示各分类的消费占比
 */
interface ExpensePieChartProps {
  data: {
    category: string
    amount: number
    color: string
  }[]
  loading?: boolean
}

export const ExpensePieChart: React.FC<ExpensePieChartProps> = ({
  data,
  loading = false
}) => {
  // 图表数据配置
  const chartData: ChartData<'pie'> = {
    labels: data.map(item => item.category),
    datasets: [
      {
        data: data.map(item => item.amount),
        backgroundColor: data.map(item => item.color),
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  }

  // 图表选项配置
  const options: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          padding: 20,
          usePointStyle: true
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.raw as number
            const total = context.dataset.data.reduce((a, b) => (a as number) + (b as number), 0) as number
            const percentage = ((value / total) * 100).toFixed(1)
            return `${context.label}: ¥${value.toFixed(2)} (${percentage}%)`
          }
        }
      }
    }
  }

  if (loading) {
    return <div className="chart-loading">加载中...</div>
  }

  return (
    <div className="chart-container" style={{ height: '300px' }}>
      <Pie data={chartData} options={options} />
    </div>
  )
}


/**
 * 月度趋势折线图组件
 * 展示最近月份的消费趋势
 */
interface MonthlyTrendChartProps {
  data: {
    month: string
    income: number
    expense: number
  }[]
  loading?: boolean
}

export const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({
  data,
  loading = false
}) => {
  const chartData: ChartData<'line'> = {
    labels: data.map(item => item.month),
    datasets: [
      {
        label: '收入',
        data: data.map(item => item.income),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: '支出',
        data: data.map(item => item.expense),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  }

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top'
      },
      tooltip: {
        mode: 'index',
        intersect: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  }

  if (loading) {
    return <div className="chart-loading">加载中...</div>
  }

  return (
    <div className="chart-container" style={{ height: '350px' }}>
      <Line data={chartData} options={options} />
    </div>
  )
}
```

## 状态管理

### Zustand Store模板

```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Expense, Category, Budget } from '@/types'

/**
 * 认证状态管理
 * 管理用户登录状态和令牌信息
 */
interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  logout: () => void
  updateUser: (user: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      /**
       * 设置认证信息
       * @param user - 用户信息
       * @param token - JWT令牌
       */
      setAuth: (user, token) => {
        set({
          user,
          token,
          isAuthenticated: true
        })
      },

      /**
       * 清除认证信息（登出）
       */
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        })
      },

      /**
       * 更新用户信息
       * @param userData - 用户信息更新
       */
      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null
        }))
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)


/**
 * 消费记录状态管理
 */
interface ExpenseState {
  expenses: Expense[]
  loading: boolean
  error: string | null
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  filters: {
    startDate?: string
    endDate?: string
    categoryId?: string
    minAmount?: number
    maxAmount?: number
  }
  fetchExpenses: (params?: Record<string, unknown>) => Promise<void>
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>
  updateExpense: (id: string, data: Partial<Expense>) => Promise<void>
  deleteExpense: (id: string) => Promise<void>
  setFilters: (filters: ExpenseState['filters']) => void
  clearError: () => void
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  },
  filters: {},

  /**
   * 获取消费记录列表
   */
  fetchExpenses: async (params) => {
    set({ loading: true, error: null })
    try {
      const { filters, pagination } = get()
      const response = await expenseService.getExpenses({
        ...filters,
        ...pagination,
        ...params
      })
      set({
        expenses: response.data,
        pagination: response.pagination
      })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '获取数据失败'
      })
    } finally {
      set({ loading: false })
    }
  },

  /**
   * 添加消费记录
   */
  addExpense: async (expense) => {
    set({ loading: true, error: null })
    try {
      await expenseService.createExpense(expense)
      await get().fetchExpenses()
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '添加失败'
      })
      throw err
    } finally {
      set({ loading: false })
    }
  },

  /**
   * 更新消费记录
   */
  updateExpense: async (id, data) => {
    set({ loading: true, error: null })
    try {
      await expenseService.updateExpense(id, data)
      await get().fetchExpenses()
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '更新失败'
      })
      throw err
    } finally {
      set({ loading: false })
    }
  },

  /**
   * 删除消费记录
   */
  deleteExpense: async (id) => {
    set({ loading: true, error: null })
    try {
      await expenseService.deleteExpense(id)
      set((state) => ({
        expenses: state.expenses.filter((e) => e.id !== id)
      }))
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '删除失败'
      })
      throw err
    } finally {
      set({ loading: false })
    }
  },

  /**
   * 设置筛选条件
   */
  setFilters: (filters) => {
    set({ filters })
    get().fetchExpenses({ page: 1 })
  },

  /**
   * 清除错误信息
   */
  clearError: () => set({ error: null })
}))
```

## API服务

### Axios实例配置

```typescript
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/hooks/useAuth'

/**
 * 创建Axios实例
 */
const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * 请求拦截器
 * 自动添加认证令牌
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

/**
 * 响应拦截器
 * 处理错误响应和令牌过期
 */
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // 令牌过期，清除认证状态
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error.response?.data || error)
  }
)

export default api
```

### 认证服务

```typescript
import api from './api'

/**
 * 认证服务
 * 处理用户登录、注册、登出等操作
 */
export const authService = {
  /**
   * 用户登录
   * @param credentials - 登录凭据
   * @returns 包含用户信息和令牌的响应
   */
  login: async (credentials: {
    email: string
    password: string
  }) => {
    const response = await api.post('/auth/login', credentials)
    return response
  },

  /**
   * 用户注册
   * @param userData - 用户信息
   * @returns 包含用户信息和令牌的响应
   */
  register: async (userData: {
    username: string
    email: string
    password: string
  }) => {
    const response = await api.post('/auth/register', userData)
    return response
  },

  /**
   * 获取当前用户信息
   * @returns 当前用户信息
   */
  getMe: async () => {
    const response = await api.get('/auth/me')
    return response
  },

  /**
   * 更新密码
   * @param passwords - 密码信息
   * @returns 更新结果
   */
  updatePassword: async (passwords: {
    currentPassword: string
    newPassword: string
  }) => {
    const response = await api.put('/auth/password', passwords)
    return response
  },

  /**
   * 刷新令牌
   * @param refreshToken - 刷新令牌
   * @returns 新的访问令牌
   */
  refreshToken: async (refreshToken: string) => {
    const response = await api.post('/auth/refresh-token', { refreshToken })
    return response
  }
}
```

## 类型定义

```typescript
/**
 * 用户类型定义
 */
export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  preferences: {
    currency: string
    theme: 'light' | 'dark' | 'system'
    language: string
  }
  createdAt: string
  updatedAt: string
}

/**
 * 消费记录类型定义
 */
export interface Expense {
  id: string
  userId: string
  amount: number
  categoryId?: string
  category: string
  description: string
  date: string
  tags: string[]
  paymentMethod?: string
  location?: {
    name: string
    latitude: number
    longitude: number
  }
  notes?: string
  createdAt: string
  updatedAt: string
}

/**
 * 分类类型定义
 */
export interface Category {
  id: string
  userId: string
  name: string
  icon: string
  color: string
  parentId?: string
  type: 'expense' | 'income' | 'transfer'
  sortOrder: number
  isDefault: boolean
}

/**
 * 预算类型定义
 */
export interface Budget {
  id: string
  userId: string
  categoryId?: string
  name: string
  amount: number
  period: 'monthly' | 'yearly' | 'weekly' | 'custom'
  startDate: string
  endDate: string
  alertThreshold: number
  currentSpent: number
  status: 'active' | 'completed' | 'cancelled' | 'overrun'
}

/**
 * API响应类型定义
 */
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  code?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

## 文件清单

| 文件路径 | 说明 |
|---------|------|
| frontend/src/components/Layout/Layout.tsx | 布局组件 |
| frontend/src/components/Layout/Header.tsx | 头部组件 |
| frontend/src/components/Layout/Sidebar.tsx | 侧边栏组件 |
| frontend/src/components/common/Button.tsx | 按钮组件 |
| frontend/src/components/common/Input.tsx | 输入框组件 |
| frontend/src/components/common/Modal.tsx | 模态框组件 |
| frontend/src/components/charts/ExpensePieChart.tsx | 饼图组件 |
| frontend/src/components/charts/MonthlyTrendChart.tsx | 折线图组件 |
| frontend/src/pages/Auth/Login.tsx | 登录页面 |
| frontend/src/pages/Auth/Register.tsx | 注册页面 |
| frontend/src/pages/Dashboard/Dashboard.tsx | 仪表盘页面 |
| frontend/src/pages/Expenses/ExpenseList.tsx | 消费记录列表 |
| frontend/src/pages/Expenses/AddExpense.tsx | 添加消费页面 |
| frontend/src/hooks/useAuth.ts | 认证Hook |
| frontend/src/hooks/useExpenses.ts | 消费记录Hook |
| frontend/src/stores/authStore.ts | 认证状态 |
| frontend/src/stores/expenseStore.ts | 消费状态 |
| frontend/src/services/api.ts | Axios实例 |
| frontend/src/services/authService.ts | 认证服务 |
| frontend/src/services/expenseService.ts | 消费服务 |
| frontend/src/types/index.ts | 类型定义 |

## 快速开始

```bash
# 安装依赖
cd frontend
npm install react-router-dom axios zustand clsx chart.js react-chartjs-2 date-fns

# 启动开发服务器
npm run dev

# 运行类型检查
npm run type-check

# 运行代码检查
npm run lint
```

## 设计规范

- 响应式设计：移动端优先，支持375px至1920px
- 主题支持：浅色/深色/系统跟随
- 色彩系统：主色调蓝色，支持语义化色彩
- 间距规范：4px基础单位，8px、16px、24px等
- 圆角规范：小圆角4px，中圆角8px，大圆角12px
