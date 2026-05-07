import fs from 'fs'
import path from 'path'
import { Router, type Request, type Response } from 'express'
import multer from 'multer'
import { resolveFileUrl, serializeComment, serializeImage } from '../lib/images.js'
import { getDb, getUploadsDir, type CommentRow, type ImageRow } from '../lib/database.js'
import { attachOptionalUser, getAuthUser, getAuthUserRow, requireAuth } from '../middleware/auth.js'

const router = Router()
const uploadsDir = getUploadsDir()

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname) || '.png'
    cb(null, `${Date.now()}-${Math.random().toString(16).slice(2)}${extension}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
      return
    }
    cb(new Error('仅支持上传图片文件。'))
  },
})

function buildImageQuery(currentUserId?: number) {
  const favoritedSelect = currentUserId
    ? `, EXISTS(SELECT 1 FROM favorites f2 WHERE f2.image_id = images.id AND f2.user_id = ${Number(currentUserId)}) AS is_favorited`
    : ', 0 AS is_favorited'

  return `
    SELECT
      images.*, users.nickname AS uploader_name,
      (SELECT COUNT(*) FROM favorites WHERE image_id = images.id) AS favorite_count,
      (SELECT COUNT(*) FROM comments WHERE image_id = images.id) AS comment_count
      ${favoritedSelect}
    FROM images
    JOIN users ON users.id = images.uploader_id
  `
}

router.get('/', attachOptionalUser, (req: Request, res: Response) => {
  const db = getDb()
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : ''
  const sort = req.query.sort === 'popular' ? 'popular' : 'latest'
  const authUser = (req as Request & { authUser?: { id: number } }).authUser

  const conditions: string[] = []
  const params: string[] = []

  if (search) {
    conditions.push('(images.title LIKE ? OR images.description LIKE ? OR images.tags_json LIKE ?)')
    params.push(`%${search}%`, `%${search}%`, `%${search}%`)
  }

  if (category) {
    conditions.push('images.category = ?')
    params.push(category)
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const orderBy = sort === 'popular'
    ? 'ORDER BY favorite_count DESC, comment_count DESC, images.created_at DESC'
    : 'ORDER BY images.created_at DESC'

  const rows = db.prepare(`
    ${buildImageQuery(authUser?.id)}
    ${whereClause}
    ${orderBy}
  `).all(...params) as ImageRow[]

  res.json({ success: true, data: rows.map((row) => serializeImage(req, row)) })
})

router.get('/:id', attachOptionalUser, (req: Request, res: Response) => {
  const db = getDb()
  const authUser = (req as Request & { authUser?: { id: number } }).authUser
  const row = db.prepare(`
    ${buildImageQuery(authUser?.id)}
    WHERE images.id = ?
  `).get(req.params.id) as ImageRow | undefined

  if (!row) {
    res.status(404).json({ success: false, message: '图片不存在或已被删除。' })
    return
  }

  res.json({ success: true, data: serializeImage(req, row) })
})

router.get('/:id/comments', (req: Request, res: Response) => {
  const db = getDb()
  const imageExists = db.prepare('SELECT id FROM images WHERE id = ?').get(req.params.id) as { id: number } | undefined
  if (!imageExists) {
    res.status(404).json({ success: false, message: '图片不存在。' })
    return
  }

  const rows = db.prepare(`
    SELECT comments.*, users.nickname
    FROM comments
    JOIN users ON users.id = comments.user_id
    WHERE comments.image_id = ?
    ORDER BY comments.created_at DESC, comments.id DESC
  `).all(req.params.id) as CommentRow[]

  res.json({ success: true, data: rows.map(serializeComment) })
})

router.post('/:id/comments', requireAuth, (req: Request, res: Response) => {
  const content = typeof req.body.content === 'string' ? req.body.content.trim() : ''
  if (!content) {
    res.status(400).json({ success: false, message: '评论内容不能为空。' })
    return
  }

  const db = getDb()
  const imageExists = db.prepare('SELECT id FROM images WHERE id = ?').get(req.params.id) as { id: number } | undefined
  if (!imageExists) {
    res.status(404).json({ success: false, message: '图片不存在。' })
    return
  }

  const user = getAuthUser(req)
  const result = db.prepare(`
    INSERT INTO comments (image_id, user_id, content)
    VALUES (?, ?, ?)
  `).run(req.params.id, user.id, content)

  const row = db.prepare(`
    SELECT comments.*, users.nickname
    FROM comments
    JOIN users ON users.id = comments.user_id
    WHERE comments.id = ?
  `).get(result.lastInsertRowid) as CommentRow

  res.status(201).json({ success: true, data: serializeComment(row) })
})

router.post('/:id/favorite', requireAuth, (req: Request, res: Response) => {
  const db = getDb()
  const imageExists = db.prepare('SELECT id FROM images WHERE id = ?').get(req.params.id) as { id: number } | undefined
  if (!imageExists) {
    res.status(404).json({ success: false, message: '图片不存在。' })
    return
  }

  const user = getAuthUser(req)
  db.prepare('INSERT OR IGNORE INTO favorites (image_id, user_id) VALUES (?, ?)').run(req.params.id, user.id)
  res.json({ success: true, data: { imageId: Number(req.params.id), favorited: true } })
})

router.delete('/:id/favorite', requireAuth, (req: Request, res: Response) => {
  const db = getDb()
  const user = getAuthUser(req)
  db.prepare('DELETE FROM favorites WHERE image_id = ? AND user_id = ?').run(req.params.id, user.id)
  res.json({ success: true, data: { imageId: Number(req.params.id), favorited: false } })
})

router.post('/', requireAuth, upload.single('file'), (req: Request, res: Response) => {
  const file = req.file
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : ''
  const description = typeof req.body.description === 'string' ? req.body.description.trim() : ''
  const category = typeof req.body.category === 'string' ? req.body.category.trim() : '未分类'
  const tags = typeof req.body.tags === 'string'
    ? req.body.tags.split(',').map((item: string) => item.trim()).filter(Boolean)
    : []

  if (!file) {
    res.status(400).json({ success: false, message: '请先选择一张图片。' })
    return
  }

  if (!title) {
    res.status(400).json({ success: false, message: '图片标题不能为空。' })
    return
  }

  const db = getDb()
  const user = getAuthUser(req)
  const result = db.prepare(`
    INSERT INTO images (
      uploader_id, title, description, category, tags_json,
      file_name, file_path, source_url, mime_type, file_size
    ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
  `).run(
    user.id,
    title,
    description,
    category || '未分类',
    JSON.stringify(tags),
    file.filename,
    `/uploads/${file.filename}`,
    file.mimetype,
    file.size,
  )

  const row = db.prepare(`
    ${buildImageQuery(user.id)}
    WHERE images.id = ?
  `).get(result.lastInsertRowid) as ImageRow

  res.status(201).json({ success: true, data: serializeImage(req, row) })
})

router.get('/:id/download', (req: Request, res: Response) => {
  const db = getDb()
  const row = db.prepare(`
    ${buildImageQuery()}
    WHERE images.id = ?
  `).get(req.params.id) as ImageRow | undefined

  if (!row) {
    res.status(404).json({ success: false, message: '图片不存在。' })
    return
  }

  db.prepare('UPDATE images SET download_count = download_count + 1 WHERE id = ?').run(req.params.id)

  if (row.source_url) {
    res.redirect(row.source_url)
    return
  }

  const absolutePath = path.join(uploadsDir, row.file_name)
  if (!fs.existsSync(absolutePath)) {
    res.status(404).json({ success: false, message: '源文件不存在。' })
    return
  }

  res.download(absolutePath, row.file_name)
})

router.delete('/:id', requireAuth, (req: Request, res: Response) => {
  const db = getDb()
  const user = getAuthUserRow(req)
  const row = db.prepare('SELECT * FROM images WHERE id = ?').get(req.params.id) as {
    id: number
    uploader_id: number
    file_name: string
    source_url: string | null
  } | undefined

  if (!row) {
    res.status(404).json({ success: false, message: '图片不存在。' })
    return
  }

  if (row.uploader_id !== user.id && user.role !== 'admin') {
    res.status(403).json({ success: false, message: '你没有权限删除这张图片。' })
    return
  }

  db.prepare('DELETE FROM favorites WHERE image_id = ?').run(req.params.id)
  db.prepare('DELETE FROM comments WHERE image_id = ?').run(req.params.id)
  db.prepare('DELETE FROM images WHERE id = ?').run(req.params.id)

  if (!row.source_url) {
    const absolutePath = path.join(uploadsDir, row.file_name)
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath)
    }
  }

  res.json({ success: true, data: { deleted: true } })
})

router.get('/:id/file-url', (req: Request, res: Response) => {
  const db = getDb()
  const row = db.prepare('SELECT file_path, source_url FROM images WHERE id = ?').get(req.params.id) as Pick<ImageRow, 'file_path' | 'source_url'> | undefined
  if (!row) {
    res.status(404).json({ success: false, message: '图片不存在。' })
    return
  }
  res.json({ success: true, data: { fileUrl: resolveFileUrl(req, row) } })
})

export default router
