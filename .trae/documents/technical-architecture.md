## 1. 架构设计
平台采用前后端分离的全栈架构：前端负责图片展示、上传交互与用户状态；后端负责认证、文件上传、图片元数据管理、评论收藏下载接口；数据层使用 SQLite 存储业务数据，本地文件系统存储图片原文件。

```mermaid
flowchart LR
    A["用户浏览器 / React 前端"] --> B["Express API 服务"]
    B --> C["SQLite 数据库"]
    B --> D["本地文件存储 uploads/"]
    B --> E["认证中间件"]
```

## 2. 技术说明
- 前端：React 18 + TypeScript + Vite + Tailwind CSS + React Router + Zustand。
- 后端：Express 4 + TypeScript + Multer + better-sqlite3。
- 数据库：SQLite，适合单机部署与轻量内容平台快速落地。
- 文件存储：本地磁盘 `uploads/` 目录，数据库仅记录路径、文件名、尺寸、类型等元数据。
- 鉴权方式：JWT + HttpOnly Cookie 或 Bearer Token，优先实现 Bearer Token 以便前后端调试。
- 测试方案：Vitest 覆盖前端基础组件与状态逻辑；接口使用脚本或 `curl` 做上传、评论、收藏、下载链路验证。

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 首页，展示推荐图片与筛选入口 |
| /login | 登录与注册页 |
| /upload | 上传图片页，仅登录用户可访问 |
| /images/:id | 图片详情页，展示图片信息、评论、收藏与下载 |
| /me | 个人中心，展示我的上传、收藏和评论 |

## 4. API 定义

### 4.1 TypeScript 数据结构
```ts
export interface User {
  id: number
  email: string
  nickname: string
  avatarUrl?: string
  createdAt: string
}

export interface ImageItem {
  id: number
  title: string
  description: string
  category: string
  tags: string[]
  fileName: string
  fileUrl: string
  mimeType: string
  width?: number
  height?: number
  fileSize: number
  uploaderId: number
  uploaderName: string
  favoriteCount: number
  commentCount: number
  downloadCount: number
  createdAt: string
}

export interface CommentItem {
  id: number
  imageId: number
  userId: number
  nickname: string
  content: string
  createdAt: string
}
```

### 4.2 接口清单
| 方法 | 接口 | 用途 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前登录用户 |
| GET | /api/images | 获取图片列表，支持搜索、分类、排序 |
| GET | /api/images/:id | 获取图片详情 |
| POST | /api/images | 上传图片与元数据 |
| GET | /api/images/:id/download | 下载图片并累计下载次数 |
| DELETE | /api/images/:id | 删除本人图片或管理员删除 |
| GET | /api/images/:id/comments | 获取图片评论列表 |
| POST | /api/images/:id/comments | 发表评论 |
| POST | /api/images/:id/favorite | 收藏图片 |
| DELETE | /api/images/:id/favorite | 取消收藏 |
| GET | /api/me/uploads | 获取我的上传列表 |
| GET | /api/me/favorites | 获取我的收藏列表 |
| GET | /api/me/comments | 获取我的评论列表 |

### 4.3 关键请求与响应示例
```ts
// POST /api/images
type UploadImageRequest = FormData // file, title, description, category, tags

type UploadImageResponse = {
  success: true
  data: ImageItem
}

// POST /api/images/:id/comments
type CreateCommentRequest = {
  content: string
}

type CreateCommentResponse = {
  success: true
  data: CommentItem
}
```

## 5. 服务端架构图
```mermaid
flowchart TD
    A["Route 路由层"] --> B["Controller 控制器层"]
    B --> C["Service 业务层"]
    C --> D["Repository 数据访问层"]
    D --> E["SQLite 数据库"]
    C --> F["文件存储服务"]
    B --> G["认证与校验中间件"]
```

## 6. 数据模型
### 6.1 数据模型定义
```mermaid
erDiagram
    USERS ||--o{ IMAGES : "uploads"
    USERS ||--o{ COMMENTS : "writes"
    USERS ||--o{ FAVORITES : "collects"
    IMAGES ||--o{ COMMENTS : "has"
    IMAGES ||--o{ FAVORITES : "has"

    USERS {
        INTEGER id PK
        TEXT email
        TEXT password_hash
        TEXT nickname
        TEXT avatar_url
        TEXT created_at
    }

    IMAGES {
        INTEGER id PK
        INTEGER uploader_id FK
        TEXT title
        TEXT description
        TEXT category
        TEXT tags_json
        TEXT file_name
        TEXT file_path
        TEXT mime_type
        INTEGER file_size
        INTEGER width
        INTEGER height
        INTEGER download_count
        TEXT created_at
    }

    COMMENTS {
        INTEGER id PK
        INTEGER image_id FK
        INTEGER user_id FK
        TEXT content
        TEXT created_at
    }

    FAVORITES {
        INTEGER id PK
        INTEGER image_id FK
        INTEGER user_id FK
        TEXT created_at
    }
```

### 6.2 数据定义语言
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nickname TEXT NOT NULL,
  avatar_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uploader_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '未分类',
  tags_json TEXT NOT NULL DEFAULT '[]',
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  width INTEGER,
  height INTEGER,
  download_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploader_id) REFERENCES users(id)
);

CREATE TABLE comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (image_id) REFERENCES images(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (image_id) REFERENCES images(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(image_id, user_id)
);

CREATE INDEX idx_images_created_at ON images(created_at DESC);
CREATE INDEX idx_images_uploader_id ON images(uploader_id);
CREATE INDEX idx_comments_image_id ON comments(image_id);
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
```

## 7. 实现约束与关键决策
- 上传接口使用 `multipart/form-data`，后端使用 Multer 处理文件。
- 图片静态访问路径由 Express 静态目录提供，例如 `/uploads/<filename>`。
- 评论与收藏都要求登录态，游客只可浏览与查看详情。
- 删除图片时需要同步删除对应评论、收藏及磁盘文件。
- 图片标签以 JSON 字符串存储，便于 SQLite 简化落地；后续如需复杂检索可迁移为标签关联表。
- 首版以单实例部署为目标，后续如需云存储可将文件服务抽象替换为对象存储。
