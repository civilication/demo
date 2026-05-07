import { Router, type Request, type Response } from 'express'
import bcrypt from 'bcryptjs'
import { serializeUser, signToken } from '../lib/auth.js'
import { getDb, type UserRow } from '../lib/database.js'
import { getAuthUserRow, requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/register', (req: Request, res: Response) => {
  const { email, password, nickname } = req.body as {
    email?: string
    password?: string
    nickname?: string
  }

  if (!email || !password || !nickname) {
    res.status(400).json({ success: false, message: '请完整填写邮箱、昵称和密码。' })
    return
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, message: '密码长度至少需要 6 位。' })
    return
  }

  const db = getDb()
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: number } | undefined
  if (existing) {
    res.status(409).json({ success: false, message: '该邮箱已注册，请直接登录。' })
    return
  }

  const passwordHash = bcrypt.hashSync(password, 10)
  const result = db.prepare(`
    INSERT INTO users (email, password_hash, nickname, role)
    VALUES (?, ?, ?, 'user')
  `).run(email, passwordHash, nickname)

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as UserRow
  res.status(201).json({
    success: true,
    data: {
      token: signToken(user.id),
      user: serializeUser(user),
    },
  })
})

router.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string }
  if (!email || !password) {
    res.status(400).json({ success: false, message: '请输入邮箱和密码。' })
    return
  }

  const db = getDb()
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    res.status(401).json({ success: false, message: '邮箱或密码错误。' })
    return
  }

  res.json({
    success: true,
    data: {
      token: signToken(user.id),
      user: serializeUser(user),
    },
  })
})

router.get('/me', requireAuth, (req: Request, res: Response) => {
  const user = getAuthUserRow(req)
  res.json({ success: true, data: serializeUser(user) })
})

export default router
