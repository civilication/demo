import jwt from 'jsonwebtoken'
import type { User } from '../../shared/types.js'
import type { UserRow } from './database.js'

const defaultSecret = 'gallery-secret-key'

function getJwtSecret() {
  return process.env.JWT_SECRET || defaultSecret
}

export function signToken(userId: number) {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: '7d' })
}

export function verifyToken(token: string) {
  return jwt.verify(token, getJwtSecret()) as { userId: number }
}

export function serializeUser(user: UserRow): User {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    role: user.role,
    avatarUrl: user.avatar_url || undefined,
    createdAt: user.created_at,
  }
}
