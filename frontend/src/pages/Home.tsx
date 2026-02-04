import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

/**
 * Home 首页组件
 * 显示用户消费记录的概览信息
 */
function Home() {
  const [recentExpenses, setRecentExpenses] = useState<Array<{
    id: number
    amount: number
    category: string
    date: string
    description: string
  }>>([])
  const [totalAmount, setTotalAmount] = useState(0)

  useEffect(() => {
    // 模拟数据加载
    const mockData = [
      { id: 1, amount: 50, category: '餐饮', date: '2024-01-15', description: '午餐' },
      { id: 2, amount: 120, category: '交通', date: '2024-01-15', description: '打车' },
      { id: 3, amount: 299, category: '购物', date: '2024-01-14', description: '衣服' },
    ]
    setRecentExpenses(mockData)
    setTotalAmount(mockData.reduce((sum, item) => sum + item.amount, 0))
  }, [])

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">消费概览</h2>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">本月总支出</h3>
          <p className="text-3xl font-bold text-red-500">¥{totalAmount}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">本月记录数</h3>
          <p className="text-3xl font-bold text-blue-500">{recentExpenses.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">日均支出</h3>
          <p className="text-3xl font-bold text-green-500">
            ¥{recentExpenses.length > 0 ? (totalAmount / recentExpenses.length).toFixed(2) : '0.00'}
          </p>
        </div>
      </div>

      {/* 最近消费记录 */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="text-lg font-semibold">最近消费记录</h3>
          <Link to="/add" className="text-blue-500 hover:text-blue-600">
            添加记录
          </Link>
        </div>
        <div className="divide-y">
          {recentExpenses.map((expense) => (
            <div key={expense.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">{expense.description}</p>
                <p className="text-sm text-gray-500">{expense.category} · {expense.date}</p>
              </div>
              <span className="text-red-500 font-semibold">¥{expense.amount}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Home
