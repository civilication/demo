# 图片存放展示平台

一个基于 React + Express + SQLite 的全栈图片平台，支持图片上传、下载、评论留言与收藏功能。

## 功能特性

- ✅ 用户注册/登录系统
- ✅ 图片上传与管理
- ✅ 图片展示与瀑布流布局
- ✅ 图片搜索、分类与排序
- ✅ 图片详情查看与下载
- ✅ 评论留言功能
- ✅ 收藏功能
- ✅ 个人中心（我的上传、我的收藏、我的评论）

## 技术栈

- **前端**: React 18 + TypeScript + Vite + Tailwind CSS
- **后端**: Express 4 + TypeScript + SQLite
- **状态管理**: Zustand
- **路由**: React Router
- **图标**: Lucide React

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器（前端 + 后端）
npm run dev
```

默认前端地址为 `http://localhost:5173`，后端地址为 `http://localhost:3001`。

## 演示账号

- 邮箱：`demo@gallery.local`
- 密码：`demo1234`

## 部署到线上

### 方式一：使用 Docker（推荐）

确保已安装 Docker 和 Docker Compose。

```bash
# 构建并启动容器
docker-compose up -d
```

服务将在 `http://localhost:3000` 运行。

### 方式二：传统部署

```bash
# 安装依赖
npm install

# 构建前端
npm run build

# 启动生产服务器
node api/server.ts
```

服务将在 `http://localhost:3000` 运行。

### 方式三：部署到云平台

#### Vercel 部署

1. 安装 Vercel CLI：`npm install -g vercel`
2. 登录：`vercel login`
3. 部署：`vercel --prod`

#### Netlify 部署

**方式一：通过 GitHub/GitLab 自动部署（推荐）**

1. **准备工作**：
   - 将项目上传到 GitHub/GitLab 仓库
   - 确保项目包含：`netlify.toml`、`package.json`

2. **部署步骤**：
   - 访问 [Netlify](https://www.netlify.com/) 并登录
   - 点击 "Add new site" → "Import an existing project"
   - 选择你的 Git 仓库
   - 在 "Build settings" 中：
     - **Build command**: `npm run build`
     - **Publish directory**: `dist`
   - 点击 "Deploy site"

3. **配置环境变量**（可选）：
   - 在 Netlify 控制台 → "Site settings" → "Environment variables"
   - 添加变量：`PORT`、`NODE_ENV`

4. **配置自定义域名**（可选）：
   - 在 "Site settings" → "Domain management" 中设置

**方式二：使用 Netlify CLI**

```bash
# 安装 Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 初始化项目（首次部署）
netlify init

# 部署到生产环境
netlify deploy --prod
```

**注意事项**：
- Netlify 默认只提供静态文件托管
- 如需后端 API，建议使用 **Netlify Functions** 或结合其他服务
- 对于全栈应用，推荐使用 Docker 部署到支持容器的平台

#### 其他云平台

项目已配置为支持以下平台：
- Vercel
- Netlify
- Heroku
- 阿里云/腾讯云等云服务器

### 环境变量（可选）

```bash
PORT=3000                    # 服务端口
NODE_ENV=production          # 运行环境
```

## 项目结构

```
.
├── api/                     # 后端代码
│   ├── lib/                 # 工具库
│   ├── middleware/          # 中间件
│   ├── routes/              # 路由
│   ├── app.ts               # Express 应用
│   └── server.ts            # 服务器入口
├── src/                     # 前端代码
│   ├── components/          # 组件
│   ├── pages/               # 页面
│   ├── store/               # 状态管理
│   ├── lib/                 # 工具库
│   └── App.tsx              # 应用入口
├── shared/                  # 共享类型定义
├── data/                    # SQLite 数据库文件
├── uploads/                 # 上传图片存储目录
├── dist/                    # 前端构建产物
└── Dockerfile               # Docker 配置
```

## API 接口

| 方法 | 接口 | 用途 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户 |
| GET | /api/images | 获取图片列表 |
| POST | /api/images | 上传图片 |
| GET | /api/images/:id | 获取图片详情 |
| DELETE | /api/images/:id | 删除图片 |
| GET | /api/images/:id/download | 下载图片 |
| GET | /api/images/:id/comments | 获取评论 |
| POST | /api/images/:id/comments | 发表评论 |
| POST | /api/images/:id/favorite | 收藏图片 |
| DELETE | /api/images/:id/favorite | 取消收藏 |
| GET | /api/me/uploads | 我的上传 |
| GET | /api/me/favorites | 我的收藏 |
| GET | /api/me/comments | 我的评论 |

## 数据库结构

- **users**: 用户信息
- **images**: 图片信息
- **comments**: 评论信息
- **favorites**: 收藏信息

## 许可证

MIT License