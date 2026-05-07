import fs from 'fs'
import path from 'path'
import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'

const workspaceRoot = process.cwd()
const dataDir = path.join(workspaceRoot, 'data')
const defaultDbPath = path.join(dataDir, 'gallery.db')
const uploadsDir = path.join(workspaceRoot, 'uploads')

let dbInstance: Database.Database | null = null

export type ImageRow = {
  id: number
  title: string
  description: string
  category: string
  tags_json: string
  file_name: string
  file_path: string
  source_url: string | null
  mime_type: string
  file_size: number
  width: number | null
  height: number | null
  uploader_id: number
  uploader_name: string
  favorite_count: number
  comment_count: number
  download_count: number
  created_at: string
  is_favorited?: number
}

export type CommentRow = {
  id: number
  image_id: number
  user_id: number
  content: string
  created_at: string
  nickname: string
  image_title?: string
}

export type UserRow = {
  id: number
  email: string
  password_hash: string
  nickname: string
  role: 'user' | 'admin'
  avatar_url: string | null
  created_at: string
}

function ensureDirectories() {
  fs.mkdirSync(dataDir, { recursive: true })
  fs.mkdirSync(uploadsDir, { recursive: true })
}

function createTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      avatar_url TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uploader_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '未分类',
      tags_json TEXT NOT NULL DEFAULT '[]',
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      source_url TEXT,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      width INTEGER,
      height INTEGER,
      download_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (uploader_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (image_id) REFERENCES images(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (image_id) REFERENCES images(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(image_id, user_id)
    );

    CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_images_uploader_id ON images(uploader_id);
    CREATE INDEX IF NOT EXISTS idx_comments_image_id ON comments(image_id);
    CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
  `)
}

function seedDatabase(db: Database.Database) {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }
  if (userCount.count > 0) {
    return
  }

  const passwordHash = bcrypt.hashSync('demo1234', 10)
  const insertUser = db.prepare(`
    INSERT INTO users (email, password_hash, nickname, role, avatar_url)
    VALUES (@email, @password_hash, @nickname, @role, @avatar_url)
  `)

  insertUser.run({
    email: 'admin@gallery.local',
    password_hash: passwordHash,
    nickname: '策展管理员',
    role: 'admin',
    avatar_url: null,
  })
  insertUser.run({
    email: 'demo@gallery.local',
    password_hash: passwordHash,
    nickname: '光影旅人',
    role: 'user',
    avatar_url: null,
  })

  const imageSeeds = [
    {
      uploader_id: 2,
      title: '暮色海岸',
      description: '晚霞映照下的海岸线，适合作为摄影灵感与封面素材。',
      category: '风景',
      tags_json: JSON.stringify(['海岸', '黄昏', '摄影']),
      file_name: 'coastal-dusk.webp',
      file_path: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=cinematic%20coastal%20sunset%20with%20golden%20light%2C%20detailed%20shoreline%2C%20realistic%20photography%2C%20magazine%20quality&image_size=landscape_16_9',
      source_url: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=cinematic%20coastal%20sunset%20with%20golden%20light%2C%20detailed%20shoreline%2C%20realistic%20photography%2C%20magazine%20quality&image_size=landscape_16_9',
      mime_type: 'image/webp',
      file_size: 420000,
      width: 1600,
      height: 900,
    },
    {
      uploader_id: 2,
      title: '霓虹雨巷',
      description: '城市夜景与霓虹光影的交错，适合视觉展示与创意灵感收集。',
      category: '城市',
      tags_json: JSON.stringify(['城市', '霓虹', '夜景']),
      file_name: 'neon-alley.webp',
      file_path: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=rainy%20neon%20city%20alley%20at%20night%2C%20reflective%20street%2C%20realistic%20cinematic%20photo%2C%20high%20detail&image_size=portrait_16_9',
      source_url: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=rainy%20neon%20city%20alley%20at%20night%2C%20reflective%20street%2C%20realistic%20cinematic%20photo%2C%20high%20detail&image_size=portrait_16_9',
      mime_type: 'image/webp',
      file_size: 390000,
      width: 900,
      height: 1600,
    },
    {
      uploader_id: 2,
      title: '静物工坊',
      description: '木质桌面上的设计工具与静物构图，适合素材库与设计展示。',
      category: '设计',
      tags_json: JSON.stringify(['静物', '设计', '工作台']),
      file_name: 'studio-still-life.webp',
      file_path: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=editorial%20still%20life%20workspace%20with%20design%20tools%2C%20warm%20wood%20desk%2C%20soft%20light%2C%20high-end%20product%20photography&image_size=landscape_4_3',
      source_url: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=editorial%20still%20life%20workspace%20with%20design%20tools%2C%20warm%20wood%20desk%2C%20soft%20light%2C%20high-end%20product%20photography&image_size=landscape_4_3',
      mime_type: 'image/webp',
      file_size: 360000,
      width: 1400,
      height: 1050,
    },
    {
      uploader_id: 2,
      title: '薄雾森林',
      description: '带有层次感的薄雾森林场景，适合自然风景类作品展示。',
      category: '自然',
      tags_json: JSON.stringify(['森林', '薄雾', '自然']),
      file_name: 'misty-forest.webp',
      file_path: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=misty%20forest%20path%20at%20dawn%2C%20volumetric%20fog%2C%20lush%20greenery%2C%20realistic%20landscape%20photography&image_size=landscape_16_9',
      source_url: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=misty%20forest%20path%20at%20dawn%2C%20volumetric%20fog%2C%20lush%20greenery%2C%20realistic%20landscape%20photography&image_size=landscape_16_9',
      mime_type: 'image/webp',
      file_size: 440000,
      width: 1600,
      height: 900,
    },
  ]

  const insertImage = db.prepare(`
    INSERT INTO images (
      uploader_id, title, description, category, tags_json,
      file_name, file_path, source_url, mime_type, file_size, width, height
    ) VALUES (
      @uploader_id, @title, @description, @category, @tags_json,
      @file_name, @file_path, @source_url, @mime_type, @file_size, @width, @height
    )
  `)

  for (const item of imageSeeds) {
    insertImage.run(item)
  }

  db.prepare('INSERT INTO comments (image_id, user_id, content) VALUES (?, ?, ?)').run(1, 1, '这张海岸色调很高级，适合做首页焦点图。')
  db.prepare('INSERT INTO comments (image_id, user_id, content) VALUES (?, ?, ?)').run(2, 2, '雨巷的氛围感非常强，收藏了。')
  db.prepare('INSERT INTO favorites (image_id, user_id) VALUES (?, ?)').run(1, 1)
  db.prepare('INSERT INTO favorites (image_id, user_id) VALUES (?, ?)').run(2, 2)
}

export function getUploadsDir() {
  ensureDirectories()
  return uploadsDir
}

export function getDb() {
  if (dbInstance) {
    return dbInstance
  }

  ensureDirectories()
  const dbPath = process.env.DB_PATH || defaultDbPath
  dbInstance = new Database(dbPath)
  dbInstance.pragma('journal_mode = WAL')
  createTables(dbInstance)
  seedDatabase(dbInstance)
  return dbInstance
}

export function resetDbForTests() {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
}
