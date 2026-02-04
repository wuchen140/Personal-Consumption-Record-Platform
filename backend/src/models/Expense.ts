import mongoose, { Document, Schema } from 'mongoose'

/**
 * 消费记录接口定义
 * 记录用户的每一笔消费详情
 */
export interface IExpense extends Document {
  userId: mongoose.Types.ObjectId
  amount: number
  categoryId?: mongoose.Types.ObjectId
  category: string
  description: string
  date: Date
  tags: string[]
  location?: {
    name: string
    latitude: number
    longitude: number
  }
  paymentMethod?: string
  isRecurring: boolean
  recurringRule?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
    endDate?: Date
    dayOfWeek?: number
    dayOfMonth?: number
  }
  attachments?: string[]
  notes?: string
  createdAt: Date
  updatedAt: Date
}

/**
 * 消费记录Schema定义
 * 包含金额、分类、日期、标签等核心字段
 */
const expenseSchema = new Schema<IExpense>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '用户ID为必填项'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, '金额为必填项'],
      min: [0, '金额不能为负数'],
      set: (v: number) => Math.round(v * 100) / 100, // 保留两位小数
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    category: {
      type: String,
      required: [true, '分类为必填项'],
      trim: true,
      maxlength: [50, '分类名称不能超过50个字符'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, '描述不能超过500个字符'],
      default: '',
    },
    date: {
      type: Date,
      required: [true, '日期为必填项'],
      default: Date.now,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (v: string[]) {
          return v.length <= 10 // 最多10个标签
        },
        message: '标签数量不能超过10个',
      },
    },
    location: {
      name: {
        type: String,
        trim: true,
        maxlength: [100, '地点名称不能超过100个字符'],
      },
      latitude: {
        type: Number,
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180,
      },
    },
    paymentMethod: {
      type: String,
      trim: true,
      maxlength: [50, '支付方式不能超过50个字符'],
      default: '现金',
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringRule: {
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly'],
      },
      endDate: {
        type: Date,
      },
      dayOfWeek: {
        type: Number,
        min: 0,
        max: 6,
      },
      dayOfMonth: {
        type: Number,
        min: 1,
        max: 31,
      },
    },
    attachments: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, '备注不能超过1000个字符'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
)

// 创建复合索引以优化常见查询模式
expenseSchema.index({ userId: 1, date: -1 }) // 按用户和时间倒序查询
expenseSchema.index({ userId: 1, category: 1, date: -1 }) // 按用户、分类、时间查询
expenseSchema.index({ userId: 1, tags: 1 }) // 按用户和标签查询
expenseSchema.index({ userId: 1, amount: 1 }) // 按用户和金额范围查询

// 创建文本索引支持搜索功能
expenseSchema.index({
  description: 'text',
  category: 'text',
  tags: 'text',
})

// 创建TTL索引自动归档30天前的记录（可选）
// expenseSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 })

/**
 * 获取指定时间范围内的消费汇总
 * @param userId - 用户ID
 * @param startDate - 开始日期
 * @param endDate - 结束日期
 * @returns 消费汇总数据
 */
expenseSchema.statics.getExpenseSummary = async function (
  userId: mongoose.Types.ObjectId,
  startDate: Date,
  endDate: Date
) {
  return this.aggregate([
    {
      $match: {
        userId: userId,
        date: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: '$category',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { totalAmount: -1 },
    },
  ])
}

/**
 * 按月份获取消费趋势
 * @param userId - 用户ID
 * @param months - 获取最近几个月的数据
 * @returns 月度消费数据数组
 */
expenseSchema.statics.getMonthlyTrend = async function (
  userId: mongoose.Types.ObjectId,
  months: number = 12
) {
  const startDate = new Date()
  startDate.setMonth(startDate.getMonth() - months)
  startDate.setDate(1)
  startDate.setHours(0, 0, 0, 0)

  return this.aggregate([
    {
      $match: {
        userId: userId,
        date: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
        },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 },
    },
  ])
}

// 创建并导出Expense模型
export const Expense = mongoose.model<IExpense>('Expense', expenseSchema)

export default Expense
