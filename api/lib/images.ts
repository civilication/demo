import type { Request } from 'express'
import type { CommentItem, ImageItem } from '../../shared/types.js'
import type { CommentRow, ImageRow } from './database.js'

function parseTags(raw: string) {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function resolveFileUrl(req: Request, row: Pick<ImageRow, 'file_path' | 'source_url'>) {
  const candidate = row.source_url || row.file_path
  if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
    return candidate
  }
  return `${req.protocol}://${req.get('host')}${candidate}`
}

export function serializeImage(req: Request, row: ImageRow): ImageItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    tags: parseTags(row.tags_json),
    fileName: row.file_name,
    fileUrl: resolveFileUrl(req, row),
    mimeType: row.mime_type,
    width: row.width,
    height: row.height,
    fileSize: row.file_size,
    uploaderId: row.uploader_id,
    uploaderName: row.uploader_name,
    favoriteCount: Number(row.favorite_count || 0),
    commentCount: Number(row.comment_count || 0),
    downloadCount: Number(row.download_count || 0),
    createdAt: row.created_at,
    isFavorited: Boolean(row.is_favorited),
  }
}

export function serializeComment(row: CommentRow): CommentItem {
  return {
    id: row.id,
    imageId: row.image_id,
    userId: row.user_id,
    nickname: row.nickname,
    content: row.content,
    createdAt: row.created_at,
  }
}
