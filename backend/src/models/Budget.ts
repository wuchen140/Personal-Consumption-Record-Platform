import mongoose, { Document, Schema } from 'mongoose'

/**
 * 预算接口定义
 * 支持月度、年度预算设置和消费预警
 */
export interface IBudget extends Document {
  userId: mongoose.Types.ObjectId
  categoryId?: mongoose.Types.ObjectId
  name: string
  amount: number
  period: 'monthly' | 'yearly' | 'weekly' | 'custom'
  startDate: Date
  endDate: Date
  alertThreshold: number // 百分比，如80表示80%
  alertEnabled: boolean
  currentSpent: number
  status: 'active' | 'completed' | 'cancelled' | 'overrun'
  createdAt: Date
  updatedAt: Date
}

/**
 * 预算Schema定义
 * 用于控制和管理个人消费预算
 */
const budgetSchema = new Schema<IBudget>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '用户ID为必填项'],
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    name: {
      type: String,
      required: [true, '预算名称为必填项'],
      trim: true,
      minlength: [1, '预算名称不能为空'],
      maxlength: [50, '预算名称不能超过50个字符'],
    },
    amount: {
      type: Number,
      required: [true, '预算金额为必填项'],
      min: [0, '预算金额不能为负数'],
      set: (v: number) => Math.round(v * 100) / 100,
    },
    period: {
      type: String,
      required: [true, '预算周期为必填项'],
      enum: ['monthly', 'yearly', 'weekly', 'custom'],
      default: 'monthly',
    },
    startDate: {
      type: Date,
      required: [true, '开始日期为必填项'],
    },
    endDate: {
      type: Date,
      required: [true, '结束日期为必填项'],
    },
    alertThreshold: {
      type: Number,
      required: [true, '预警阈值为必填项'],
      min: [0, '预警阈值不能为负数'],
      max: [100, '预警阈值不能超过100'],
      default: 80,
    },
    alertEnabled: {
      type: Boolean,
      default: true,
    },
    currentSpent: {
      type: Number,
      default: 0,
      min: [0, '已花费金额不能为负数'],
      set: (v: number) => Math.round(v * 100) / 100,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled', 'overrun'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
)

// 创建复合索引优化查询
budgetSchema.index({ userId: 1, status: 1 })
budgetSchema.index({ userId: 1, period: 1 })
budgetSchema.index({ userId: 1, startDate: 1, endDate: 1 })

/**
 * 获取指定用户的所有有效预算
 * @param userId - 用户ID
 * @returns 有效预算数组
 */
budgetSchema.statics.getActiveBudgets = async function (
  userId: mongoose.Types.ObjectId
) {
  const now = new Date()
  return this.find({
    userId: userId,
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).sort({ createdAt: -1 })
}

/**
 * 获取指定用户在指定时间范围内的预算
 * @param userId - 用户ID
 * @param startDate - 开始日期
 * @param endDate - 结束日期
 * @returns 预算数组
 */
budgetSchema.statics.getBudgetsByDateRange = async function (
  userId: mongoose.Types.ObjectId,
  startDate: Date,
  endDate: Date
) {
  return this.find({
    userId: userId,
    status: 'active',
    $or: [
      { startDate: { $lte: endDate }, endDate: { $gte: startDate } },
    ],
  })
}

/**
 * 获取指定分类的预算
 * @param userId - 用户ID
 * @param categoryId - 分类ID
 * @param date - 指定日期
 * @returns 匹配的预算
 */
budgetSchema.statics.getBudgetByCategory = async function (
  userId: mongoose.Types.ObjectId,
  categoryId: mongoose.Types.ObjectId,
  date: Date = new Date()
) {
  return this.findOne({
    userId: userId,
    categoryId: categoryId,
    status: 'active',
    startDate: { $lte: date },
    endDate: { $gte: date },
  })
}

/**
 * 更新预算实际花费金额
 * @param budgetId - 预算ID
 * @param spent - 新增花费金额
 * @returns 更新后的预算文档
 */
budgetSchema.statics.updateSpentAmount = async function (
  budgetId: mongoose.Types.ObjectId,
  spent: number
) {
  const budget = await this.findById(budgetId)
  if (!budget) {
    throw new Error('预算不存在')
  }

  const newSpent = budget.currentSpent + spent
  const percentage = (newSpent / budget.amount) * 100

  let status: 'active' | 'completed' | 'overrun' = 'active'
  if (newSpent > budget.amount) {
    status = 'overrun'
  } else if (percentage >= 100) {
    status = 'completed'
  }

  return this.findByIdAndUpdate(
    budgetId,
    {
      currentSpent: newSpent,
      status: status,
    },
    { new: true }
  )
}

/**
 * 重新计算所有预算的实际花费
 * 根据消费记录更新currentSpent字段
 * @param userId - 用户ID
 */
budgetSchema.statics.recalculateBudgets = async function (
  userId: mongoose.Types.ObjectId
) {
  const Expense = mongoose.model('Expense')
  const budgets = await this.find({ userId: userId, status: 'active' })

  for (const budget of budgets) {
    const expenses = await Expense.find({
      userId: userId,
      categoryId: budget.categoryId || { $exists: false },
      date: { $gte: budget.startDate, $lte: budget.endDate },
    })

    const totalSpent: number = expenses.reduce(
      (sum: number, exp: IExpense) => sum + exp.amount,
      0
    )
    const percentage = (totalSpent / budget.amount) * 100

    let status: 'active' | 'completed' | 'overrun' = 'active'
    if (totalSpent > budget.amount) {
      status = 'overrun'
    } else if (percentage >= 100) {
      status = 'completed'
    }

    await this.findByIdAndUpdate(budget._id, {
      currentSpent: totalSpent,
      status: status,
    })
  }
}

/**
 * 获取预算摘要
 * @param userId - 用户ID
 * @returns 预算摘要数据
 */
budgetSchema.statics.getBudgetSummary = async function (
  userId: mongoose.Types.ObjectId
) {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const budgets = await this.find({
    userId: userId,
    status: 'active',
    startDate: { $lte: endOfMonth },
    endDate: { $gte: startOfMonth },
  })

  const totalBudget: number = budgets.reduce(
    (sum: number, b: IBudget) => sum + b.amount,
    0
  )
  const totalSpent: number = budgets.reduce(
    (sum: number, b: IBudget) => sum + b.currentSpent,
    0
  )
  const remaining = totalBudget - totalSpent

  return {
    totalBudget,
    totalSpent,
    remaining,
    utilizationRate: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
    budgetCount: budgets.length,
  }
}

/**
 * 检查预算预警
 * @param userId - 用户ID
 * @returns 需要预警的预算列表
 */
budgetSchema.statics.checkBudgetAlerts = async function (
  userId: mongoose.Types.ObjectId
) {
  const budgets = await this.find({
    userId: userId,
    status: 'active',
    alertEnabled: true,
  })

  const alerts: IBudget[] = []

  for (const budget of budgets) {
    const percentage = (budget.currentSpent / budget.amount) * 100

    if (percentage >= budget.alertThreshold) {
      alerts.push(budget)
    }
  }

  return alerts
}

/**
 * 归档过期预算
 * 将状态更新为completed
 */
budgetSchema.statics.archiveExpiredBudgets = async function () {
  const now = new Date()
  return this.updateMany(
    {
      status: 'active',
      endDate: { $lt: now },
    },
    {
      status: 'completed',
    }
  )
}

// 创建并导出Budget模型
export const Budget = mongoose.model<IBudget>('Budget', budgetSchema)

export default Budget
