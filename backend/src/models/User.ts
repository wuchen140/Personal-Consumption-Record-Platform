import mongoose, { Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'
import { config } from '../config/config'

/**
 * 用户接口定义
 * 扩展Mongoose Document以支持实例方法
 */
export interface IUser extends Document {
  username: string
  email: string
  password: string
  refreshToken?: string
  avatar?: string
  preferences?: {
    currency: string
    theme: string
    language: string
  }
  lastLoginAt?: Date
  loginAttempts?: number
  lockUntil?: Date
  isLocked?: boolean
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
  toPublicJSON(): Omit<IUser, 'password' | 'refreshToken'>
}

/**
 * 用户Schema定义
 * 包含用户名、邮箱、密码、refreshToken等核心字段
 */
const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, '用户名为必填项'],
      trim: true,
      minlength: [2, '用户名至少2个字符'],
      maxlength: [30, '用户名不能超过30个字符'],
    },
    email: {
      type: String,
      required: [true, '邮箱为必填项'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, '请输入有效的邮箱地址'],
    },
    password: {
      type: String,
      required: [true, '密码为必填项'],
      minlength: [6, '密码至少6个字符'],
      select: false,
    },
    refreshToken: {
      type: String,
      select: false,
      default: '',
    },
    avatar: {
      type: String,
      trim: true,
      default: null,
    },
    preferences: {
      currency: {
        type: String,
        default: 'CNY',
        enum: ['CNY', 'USD', 'EUR', 'JPY', 'GBP'],
      },
      theme: {
        type: String,
        default: 'light',
        enum: ['light', 'dark', 'system'],
      },
      language: {
        type: String,
        default: 'zh-CN',
        enum: ['zh-CN', 'en-US', 'zh-TW'],
      },
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// 创建索引
userSchema.index({ username: 1 }, { unique: true })
userSchema.index({ email: 1 })
userSchema.index({ refreshToken: 1 })

/**
 * 虚拟字段isLocked
 * 检查用户是否被锁定
 */
userSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > new Date())
})

/**
 * 保存前加密密码
 * 仅在密码字段被修改时执行加密操作
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next()
  }

  const salt = await bcrypt.genSalt(config.bcryptSaltRounds || 10)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

/**
 * 比较密码方法
 * @param candidatePassword - 待比较的明文密码
 * @returns 密码是否匹配的布尔值
 */
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
}

/**
 * 获取用户公开信息方法
 * 排除敏感字段如密码和refreshToken
 * @returns 去除敏感信息的用户对象
 */
userSchema.methods.toPublicJSON = function (): Omit<IUser, 'password' | 'refreshToken'> {
  const obj = this.toObject()
  delete obj.password
  delete obj.refreshToken
  delete obj.__v
  return obj
}

/**
 * 更新登录信息方法
 * 记录登录时间和增加登录尝试次数
 */
userSchema.methods.updateLoginInfo = async function (): Promise<void> {
  this.lastLoginAt = new Date()
  this.loginAttempts = 0
  this.lockUntil = null
  await this.save()
}

/**
 * 增加登录失败次数方法
 * 当登录失败时调用，达到阈值后锁定账户
 */
userSchema.methods.incLoginAttempts = async function (): Promise<void> {
  // 重置尝试次数如果账户已解锁
  if (this.lockUntil && this.lockUntil < new Date()) {
    await this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 }
    })
    return
  }

  const updates: Record<string, unknown> = { loginAttempts: (this.loginAttempts || 0) + 1 }

  // 5次失败后锁定账户1小时
  if ((this.loginAttempts || 0) + 1 >= 5 && !this.isLocked) {
    updates.lockUntil = new Date(Date.now() + 60 * 60 * 1000)
  }

  await this.updateOne({ $set: updates })
}

// 创建并导出User模型
export const User = mongoose.model<IUser>('User', userSchema)

export default User
