import type { NextFunction, Request, Response } from 'express'
import { serializeUser, verifyToken } from '../lib/auth.js'
import { getDb, type UserRow } from '../lib/database.js'

type AuthedRequest = Request & {
  authUser?: UserRow
}

function findToken(req: Request) {
  const authorization = req.headers.authorization
  if (!authorization?.startsWith('Bearer ')) {
    return null
  }
  return authorization.slice('Bearer '.length)
}

export function attachOptionalUser(req: Request, _res: Response, next: NextFunction) {
  const token = findToken(req)
  if (!token) {
    next()
    return
  }

  try {
    const payload = verifyToken(token)
    const db = getDb()
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.userId) as UserRow | undefined
    if (user) {
      ;(req as AuthedRequest).authUser = user
    }
  } catch {
    // Ignore invalid token on public routes.
  }

  next()
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = findToken(req)
  if (!token) {
    res.status(401).json({ success: false, message: '请先登录后再继续操作。' })
    return
  }

  try {
    const payload = verifyToken(token)
    const db = getDb()
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.userId) as UserRow | undefined
    if (!user) {
      res.status(401).json({ success: false, message: '登录状态已失效，请重新登录。' })
      return
    }
    ;(req as AuthedRequest).authUser = user
    next()
  } catch {
    res.status(401).json({ success: false, message: '登录状态无效，请重新登录。' })
  }
}

export function getAuthUser(req: Request) {
  const user = (req as AuthedRequest).authUser
  if (!user) {
    throw new Error('Missing auth user')
  }
  return serializeUser(user)
}

export function getAuthUserRow(req: Request) {
  const user = (req as AuthedRequest).authUser
  if (!user) {
    throw new Error('Missing auth user')
  }
  return user
}
