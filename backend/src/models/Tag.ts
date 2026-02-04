import mongoose, { Document, Schema } from 'mongoose'

/**
 * 标签接口定义
 * 支持用户自定义标签用于标记消费记录
 */
export interface ITag extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  color: string
  icon?: string
  description?: string
  usageCount: number
  isSystem: boolean
  createdAt: Date
  updatedAt: Date
}

/**
 * 标签Schema定义
 * 用于灵活标记和分类消费记录
 */
const tagSchema = new Schema<ITag>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '用户ID为必填项'],
      index: true,
    },
    name: {
      type: String,
      required: [true, '标签名称为必填项'],
      trim: true,
      minlength: [1, '标签名称不能为空'],
      maxlength: [20, '标签名称不能超过20个字符'],
    },
    color: {
      type: String,
      trim: true,
      default: '#95A5A6',
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, '请输入有效的十六进制颜色值'],
    },
    icon: {
      type: String,
      trim: true,
      maxlength: [10, '图标不能超过10个字符'],
      default: '🏷️',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [100, '描述不能超过100个字符'],
      default: '',
    },
    usageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isSystem: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

// 创建复合索引优化查询
tagSchema.index({ userId: 1, name: 1 }, { unique: true }) // 用户内标签名称唯一
tagSchema.index({ userId: 1, usageCount: -1 }) // 按使用频率排序

/**
 * 获取指定用户的所有标签
 * @param userId - 用户ID
 * @returns 标签数组，按使用频率降序排列
 */
tagSchema.statics.getUserTags = async function (
  userId: mongoose.Types.ObjectId
) {
  return this.find({
    userId: userId,
  }).sort({ usageCount: -1, name: 1 })
}

/**
 * 获取热门标签
 * @param userId - 用户ID
 * @param limit - 返回数量限制
 * @returns 热门标签数组
 */
tagSchema.statics.getPopularTags = async function (
  userId: mongoose.Types.ObjectId,
  limit: number = 10
) {
  return this.find({
    userId: userId,
    usageCount: { $gt: 0 },
  })
    .sort({ usageCount: -1 })
    .limit(limit)
}

/**
 * 增加标签使用次数
 * @param tagId - 标签ID
 */
tagSchema.statics.incrementUsage = async function (tagId: mongoose.Types.ObjectId) {
  return this.findByIdAndUpdate(tagId, { $inc: { usageCount: 1 } })
}

/**
 * 减少标签使用次数
 * @param tagId - 标签ID
 */
tagSchema.statics.decrementUsage = async function (tagId: mongoose.Types.ObjectId) {
  return this.findByIdAndUpdate(tagId, { $inc: { usageCount: -1 } })
}

/**
 * 批量更新标签使用次数
 * 根据实际消费记录中的标签使用情况重新计算
 * @param userId - 用户ID
 */
tagSchema.statics.recalculateUsageCount = async function (
  userId: mongoose.Types.ObjectId
) {
  const Expense = mongoose.model('Expense')

  const pipeline = [
    { $match: { userId: userId } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
  ]

  const tagCounts = await Expense.aggregate(pipeline)

  for (const item of tagCounts) {
    await this.findOneAndUpdate(
      { userId: userId, name: item._id },
      { usageCount: item.count }
    )
  }
}

/**
 * 搜索标签
 * @param userId - 用户ID
 * @param keyword - 搜索关键词
 * @param limit - 返回数量限制
 * @returns 匹配的标签数组
 */
tagSchema.statics.searchTags = async function (
  userId: mongoose.Types.ObjectId,
  keyword: string,
  limit: number = 10
) {
  return this.find({
    userId: userId,
    name: { $regex: keyword, $options: 'i' },
  })
    .sort({ usageCount: -1 })
    .limit(limit)
}

/**
 * 获取或创建标签
 * 如果标签已存在则返回，否则创建新标签
 * @param userId - 用户ID
 * @param name - 标签名称
 * @param color - 标签颜色
 * @returns 标签文档
 */
tagSchema.statics.getOrCreate = async function (
  userId: mongoose.Types.ObjectId,
  name: string,
  color: string = '#95A5A6'
) {
  let tag = await this.findOne({ userId: userId, name: name })

  if (!tag) {
    tag = await this.create({
      userId: userId,
      name: name,
      color: color,
    })
  }

  return tag
}

// 创建并导出Tag模型
export const Tag = mongoose.model<ITag>('Tag', tagSchema)

export default Tag
