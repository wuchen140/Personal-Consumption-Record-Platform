/**
 * 创建管理员用户脚本
 * 运行方式: cd backend && node scripts/createAdmin.js
 */

import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
dotenv.config()

const adminUser = {
  username: 'admin',
  email: 'admin@example.com',
  password: 'admin123',
  preferences: {
    currency: 'CNY',
    theme: 'light',
    language: 'zh-CN',
  },
}

async function createAdmin() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/personal-expense'
    await mongoose.connect(mongoUri)
    console.log('✅ 数据库连接成功')

    const User = (await import('../models/User.js')).default

    const existingUser = await User.findOne({ email: adminUser.email })
    if (existingUser) {
      console.log('⚠️ 管理员用户已存在')
      console.log('邮箱:', existingUser.email)
      console.log('用户名:', existingUser.username)
      await mongoose.disconnect()
      return
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(adminUser.password, salt)

    const admin = await User.create({
      ...adminUser,
      password: hashedPassword
    })

    console.log('✅ 管理员用户创建成功')
    console.log('邮箱:', admin.email)
    console.log('用户名:', admin.username)
    console.log('密码:', 'admin123')

    await mongoose.disconnect()
    console.log('✅ 数据库连接已关闭')
  } catch (error) {
    console.error('❌ 创建管理员失败:', error)
    process.exit(1)
  }
}

createAdmin()
