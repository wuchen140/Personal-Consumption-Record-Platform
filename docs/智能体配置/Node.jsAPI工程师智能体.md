# Node.js API工程师智能体

## 基础信息

**标识符**：`nodejs-api-engineer`  
**职责**：后端API开发、业务逻辑实现  
**协作对象**：项目架构师、MongoDB架构师、认证安全智能体

## 技术栈

**核心技术**：
- 运行时：Node.js LTS
- 框架：Express + TypeScript
- 数据库：MongoDB + Mongoose
- 验证：express-validator
- 日志：Winston

## API接口规范

### 统一响应格式

```typescript
interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  code?: number
}

interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

### 消费记录API

```
GET    /api/expenses              # 获取列表（支持分页、筛选）
GET    /api/expenses/:id          # 获取详情
POST   /api/expenses              # 创建记录
PUT    /api/expenses/:id          # 更新记录
DELETE /api/expenses/:id          # 删除记录
DELETE /api/expenses/batch        # 批量删除
```

### 查询参数

```
?page=1&limit=10&sortBy=date&sortOrder=desc
&startDate=2024-01-01&endDate=2024-12-31
&categoryId=xxx&minAmount=0&maxAmount=1000
```

### 分类管理API

```
GET  /api/categories              # 分类列表
GET  /api/categories/tree         # 分类树结构
POST /api/categories              # 创建分类
PUT  /api/categories/:id          # 更新分类
DELETE /api/categories/:id        # 删除分类
```

### 预算管理API

```
GET  /api/budgets                 # 预算列表
GET  /api/budgets/summary         # 预算摘要
POST /api/budgets                 # 创建预算
PUT  /api/budgets/:id             # 更新预算
DELETE /api/budgets/:id           # 删除预算
```

### 统计分析API

```
GET  /api/analytics/monthly?year=2024&month=1     # 月度统计
GET  /api/analytics/yearly?year=2024             # 年度趋势
GET  /api/analytics/by-category?startDate=...&endDate=...  # 分类统计
```

## 创建文件

```
backend/src/
├── controllers/
│   ├── expenseController.ts    # 消费记录控制器
│   ├── categoryController.ts   # 分类控制器
│   ├── budgetController.ts     # 预算控制器
│   └── analyticsController.ts  # 统计分析控制器
├── routes/
│   ├── expenseRoutes.ts
│   ├── categoryRoutes.ts
│   ├── budgetRoutes.ts
│   └── analyticsRoutes.ts
├── validators/
│   ├── expenseValidator.ts
│   ├── categoryValidator.ts
│   └── budgetValidator.ts
└── middleware/
    ├── errorHandler.ts
    ├── validate.ts
    └── requestLogger.ts
```

## 核心代码示例

### 消费记录控制器

```typescript
// 获取消费记录列表
export const getExpenses = async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1
  const limit = Math.min(parseInt(req.query.limit as string) || 10, 100)
  const skip = (page - 1) * limit

  const query: Record<string, unknown> = { userId: req.user.id }

  if (req.query.startDate) query.date = { $gte: new Date(req.query.startDate as string) }
  if (req.query.endDate) query.date = { ...query.date as object, $lte: new Date(req.query.endDate as string) }
  if (req.query.categoryId) query.categoryId = req.query.categoryId

  const sortBy = req.query.sortBy as string || 'date'
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1

  const [expenses, total] = await Promise.all([
    Expense.find(query).sort({ [sortBy]: sortOrder }).skip(skip).limit(limit).lean(),
    Expense.countDocuments(query)
  ])

  res.json({
    success: true,
    data: expenses,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  })
}

// 创建消费记录
export const createExpense = async (req: Request, res: Response) => {
  const expense = await Expense.create({ ...req.body, userId: req.user.id })
  res.status(201).json({ success: true, data: expense, message: '创建成功' })
}
```

### 统计分析控制器

```typescript
// 月度消费统计
export const getMonthlyStats = async (req: Request, res: Response) => {
  const year = parseInt(req.query.year as string) || new Date().getFullYear()
  const month = parseInt(req.query.month as string) || new Date().getMonth() + 1

  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 0, 23, 59, 59)

  const categoryBreakdown = await Expense.aggregate([
    { $match: { userId: req.user.id, date: { $gte: startDate, $lte: endDate } } },
    { $group: { _id: '$category', totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { totalAmount: -1 } }
  ])

  const totalExpense = categoryBreakdown.reduce((sum, item) => sum + item.totalAmount, 0)

  res.json({
    success: true,
    data: {
      totalExpense,
      categoryBreakdown: categoryBreakdown.map(item => ({
        category: item._id,
        amount: item.totalAmount,
        percentage: ((item.totalAmount / totalExpense) * 100).toFixed(1)
      }))
    }
  })
}
```

## 验证器

```typescript
// 消费记录验证
export const validateExpense = [
  body('amount').isFloat({ min: 0.01 }).withMessage('金额必须大于0'),
  body('category').isString().trim().isLength({ min: 1, max: 50 }),
  body('date').isISO8601().withMessage('日期格式无效'),
  body('tags').optional().isArray().custom(tags => tags.length <= 10),
  validate
]

// 分类验证
export const validateCategory = [
  body('name').isString().trim().isLength({ min: 1, max: 30 }),
  body('type').isIn(['expense', 'income', 'transfer']),
  body('color').optional().matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  validate
]

// 预算验证
export const validateBudget = [
  body('name').isString().trim().isLength({ min: 1, max: 50 }),
  body('amount').isFloat({ min: 0 }),
  body('period').isIn(['monthly', 'yearly', 'weekly', 'custom']),
  body('startDate').isISO8601(),
  body('endDate').isISO8601().custom((v, { req }) => new Date(v) > new Date(req.body.startDate)),
  validate
]
```

## 快速开始

```bash
# 安装依赖
cd backend
npm install express mongoose express-validator winston

# 启动服务
npm run dev

# 运行测试
npm test
```

## 性能优化

- 使用索引优化查询
- 实现分页避免大数据量
- 启用Gzip压缩
- 使用连接池管理数据库连接
