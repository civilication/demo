import { Router, type Request, type Response } from 'express'
import { getDb, type CommentRow, type ImageRow } from '../lib/database.js'
import { serializeComment, serializeImage } from '../lib/images.js'
import { getAuthUser, requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/uploads', (req: Request, res: Response) => {
  const db = getDb()
  const user = getAuthUser(req)
  const rows = db.prepare(`
    SELECT
      images.*, users.nickname AS uploader_name,
      (SELECT COUNT(*) FROM favorites WHERE image_id = images.id) AS favorite_count,
      (SELECT COUNT(*) FROM comments WHERE image_id = images.id) AS comment_count,
      0 AS is_favorited
    FROM images
    JOIN users ON users.id = images.uploader_id
    WHERE images.uploader_id = ?
    ORDER BY images.created_at DESC
  `).all(user.id) as ImageRow[]

  res.json({ success: true, data: rows.map((row) => serializeImage(req, row)) })
})

router.get('/favorites', (req: Request, res: Response) => {
  const db = getDb()
  const user = getAuthUser(req)
  const rows = db.prepare(`
    SELECT
      images.*, users.nickname AS uploader_name,
      (SELECT COUNT(*) FROM favorites WHERE image_id = images.id) AS favorite_count,
      (SELECT COUNT(*) FROM comments WHERE image_id = images.id) AS comment_count,
      1 AS is_favorited
    FROM favorites
    JOIN images ON images.id = favorites.image_id
    JOIN users ON users.id = images.uploader_id
    WHERE favorites.user_id = ?
    ORDER BY favorites.created_at DESC
  `).all(user.id) as ImageRow[]

  res.json({ success: true, data: rows.map((row) => serializeImage(req, row)) })
})

router.get('/comments', (req: Request, res: Response) => {
  const db = getDb()
  const user = getAuthUser(req)
  const rows = db.prepare(`
    SELECT comments.*, users.nickname, images.title AS image_title
    FROM comments
    JOIN users ON users.id = comments.user_id
    JOIN images ON images.id = comments.image_id
    WHERE comments.user_id = ?
    ORDER BY comments.created_at DESC
  `).all(user.id) as CommentRow[]

  res.json({
    success: true,
    data: rows.map((row) => ({
      ...serializeComment(row),
      imageTitle: row.image_title || '未命名图片',
    })),
  })
})

export default router
