import { useState, useEffect } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useExpenseStore } from '../stores/expenseStore'
import type { Expense } from '../types'

/**
 * Categories 分类管理页面
 * 展示和管理消费分类列表，支持添加、编辑、删除分类功能
 */
function Categories() {
  const [categories, setCategories] = useState<Array<{ id: string; name: string; icon: string; color: string; type: 'expense' | 'income' }>>([
    { id: '1', name: '餐饮', icon: '🍔', color: '#f97316', type: 'expense' },
    { id: '2', name: '交通', icon: '🚗', color: '#3b82f6', type: 'expense' },
    { id: '3', name: '购物', icon: '🛍️', color: '#8b5cf6', type: 'expense' },
    { id: '4', name: '娱乐', icon: '🎬', color: '#ec4899', type: 'expense' },
    { id: '5', name: '居住', icon: '🏠', color: '#6b7280', type: 'expense' },
    { id: '6', name: '通讯', icon: '📱', color: '#10b981', type: 'expense' },
    { id: '7', name: '医疗', icon: '🏥', color: '#ef4444', type: 'expense' },
    { id: '8', name: '教育', icon: '📚', color: '#6366f1', type: 'expense' },
    { id: '9', name: '其他', icon: '📦', color: '#eab308', type: 'expense' },
  ])
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState<{ id: string; name: string; icon: string; color: string; type: 'expense' | 'income' } | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    icon: '📦',
    color: '#6b7280',
    type: 'expense' as 'expense' | 'income',
  })

  // 可选图标列表
  const iconOptions = ['🍔', '🚗', '🛍️', '🎬', '🏠', '📱', '🏥', '📚', '💄', '👔', '🎁', '✈️', '🏋️', '🎵', '📦', '💡', '💰', '🎯', '🔥', '⭐']

  // 可选颜色
  const colorOptions = [
    '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e',
    '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6',
    '#d946ef', '#ec4899', '#f43f5e', '#6b7280', '#1f2937'
  ]

  /**
   * 打开新增分类弹窗
   */
  const handleAdd = () => {
    setEditingCategory(null)
    setFormData({
      name: '',
      icon: '📦',
      color: '#6b7280',
      type: 'expense',
    })
    setShowModal(true)
  }

  /**
   * 打开编辑分类弹窗
   * @param category - 要编辑的分类
   */
  const handleEdit = (category: typeof categories[0]) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      icon: category.icon,
      color: category.color,
      type: category.type,
    })
    setShowModal(true)
  }

  /**
   * 保存分类（新增或编辑）
   */
  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('请输入分类名称')
      return
    }

    if (editingCategory) {
      // 编辑模式
      setCategories(prev =>
        prev.map(cat =>
          cat.id === editingCategory.id
            ? { ...cat, ...formData }
            : cat
        )
      )
    } else {
      // 新增模式
      const newCategory = {
        id: Date.now().toString(),
        ...formData,
      }
      setCategories(prev => [...prev, newCategory])
    }

    setShowModal(false)
  }

  /**
   * 删除分类
   * @param id - 要删除的分类ID
   */
  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个分类吗？相关的消费记录将无法正确分类。')) {
      setCategories(prev => prev.filter(cat => cat.id !== id))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">分类管理</h2>
        <button
          onClick={handleAdd}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
        >
          添加分类
        </button>
      </div>

      {/* 分类列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">图标</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">类型</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">颜色</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {categories.map((category) => (
              <tr key={category.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-2xl">
                  {category.icon}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">
                  {category.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    category.type === 'expense' 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {category.type === 'expense' ? '支出' : '收入'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded-full border border-gray-200"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-sm text-gray-500">{category.color}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <button
                    onClick={() => handleEdit(category)}
                    className="text-blue-500 hover:text-blue-600 mr-3"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 新增/编辑弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingCategory ? '编辑分类' : '新增分类'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">分类名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入分类名称"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">图标</label>
                <div className="flex flex-wrap gap-2">
                  {iconOptions.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, icon }))}
                      className={`w-10 h-10 text-xl rounded-lg border-2 transition-colors ${
                        formData.icon === icon
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">颜色</label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                      className={`w-8 h-8 rounded-full border-2 transition-colors ${
                        formData.color === color
                          ? 'border-blue-500 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'expense' | 'income' }))}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="expense">支出</option>
                  <option value="income">收入</option>
                </select>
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

export default Categories
