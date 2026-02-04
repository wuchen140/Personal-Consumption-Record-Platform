import { useState, useEffect } from 'react'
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
  Filler,
} from 'chart.js'
import { Line, Doughnut, Bar } from 'react-chartjs-2'
import { expenseApi } from '../utils/api'
import type { Expense, PaginatedResponse } from '../types'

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
 * Dashboard 仪表盘页面
 * 显示消费数据的统计图表和分析
 */
function Dashboard() {
  const [monthlyData, setMonthlyData] = useState<Array<{ month: string; amount: number }>>([])
  const [categoryData, setCategoryData] = useState<Array<{ category: string; amount: number }>>([])
  const [weeklyData, setWeeklyData] = useState<Array<{ day: string; amount: number }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    /**
     * 加载仪表盘数据
     * 从API获取消费统计数据
     */
    const loadDashboardData = async () => {
      try {
        // 模拟数据加载（实际项目中应调用真实API）
        const mockMonthly = [
          { month: '1月', amount: 2500 },
          { month: '2月', amount: 3200 },
          { month: '3月', amount: 2800 },
          { month: '4月', amount: 4100 },
          { month: '5月', amount: 3600 },
          { month: '6月', amount: 2900 },
        ]
        const mockCategory = [
          { category: '餐饮', amount: 1200 },
          { category: '交通', amount: 600 },
          { category: '购物', amount: 800 },
          { category: '娱乐', amount: 400 },
          { category: '其他', amount: 300 },
        ]
        const mockWeekly = [
          { day: '周一', amount: 150 },
          { day: '周二', amount: 200 },
          { day: '周三', amount: 180 },
          { day: '周四', amount: 250 },
          { day: '周五', amount: 300 },
          { day: '周六', amount: 400 },
          { day: '周日', amount: 350 },
        ]
        setMonthlyData(mockMonthly)
        setCategoryData(mockCategory)
        setWeeklyData(mockWeekly)
      } catch (error) {
        console.error('加载仪表盘数据失败:', error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  /**
   * 月度支出趋势图配置
   */
  const monthlyChartData = {
    labels: monthlyData.map(item => item.month),
    datasets: [
      {
        label: '月度支出 (元)',
        data: monthlyData.map(item => item.amount),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  }

  /**
   * 分类支出饼图配置
   */
  const categoryChartData = {
    labels: categoryData.map(item => item.category),
    datasets: [
      {
        data: categoryData.map(item => item.amount),
        backgroundColor: [
          'rgba(239, 68, 68, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderWidth: 0,
      },
    ],
  }

  /**
   * 周支出柱状图配置
   */
  const weeklyChartData = {
    labels: weeklyData.map(item => item.day),
    datasets: [
      {
        label: '周支出 (元)',
        data: weeklyData.map(item => item.amount),
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderRadius: 4,
      },
    ],
  }

  // 图表通用配置
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  }

  // 计算总支出
  const totalExpense = monthlyData.reduce((sum, item) => sum + item.amount, 0)
  const avgMonthly = totalExpense / monthlyData.length || 0

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">数据仪表盘</h2>

      {/* 统计概览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">半年总支出</h3>
          <p className="text-3xl font-bold text-red-500">¥{totalExpense.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">月均支出</h3>
          <p className="text-3xl font-bold text-blue-500">¥{avgMonthly.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">最高单月</h3>
          <p className="text-3xl font-bold text-green-500">
            ¥{Math.max(...monthlyData.map(item => item.amount)).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm">消费类别数</h3>
          <p className="text-3xl font-bold text-purple-500">{categoryData.length}</p>
        </div>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 月度支出趋势图 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">月度支出趋势</h3>
          <div className="h-64">
            <Line data={monthlyChartData} options={chartOptions} />
          </div>
        </div>

        {/* 分类支出饼图 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">分类支出占比</h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={categoryChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right',
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* 周支出柱状图 */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">本周支出分布</h3>
        <div className="h-64">
          <Bar data={weeklyChartData} options={chartOptions} />
        </div>
      </div>

      {/* 消费建议卡片 */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg shadow p-6 text-white">
        <h3 className="text-lg font-semibold mb-2">消费分析建议</h3>
        <ul className="space-y-2 text-sm">
          <li>• 本月餐饮支出占比较高，建议适当控制外出就餐频率</li>
          <li>• 相比上月，交通费用有所增加，可考虑使用公共交通工具</li>
          <li>• 本周支出主要集中在周末，建议提前做好周末消费预算</li>
        </ul>
      </div>
    </div>
  )
}

export default Dashboard
