import mongoose, { Document, Schema } from 'mongoose'

/**
 * 分类接口定义
 * 支持多级分类结构，每个用户可创建自定义分类体系
 */
export interface ICategory extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  icon: string
  color: string
  parentId?: mongoose.Types.ObjectId
  type: 'expense' | 'income' | 'transfer'
  sortOrder: number
  isDefault: boolean
  isActive: boolean
  budget?: {
    amount: number
    alertThreshold: number // 百分比，如80表示80%
  }
  createdAt: Date
  updatedAt: Date
}

/**
 * 分类Schema定义
 * 支持层级结构，用于组织消费记录
 */
const categorySchema = new Schema<ICategory>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '用户ID为必填项'],
      index: true,
    },
    name: {
      type: String,
      required: [true, '分类名称为必填项'],
      trim: true,
      minlength: [1, '分类名称不能为空'],
      maxlength: [30, '分类名称不能超过30个字符'],
    },
    icon: {
      type: String,
      trim: true,
      default: '📁',
    },
    color: {
      type: String,
      trim: true,
      default: '#666666',
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, '请输入有效的十六进制颜色值'],
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },
    type: {
      type: String,
      required: [true, '分类类型为必填项'],
      enum: ['expense', 'income', 'transfer'],
      default: 'expense',
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    budget: {
      amount: {
        type: Number,
        min: [0, '预算金额不能为负数'],
      },
      alertThreshold: {
        type: Number,
        min: [0, '预警阈值不能为负数'],
        max: [100, '预警阈值不能超过100'],
        default: 80,
      },
    },
  },
  {
    timestamps: true,
  }
)

// 创建复合索引优化查询
categorySchema.index({ userId: 1, type: 1 })
categorySchema.index({ userId: 1, parentId: 1 })
categorySchema.index({ userId: 1, sortOrder: 1 })

/**
 * 获取指定用户的所有顶级分类
 * @param userId - 用户ID
 * @returns 顶级分类数组
 */
categorySchema.statics.getRootCategories = async function (
  userId: mongoose.Types.ObjectId
) {
  return this.find({
    userId: userId,
    parentId: null,
    isActive: true,
  }).sort({ sortOrder: 1 })
}

/**
 * 获取指定分类的所有子分类
 * @param categoryId - 分类ID
 * @returns 子分类数组
 */
categorySchema.statics.getChildCategories = async function (
  categoryId: mongoose.Types.ObjectId
) {
  return this.find({
    parentId: categoryId,
    isActive: true,
  }).sort({ sortOrder: 1 })
}

/**
 * 获取分类完整路径（从顶级到当前分类）
 * @param categoryId - 分类ID
 * @returns 分类路径数组
 */
categorySchema.statics.getCategoryPath = async function (
  categoryId: mongoose.Types.ObjectId
): Promise<ICategory[]> {
  const path: ICategory[] = []
  let currentId: mongoose.Types.ObjectId | null = categoryId

  while (currentId) {
    const category = await this.findById(currentId)
    if (category) {
      path.unshift(category)
      currentId = category.parentId as mongoose.Types.ObjectId | null
    } else {
      break
    }
  }

  return path
}

/**
 * 检查分类是否被消费记录使用
 * @param categoryId - 分类ID
 * @returns 是否被使用的布尔值
 */
categorySchema.statics.isInUse = async function (
  categoryId: mongoose.Types.ObjectId
): Promise<boolean> {
  const Expense = mongoose.model('Expense')
  const count = await Expense.countDocuments({ categoryId: categoryId })
  return count > 0
}

/**
 * 获取分类统计信息
 * @param userId - 用户ID
 * @param startDate - 开始日期
 * @param endDate - 结束日期
 * @returns 分类统计数据
 */
categorySchema.statics.getCategoryStats = async function (
  userId: mongoose.Types.ObjectId,
  startDate: Date,
  endDate: Date
) {
  const Expense = mongoose.model('Expense')

  return this.aggregate([
    {
      $match: {
        userId: userId,
        isActive: true,
        type: 'expense',
      },
    },
    {
      $lookup: {
        from: 'expenses',
        localField: '_id',
        foreignField: 'categoryId',
        as: 'expenses',
      },
    },
    {
      $project: {
        name: 1,
        icon: 1,
        color: 1,
        totalSpent: {
          $reduce: {
            input: {
              $filter: {
                input: '$expenses',
                cond: {
                  $and: [
                    { $gte: ['$$this.date', startDate] },
                    { $lte: ['$$this.date', endDate] },
                  ],
                },
              },
            },
            initialValue: 0,
            in: { $add: ['$$value', '$$this.amount'] },
          },
        },
        expenseCount: {
          $size: {
            $filter: {
              input: '$expenses',
              cond: {
                $and: [
                  { $gte: ['$$this.date', startDate] },
                  { $lte: ['$$this.date', endDate] },
                ],
              },
            },
          },
        },
      },
    },
    {
      $sort: { totalSpent: -1 },
    },
  ])
}

/**
 * 获取默认消费分类列表
 * @returns 默认分类数组
 */
categorySchema.statics.getDefaultCategories = function () {
  return [
    { name: '餐饮', icon: '🍔', color: '#FF6B6B', type: 'expense' },
    { name: '交通', icon: '🚗', color: '#4ECDC4', type: 'expense' },
    { name: '购物', icon: '🛍️', color: '#45B7D1', type: 'expense' },
    { name: '娱乐', icon: '🎬', color: '#96CEB4', type: 'expense' },
    { name: '居住', icon: '🏠', color: '#FFEAA7', type: 'expense' },
    { name: '通讯', icon: '📱', color: '#DDA0DD', type: 'expense' },
    { name: '医疗', icon: '💊', color: '#F39C12', type: 'expense' },
    { name: '教育', icon: '📚', color: '#3498DB', type: 'expense' },
    { name: '工资', icon: '💰', color: '#2ECC71', type: 'income' },
    { name: '兼职', icon: '💼', color: '#1ABC9C', type: 'income' },
  ]
}

// 创建并导出Category模型
export const Category = mongoose.model<ICategory>('Category', categorySchema)

export default Category
