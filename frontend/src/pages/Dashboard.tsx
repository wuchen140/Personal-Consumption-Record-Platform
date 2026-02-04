import { useState, useEffect } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useExpenseStore } from '../stores/expenseStore'
import type { Expense } from '../types'

/**
 * Dashboard 仪表盘页面
 * 显示消费数据的统计图表和分析，包括欢迎信息、最近消费记录和本月统计
 */
function Dashboard() {
  const { user } = useAuthStore()
  const { expenses, fetchExpenses, isLoading } = useExpenseStore()
  
  // 本月统计数据
  const [monthlyStats, setMonthlyStats] = useState({
    totalAmount: 0,
    expenseCount: 0,
    avgAmount: 0,
  })

  useEffect(() => {
    /**
     * 加载仪表盘数据
     * 获取消费记录用于统计
     */
    const loadDashboardData = async () => {
      try {
        // 获取最近10条记录用于展示
        await fetchExpenses({ page: 1, limit: 10 })
      } catch (error) {
        console.error('加载仪表盘数据失败:', error)
      }
    }

    loadDashboardData()
  }, [fetchExpenses])

  // 计算本月统计数据
  useEffect(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    
    const thisMonthExpenses = expenses.filter((expense: Expense) => {
      const expenseDate = new Date(expense.date)
      return expenseDate.getMonth() === currentMonth && 
             expenseDate.getFullYear() === currentYear
    })
    
    const totalAmount = thisMonthExpenses.reduce((sum: number, exp: Expense) => sum + exp.amount, 0)
    
    setMonthlyStats({
      totalAmount,
      expenseCount: thisMonthExpenses.length,
      avgAmount: thisMonthExpenses.length > 0 ? totalAmount / thisMonthExpenses.length : 0,
    })
  }, [expenses])

  // 最近5条消费记录
  const recentExpenses = expenses.slice(0, 5)

  /**
   * 获取分类对应的颜色
   * @param category - 分类名称
   * @returns 颜色类名字符串
   */
  const getCategoryColor = (category: string): string => {
    const colorMap: Record<string, string> = {
      餐饮: 'bg-orange-100 text-orange-800',
      交通: 'bg-blue-100 text-blue-800',
      购物: 'bg-purple-100 text-purple-800',
      娱乐: 'bg-pink-100 text-pink-800',
      居住: 'bg-gray-100 text-gray-800',
      通讯: 'bg-green-100 text-green-800',
      医疗: 'bg-red-100 text-red-800',
      教育: 'bg-indigo-100 text-indigo-800',
      其他: 'bg-yellow-100 text-yellow-800',
    }
    return colorMap[category] || 'bg-gray-100 text-gray-800'
  }

  /**
   * 格式化日期显示
   * @param dateStr - 日期字符串
   * @returns 格式化后的日期
   */
  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr)
    return `${date.getMonth() + 1}/${date.getDate()}`
  }

  if (isLoading && expenses.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 欢迎信息 */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg shadow p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          欢迎回来，{user?.name || '用户'}！
        </h2>
        <p className="text-sm opacity-90">
          今天是 {new Date().toLocaleDateString('zh-CN', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            weekday: 'long'
          })}
        </p>
      </div>

      {/* 本月统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">本月总支出</h3>
          <p className="text-3xl font-bold text-red-500">
            ¥{monthlyStats.totalAmount.toLocaleString()}
          </p>
          <p className="text-sm text-gray-400 mt-1">
            共 {monthlyStats.expenseCount} 笔消费
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">日均支出</h3>
          <p className="text-3xl font-bold text-blue-500">
            ¥{monthlyStats.avgAmount.toFixed(2)}
          </p>
          <p className="text-sm text-gray-400 mt-1">
            本月日均消费
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">消费记录</h3>
          <p className="text-3xl font-bold text-purple-500">
            {expenses.length}
          </p>
          <p className="text-sm text-gray-400 mt-1">
            累计消费笔数
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 最近消费记录 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">最近消费</h3>
          {recentExpenses.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              暂无消费记录
            </div>
          ) : (
            <div className="space-y-3">
              {recentExpenses.map((expense: Expense) => (
                <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(expense.category)}`}>
                      {expense.category}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{expense.description || '无描述'}</p>
                      <p className="text-xs text-gray-400">{formatDate(expense.date)}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-red-500">
                    -¥{expense.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 快捷操作 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">快捷操作</h3>
          <div className="grid grid-cols-2 gap-4">
            <a href="/expenses" className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <svg className="w-8 h-8 text-blue-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-sm font-medium text-blue-700">添加消费</span>
            </a>
            <a href="/categories" className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
              <svg className="w-8 h-8 text-green-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span className="text-sm font-medium text-green-700">管理分类</span>
            </a>
          </div>
        </div>
      </div>

      {/* 消费建议卡片 */}
      <div className="bg-gradient-to-r from-amber-400 to-orange-400 rounded-lg shadow p-6 text-white">
        <h3 className="text-lg font-semibold mb-2">消费分析建议</h3>
        <ul className="space-y-2 text-sm">
          {monthlyStats.expenseCount === 0 ? (
            <li>开始记录您的第一笔消费吧！</li>
          ) : monthlyStats.totalAmount > 5000 ? (
            <>
              <li>本月支出较高，建议关注大额消费项目</li>
              <li>餐饮支出占比较高，可适当控制外出就餐频率</li>
            </>
          ) : (
            <>
              <li>本月支出控制良好，继续保持！</li>
              <li>建议定期查看消费报告，了解支出趋势</li>
            </>
          )}
        </ul>
      </div>
    </div>
  )
}

export default Dashboard
