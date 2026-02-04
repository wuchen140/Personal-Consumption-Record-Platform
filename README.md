# 个人消费记录平台

一个功能完善的个人消费管理网站，支持消费记录、数据分析、预算管理和可视化展示。

## 🚀 项目特性

- ✅ **用户认证系统** - 安全的注册/登录机制
- ✅ **消费记录管理** - 完整的CRUD操作
- ✅ **数据分析** - 月度/年度统计和趋势分析
- ✅ **数据可视化** - 图表展示和仪表盘
- ✅ **预算管理** - 预算设置和超支提醒
- ✅ **响应式设计** - 支持多设备访问

## 🏗️ 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **图表**: Chart.js + React-Chartjs-2
- **路由**: React Router DOM
- **HTTP客户端**: Axios

### 后端
- **运行时**: Node.js + Express
- **语言**: TypeScript
- **数据库**: MongoDB + Mongoose
- **认证**: JWT + bcrypt
- **安全**: Helmet + CORS + Rate Limiting

## 📁 项目结构

```
个人消费记录平台/
├── frontend/                 # React前端应用
│   ├── src/
│   │   ├── components/      # 公共组件
│   │   ├── pages/          # 页面组件
│   │   ├── hooks/          # 自定义Hooks
│   │   ├── utils/          # 工具函数
│   │   ├── types/          # TypeScript类型定义
│   │   └── styles/         # 样式文件
│   ├── public/             # 静态资源
│   └── package.json        # 依赖配置
├── backend/                # Node.js后端API
│   ├── src/
│   │   ├── controllers/    # 控制器
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由定义
│   │   ├── middleware/     # 中间件
│   │   ├── utils/          # 工具函数
│   │   └── config/         # 配置文件
│   └── package.json        # 依赖配置
├── database/               # 数据库配置和脚本
├── docs/                   # 项目文档
│   └── 任务分发计划.md     # 详细的任务分发计划
└── README.md               # 项目说明文档
```

## 🚀 快速开始

### 环境要求

- Node.js 16+ 
- MongoDB 4.4+
- npm 或 yarn

### 安装和运行

1. **克隆项目**
```bash
git clone <repository-url>
cd 个人消费记录平台
```

2. **安装依赖**
```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖  
cd ../backend
npm install
```

3. **环境配置**
```bash
# 复制环境变量文件
cp backend/.env.example backend/.env

# 编辑环境变量
vim backend/.env
```

4. **启动开发服务器**
```bash
# 启动后端服务 (终端1)
cd backend
npm run dev

# 启动前端服务 (终端2)  
cd frontend
npm run dev
```

5. **访问应用**
- 前端: http://localhost:3000
- 后端API: http://localhost:5000

## 📋 开发指南

### 代码规范

- 使用 TypeScript 严格模式
- ESLint + Prettier 代码格式化
- 统一的命名规范（camelCase）
- 函数级注释要求

### 提交规范

```bash
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建过程或辅助工具变动
```

### API接口规范

```typescript
// 统一响应格式
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  code: number;
}

// 分页参数
interface PaginationParams {
  page: number;
  limit: number;
  sort?: string;
}
```

## 🧩 智能体协作

本项目采用智能体协作开发模式，详细的任务分发计划请参考 [docs/任务分发计划.md](docs/任务分发计划.md)。

### 主要智能体

- **项目架构师**: 负责项目结构和环境配置
- **MongoDB架构师**: 负责数据库设计
- **认证安全智能体**: 负责用户认证系统
- **React界面工程师**: 负责前端界面开发
- **Node.js API工程师**: 负责后端API开发
- **数据分析智能体**: 负责数据统计和分析
- **可视化图表智能体**: 负责图表展示
- **预算管理智能体**: 负责预算管理功能

## 📊 功能模块

### 已完成功能
- [x] 项目基础架构搭建
- [x] 开发环境配置
- [x] 任务分发计划制定

### 开发中功能
- [ ] 用户认证系统
- [ ] 消费记录管理
- [ ] 数据统计分析
- [ ] 图表可视化
- [ ] 预算管理

## 🤝 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

- 项目主页: <repository-url>
- 问题反馈: [Issues](<repository-url>/issues)
- 讨论区: [Discussions](<repository-url>/discussions)

---

**开发团队**: 智能体协作开发小组  
**最后更新**: 2026-02-04