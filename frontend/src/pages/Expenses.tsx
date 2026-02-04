import { useState, useEffect } from 'react'
import { expenseApi } from '../utils/api'
import type { Expense, PaginationParams, PaginatedResponse } from '../types'

/**
 * Expenses 消费记录页面
 * 展示和管理用户的消费记录列表
 */
function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState<PaginationParams>({ page: 1, limit: 10 })
  const [total, setTotal] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [filterCategory, setFilterCategory] = useState('')
  const [filterDateRange, setFilterDateRange] = useState({ start: '', end: '' })

  // 表单状态
  const [formData, setFormData] = useState({
    amount: '',
    category: '餐饮',
    description: '',
    date: new Date().toISOString().split('T')[0],
  })

  // 分类选项
  const categories = ['餐饮', '交通', '购物', '娱乐', '居住', '通讯', '医疗', '教育', '其他']

  useEffect(() => {
    /**
     * 加载消费记录列表
     * 根据分页和筛选条件获取数据
     */
    const loadExpenses = async () => {
      setLoading(true)
      try {
        // 模拟数据加载（实际项目中应调用真实API）
        const mockExpenses: Expense[] = [
          { id: '1', userId: 'user1', amount: 50, category: '餐饮', description: '午餐', date: '2024-01-15', createdAt: '2024-01-15T10:00:00Z' },
          { id: '2', userId: 'user1', amount: 120, category: '交通', description: '打车', date: '2024-01-15', createdAt: '2024-01-15T14:00:00Z' },
          { id: '3', userId: 'user1', amount: 299, category: '购物', description: '衣服', date: '2024-01-14', createdAt: '2024-01-14T16:00:00Z' },
          { id: '4', userId: 'user1', amount: 35, category: '餐饮', description: '咖啡', date: '2024-01-14', createdAt: '2024-01-14T09:00:00Z' },
          { id: '5', userId: 'user1', amount: 88, category: '娱乐', description: '电影票', date: '2024-01-13', createdAt: '2024-01-13T20:00:00Z' },
          { id: '6', userId: 'user1', amount: 2000, category: '居住', description: '房租', date: '2024-01-01', createdAt: '2024-01-01T09:00:00Z' },
          { id: '7', userId: 'user1', amount: 99, category: '通讯', description: '手机费', date: '2024-01-01', createdAt: '2024-01-01T11:00:00Z' },
        ]

        // 应用筛选条件
        let filtered = mockExpenses
        if (filterCategory) {
          filtered = filtered.filter(e => e.category === filterCategory)
        }
        if (filterDateRange.start) {
          filtered = filtered.filter(e => e.date >= filterDateRange.start)
        }
        if (filterDateRange.end) {
          filtered = filtered.filter(e => e.date <= filterDateRange.end)
        }

        setExpenses(filtered)
        setTotal(filtered.length)
      } catch (error) {
        console.error('加载消费记录失败:', error)
      } finally {
        setLoading(false)
      }
    }

    loadExpenses()
  }, [pagination, filterCategory, filterDateRange])

  /**
   * 打开新增记录弹窗
   */
  const handleAdd = () => {
    setEditingExpense(null)
    setFormData({
      amount: '',
      category: '餐饮',
      description: '',
      date: new Date().toISOString().split('T')[0],
    })
    setShowModal(true)
  }

  /**
   * 打开编辑记录弹窗
   * @param expense - 要编辑的消费记录
   */
  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    setFormData({
      amount: expense.amount.toString(),
      category: expense.category,
      description: expense.description,
      date: expense.date,
    })
    setShowModal(true)
  }

  /**
   * 保存消费记录（新增或编辑）
   */
  const handleSave = async () => {
    try {
      const expenseData = {
        amount: parseFloat(formData.amount),
        category: formData.category,
        description: formData.description,
        date: formData.date,
      }

      if (editingExpense) {
        // 编辑模式 - 更新记录
        setExpenses(prev =>
          prev.map(e => (e.id === editingExpense.id ? { ...e, ...expenseData } : e))
        )
      } else {
        // 新增模式 - 添加记录
        const newExpense: Expense = {
          id: Date.now().toString(),
          userId: 'user1',
          ...expenseData,
          createdAt: new Date().toISOString(),
        }
        setExpenses(prev => [newExpense, ...prev])
        setTotal(prev => prev + 1)
      }

      setShowModal(false)
    } catch (error) {
      console.error('保存消费记录失败:', error)
    }
  }

  /**
   * 删除消费记录
   * @param id - 要删除的记录ID
   */
  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这条消费记录吗？')) {
      setExpenses(prev => prev.filter(e => e.id !== id))
      setTotal(prev => prev - 1)
    }
  }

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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">消费记录</h2>
        <button
          onClick={handleAdd}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
        >
          添加记录
        </button>
      </div>

      {/* 筛选区域 */}
      <div className="bg-white rounded-lg shadow p-4 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">分类筛选</label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全部分类</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">开始日期</label>
          <input
            type="date"
            value={filterDateRange.start}
            onChange={(e) => setFilterDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">结束日期</label>
          <input
            type="date"
            value={filterDateRange.end}
            onChange={(e) => setFilterDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-end">
          <span className="text-gray-500">共 {total} 条记录</span>
        </div>
      </div>

      {/* 消费记录列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">加载中...</div>
        ) : expenses.length === 0 ? (
          <div className="p-8 text-center text-gray-500">暂无消费记录</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">日期</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">分类</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">描述</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">金额</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {expense.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(expense.category)}`}>
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800">
                    {expense.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-500">
                    ¥{expense.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button
                      onClick={() => handleEdit(expense)}
                      className="text-blue-500 hover:text-blue-600 mr-3"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* 分页 */}
      {total > pagination.limit && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            disabled={pagination.page === 1}
            className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            上一页
          </button>
          <span className="px-4 py-2">
            第 {pagination.page} 页 / 共 {Math.ceil(total / pagination.limit)} 页
          </span>
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page >= Math.ceil(total / pagination.limit)}
            className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            下一页
          </button>
        </div>
      )}

      {/* 新增/编辑弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingExpense ? '编辑消费记录' : '新增消费记录'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">金额</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入金额"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">分类</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">日期</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">描述</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="请输入消费描述"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Expenses
