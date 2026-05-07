export interface User {
  id: number
  email: string
  nickname: string
  role: 'user' | 'admin'
  avatarUrl?: string
  createdAt: string
}

export interface AuthPayload {
  token: string
  user: User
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
  width?: number | null
  height?: number | null
  fileSize: number
  uploaderId: number
  uploaderName: string
  favoriteCount: number
  commentCount: number
  downloadCount: number
  createdAt: string
  isFavorited?: boolean
}

export interface CommentItem {
  id: number
  imageId: number
  userId: number
  nickname: string
  content: string
  createdAt: string
}

export interface ProfileCommentItem extends CommentItem {
  imageTitle: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}
