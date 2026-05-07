import cors from 'cors'
import dotenv from 'dotenv'
import express, { type NextFunction, type Request, type Response } from 'express'
import authRoutes from './routes/auth.js'
import imageRoutes from './routes/images.js'
import meRoutes from './routes/me.js'
import { getDb, getUploadsDir } from './lib/database.js'

dotenv.config()
getDb()

const app = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use('/uploads', express.static(getUploadsDir()))

app.use('/api/auth', authRoutes)
app.use('/api/images', imageRoutes)
app.use('/api/me', meRoutes)

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ success: true, data: { status: 'ok' } })
})

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: '接口不存在。' })
})

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  void _next
  if (error.message.includes('仅支持上传图片文件')) {
    res.status(400).json({ success: false, message: error.message })
    return
  }
  if (error.message.includes('File too large')) {
    res.status(400).json({ success: false, message: '单张图片大小不能超过 10MB。' })
    return
  }
  console.error(error)
  res.status(500).json({ success: false, message: '服务器内部错误，请稍后重试。' })
})

export default app
