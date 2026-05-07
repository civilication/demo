import type { ApiResponse, AuthPayload, CommentItem, ImageItem, ProfileCommentItem, User } from '../../shared/types'

export const DEMO_CREDENTIALS = {
  email: 'demo@gallery.local',
  password: 'demo1234',
}

async function request<T>(input: RequestInfo, init?: RequestInit) {
  const response = await fetch(input, init)
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(payload?.message || '请求失败')
  }
  return payload as ApiResponse<T>
}

export async function register(payload: { email: string; password: string; nickname: string }) {
  return request<AuthPayload>('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function login(payload: { email: string; password: string }) {
  return request<AuthPayload>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function fetchMe(token: string) {
  return request<User>('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function fetchImages(query: URLSearchParams, token?: string) {
  return request<ImageItem[]>(`/api/images?${query.toString()}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })
}

export async function fetchImageDetail(id: string, token?: string) {
  return request<ImageItem>(`/api/images/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })
}

export async function fetchComments(id: string) {
  return request<CommentItem[]>(`/api/images/${id}/comments`)
}

export async function createComment(id: string, content: string, token: string) {
  return request<CommentItem>(`/api/images/${id}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ content }),
  })
}

export async function favoriteImage(id: number, token: string) {
  return request<{ imageId: number; favorited: boolean }>(`/api/images/${id}/favorite`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function unfavoriteImage(id: number, token: string) {
  return request<{ imageId: number; favorited: boolean }>(`/api/images/${id}/favorite`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function uploadImage(formData: FormData, token: string) {
  return request<ImageItem>('/api/images', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })
}

export async function deleteImage(id: number, token: string) {
  return request<{ deleted: boolean }>(`/api/images/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function fetchMyUploads(token: string) {
  return request<ImageItem[]>('/api/me/uploads', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function fetchMyFavorites(token: string) {
  return request<ImageItem[]>('/api/me/favorites', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function fetchMyComments(token: string) {
  return request<ProfileCommentItem[]>('/api/me/comments', {
    headers: { Authorization: `Bearer ${token}` },
  })
}
