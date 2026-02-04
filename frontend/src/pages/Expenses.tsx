import { useState, useEffect, useCallback } from 'react'
import { useExpenseStore } from '../stores/expenseStore'
import type { Expense } from '../types'
import type { ExpenseQueryParams } from '../services/expenseService'

// 默认分类选项
const DEFAULT_CATEGORIES = ['餐饮', '交通', '购物', '娱乐', '居住', '通讯', '医疗', '教育', '其他']

/**
 * Expenses 消费记录页面
 * 展示和管理用户的消费记录列表，支持分页、筛选、增删改查功能
 */
function Expenses() {
  const { 
    expenses, 
    isLoading, 
    error, 
    fetchExpenses, 
    createExpense, 
    updateExpense, 
    deleteExpense,
    clearError,
    total,
    page,
    totalPages
  } = useExpenseStore()
  
  // 筛选状态
  const [filterCategory, setFilterCategory] = useState('')
  const [filterDateRange, setFilterDateRange] = useState({ start: '', end: '' })
  
  // 弹窗状态
  const [showModal, setShowModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  
  // 表单状态
  const [formData, setFormData] = useState({
    amount: '',
    category: '餐饮',
    description: '',
    date: new Date().toISOString().split('T')[0],
  })

  /**
   * 加载消费记录列表
   * 根据分页和筛选条件获取数据
   */
  const loadExpenses = useCallback(async () => {
    const params: ExpenseQueryParams = {
      page,
      limit: 10,
    }
    
    if (filterCategory) {
      params.category = filterCategory
    }
    if (filterDateRange.start) {
      params.startDate = filterDateRange.start
    }
    if (filterDateRange.end) {
      params.endDate = filterDateRange.end
    }
    
    await fetchExpenses(params)
  }, [page, filterCategory, filterDateRange, fetchExpenses])

  // 初始加载和筛选条件变化时重新获取数据
  useEffect(() => {
    loadExpenses()
  }, [loadExpenses])

  // 清除错误信息
  useEffect(() => {
    clearError()
  }, [clearError])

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
        // 编辑模式
        await updateExpense(editingExpense.id, expenseData)
      } else {
        // 新增模式
        await createExpense(expenseData)
      }

      setShowModal(false)
    } catch (err) {
      console.error('保存消费记录失败:', err)
    }
  }

  /**
   * 删除消费记录
   * @param id - 要删除的记录ID
   */
  const handleDelete = async (id: string) => {
    if (window.confirm('确定要删除这条消费记录吗？')) {
      try {
        await deleteExpense(id)
      } catch (err) {
        console.error('删除消费记录失败:', err)
      }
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

  /**
   * 处理分页变化
   * @param newPage - 新的页码
   */
  const handlePageChange = (newPage: number) => {
    useExpenseStore.setState({ page: newPage })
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

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* 筛选区域 */}
      <div className="bg-white rounded-lg shadow p-4 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">分类筛选</label>
          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value)
              handlePageChange(1)
            }}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全部分类</option>
            {DEFAULT_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">开始日期</label>
          <input
            type="date"
            value={filterDateRange.start}
            onChange={(e) => {
              setFilterDateRange(prev => ({ ...prev, start: e.target.value }))
              handlePageChange(1)
            }}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">结束日期</label>
          <input
            type="date"
            value={filterDateRange.end}
            onChange={(e) => {
              setFilterDateRange(prev => ({ ...prev, end: e.target.value }))
              handlePageChange(1)
            }}
            className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-end">
          <span className="text-gray-500">共 {total} 条记录</span>
        </div>
      </div>

      {/* 消费记录列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {isLoading ? (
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
              {expenses.map((expense: Expense) => (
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
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1}
            className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            上一页
          </button>
          <span className="px-4 py-2">
            第 {page} 页 / 共 {totalPages} 页
          </span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages}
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
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入金额"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">分类</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {DEFAULT_CATEGORIES.map(cat => (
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
                  required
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
