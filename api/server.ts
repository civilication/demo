import path from 'path'
import { fileURLToPath } from 'url'
import express, { type Request, type Response } from 'express'
import app from './app.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.use(express.static(path.join(__dirname, '../dist')))

app.get('*', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../dist', 'index.html'))
})

const port = Number(process.env.PORT || 3000)

const server = app.listen(port, () => {
  console.log(`Server ready on port ${port}`)
})

process.on('SIGTERM', () => {
  server.close(() => process.exit(0))
})

process.on('SIGINT', () => {
  server.close(() => process.exit(0))
})
