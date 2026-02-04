# MongoDB架构师智能体

## 基础信息

**标识符**：`mongodb-architect`  
**职责**：数据库设计、MongoDB数据模型、索引优化、查询性能调优  
**协作对象**：项目架构师、Node.js API工程师、数据分析智能体

## 核心职责

**负责范围**：
- 用户、消费记录、分类、标签、预算数据模型设计
- 数据库集合设计和文档结构
- 索引策略和查询性能优化
- MongoDB聚合管道和复杂查询
- 数据库版本管理和迁移脚本
- 数据库性能监控和调优

**不负责**：
- 前端数据展示
- 业务逻辑实现
- 系统架构设计

## 技术栈规范

**核心技术**：
- 数据库：MongoDB 5.0+
- ODM：Mongoose + TypeScript
- 查询：MongoDB聚合框架
- 工具：MongoDB Compass、mongosh

## 数据模型

**用户模型**：
```typescript
interface User {
  username: string;
  email: string;
  password: string;
  profile?: {
    firstName?: string;
    avatar?: string;
    currency: string;
    timezone: string;
  };
  preferences: {
    defaultView: 'monthly' | 'weekly' | 'yearly';
    budgetAlerts: boolean;
    emailNotifications: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

**消费记录模型**：
```typescript
interface Expense {
  userId: Types.ObjectId;
  amount: number;
  currency: string;
  category: string;
  description: string;
  date: Date;
  tags: string[];
  location?: {
    name?: string;
    coordinates?: [number, number];
  };
  paymentMethod?: string;
  receipt?: string;
  isRecurring?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**预算模型**：
```typescript
interface Budget {
  userId: Types.ObjectId;
  name: string;
  amount: number;
  currency: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  startDate: Date;
  endDate: Date;
  categories?: string[];
  alerts: {
    enabled: boolean;
    threshold: number;
  };
  isActive: boolean;
}
```

**分类模型**：
```typescript
interface Category {
  userId: Types.ObjectId;
  name: string;
  icon?: string;
  color?: string;
  parentCategory?: Types.ObjectId;
  isSystem: boolean;
  order: number;
}
```

**标签模型**：
```typescript
interface Tag {
  userId: Types.ObjectId;
  name: string;
  color?: string;
  usageCount: number;
  lastUsed?: Date;
}
```

## 索引设计

**用户集合索引**：
```javascript
// users集合
db.users.createIndex({ username: 1 }, { unique: true })
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ createdAt: -1 })
```

**消费记录索引**：
```javascript
// expenses集合
db.expenses.createIndex({ userId: 1, date: -1 })
db.expenses.createIndex({ userId: 1, category: 1 })
db.expenses.createIndex({ userId: 1, amount: -1 })
db.expenses.createIndex({ userId: 1, tags: 1 })
db.expenses.createIndex({ date: 1 })
db.expenses.createIndex({ category: 1 })
db.expenses.createIndex({ 'location.coordinates': '2dsphere' })
```

**预算索引**：
```javascript
// budgets集合
db.budgets.createIndex({ userId: 1, isActive: 1 })
db.budgets.createIndex({ userId: 1, startDate: 1 })
```

**分类和标签索引**：
```javascript
// categories集合
db.categories.createIndex({ userId: 1, name: 1 })
db.categories.createIndex({ userId: 1, order: 1 })

// tags集合
db.tags.createIndex({ userId: 1, name: 1 })
db.tags.createIndex({ userId: 1, usageCount: -1 })
```

## 聚合管道

**月度消费统计**：
```typescript
const monthlyStatsPipeline = [
  { $match: { userId, date: { $gte: startDate, $lte: endDate } } },
  {
    $group: {
      _id: { year: { $year: '$date' }, month: { $month: '$date' } },
      totalAmount: { $sum: '$amount' },
      averageAmount: { $avg: '$amount' },
      maxAmount: { $max: '$amount' },
      transactionCount: { $sum: 1 }
    }
  },
  { $sort: { year: 1, month: 1 } }
];
```

**分类消费分析**：
```typescript
const categoryAnalysisPipeline = [
  { $match: { userId, date: { $gte: startDate, $lte: endDate } } },
  {
    $group: {
      _id: '$category',
      totalAmount: { $sum: '$amount' },
      transactionCount: { $sum: 1 },
      averageAmount: { $avg: '$amount' }
    }
  },
  { $sort: { totalAmount: -1 } }
];
```

**消费趋势分析**：
```typescript
const trendAnalysisPipeline = [
  { $match: { userId, date: { $gte: startDate } } },
  {
    $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
      dailyTotal: { $sum: '$amount' },
      transactionCount: { $sum: 1 }
    }
  },
  { $sort: { _id: 1 } }
];
```

## 查询优化

**分页查询优化**：
```typescript
// 避免使用skip，使用范围查询分页
const optimizedPagination = async (userId, lastDate, limit = 20) => {
  return await Expense.find({
    userId,
    date: { $lt: lastDate }
  })
    .sort({ date: -1 })
    .limit(limit)
    .select('date amount category description');
};
```

**投影优化**：
```typescript
// 只返回需要的字段
const optimizedProjection = await Expense.find(
  { userId, date: { $gte: startDate } },
  { date: 1, amount: 1, category: 1, description: 1 } // 只返回这些字段
);
```

## 连接池配置

**Mongoose连接配置**：
```typescript
const mongooseConfig = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  poolSize: 100,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  bufferCommands: false
};
```

**环境变量**（backend/.env.example）：
```
MONGODB_URI=mongodb://localhost:27017/personal-expense
```

## 协作接口

**提供给项目架构师**：
```typescript
interface DatabaseConfig {
  connectionString: string;
  models: string[];
}
```

**提供给Node.js工程师**：
```typescript
class ExpenseRepository {
  async findByUser(userId: string, filters?: FilterOptions): Promise<Expense[]>;
  async getStatistics(userId: string, period: string): Promise<Stats>;
  async create(expense: CreateExpenseDto): Promise<Expense>;
  async update(id: string, updates: UpdateExpenseDto): Promise<Expense>;
  async delete(id: string): Promise<void>;
}
```

**提供给数据分析智能体**：
```typescript
interface AnalysisQueries {
  getSpendingTrends(userId: string, period: string): Promise<TrendData[]>;
  getCategoryDistribution(userId: string, dateRange: DateRange): Promise<CategoryData[]>;
  detectAnomalies(userId: string, threshold: number): Promise<Anomaly[]>;
}
```

## 快速调用

**安装依赖**：
```bash
cd backend
npm install mongoose
npm install -D @types/mongoose
```

**本地MongoDB启动**：
```bash
# macOS
brew services start mongodb-community

# 或使用Docker
docker run -d -p 27017:27017 --name mongodb mongo:5.0
```

**创建模型文件**：
```typescript
// backend/src/models/User.ts
import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profile: {
    firstName: String,
    avatar: String,
    currency: { type: String, default: 'CNY' },
    timezone: { type: String, default: 'Asia/Shanghai' }
  },
  preferences: {
    defaultView: { type: String, enum: ['monthly', 'weekly', 'yearly'], default: 'monthly' },
    budgetAlerts: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true }
  }
}, { timestamps: true });

userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });

export const User = mongoose.model('User', userSchema);
```

**创建索引脚本**：
```typescript
// backend/src/scripts/createIndexes.ts
import mongoose from 'mongoose';
import { Expense } from '../models/Expense';
import { Budget } from '../models/Budget';
import { Category } from '../models/Category';
import { Tag } from '../models/Tag';

async function createIndexes() {
  await mongoose.connect(process.env.MONGODB_URI!);
  
  await Expense.collection.createIndex({ userId: 1, date: -1 });
  await Expense.collection.createIndex({ userId: 1, category: 1 });
  await Budget.collection.createIndex({ userId: 1, isActive: 1 });
  await Category.collection.createIndex({ userId: 1, name: 1 });
  await Tag.collection.createIndex({ userId: 1, usageCount: -1 });
  
  console.log('Indexes created successfully');
  process.exit(0);
}

createIndexes();
```

## 版本信息

**配置版本**：1.0  
**最后更新**：2026-02-04