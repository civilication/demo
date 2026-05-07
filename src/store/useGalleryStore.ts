import { create } from 'zustand'
import type { CommentItem, ImageItem, ProfileCommentItem, User } from '../../shared/types'
import {
  createComment,
  deleteImage,
  favoriteImage,
  fetchComments,
  fetchImageDetail,
  fetchImages,
  fetchMe,
  fetchMyComments,
  fetchMyFavorites,
  fetchMyUploads,
  login,
  register,
  unfavoriteImage,
  uploadImage,
} from '@/lib/api'

type SortMode = 'latest' | 'popular'

type AuthForm = {
  email: string
  password: string
  nickname?: string
}

type GalleryState = {
  token: string | null
  currentUser: User | null
  images: ImageItem[]
  featuredImage: ImageItem | null
  comments: CommentItem[]
  myUploads: ImageItem[]
  myFavorites: ImageItem[]
  myComments: ProfileCommentItem[]
  search: string
  category: string
  sort: SortMode
  loadingImages: boolean
  loadingDetail: boolean
  loadingProfile: boolean
  error: string | null
  setFilters: (payload: Partial<{ search: string; category: string; sort: SortMode }>) => void
  initialize: () => Promise<void>
  loginWithPassword: (payload: AuthForm) => Promise<void>
  registerAccount: (payload: Required<AuthForm>) => Promise<void>
  logout: () => void
  loadImages: () => Promise<void>
  loadImageDetail: (id: string) => Promise<ImageItem | null>
  loadComments: (id: string) => Promise<void>
  submitComment: (id: string, content: string) => Promise<void>
  toggleFavorite: (image: ImageItem) => Promise<void>
  uploadNewImage: (formData: FormData) => Promise<ImageItem>
  loadProfileData: () => Promise<void>
  removeImage: (id: number) => Promise<void>
  clearError: () => void
}

const initialToken = localStorage.getItem('gallery_token')

export const useGalleryStore = create<GalleryState>((set, get) => ({
  token: initialToken,
  currentUser: null,
  images: [],
  featuredImage: null,
  comments: [],
  myUploads: [],
  myFavorites: [],
  myComments: [],
  search: '',
  category: '全部',
  sort: 'latest',
  loadingImages: false,
  loadingDetail: false,
  loadingProfile: false,
  error: null,
  setFilters: (payload) => set(payload),
  initialize: async () => {
    const token = get().token
    if (!token) {
      await get().loadImages()
      return
    }
    try {
      const response = await fetchMe(token)
      set({ currentUser: response.data })
    } catch {
      localStorage.removeItem('gallery_token')
      set({ token: null, currentUser: null })
    }
    await get().loadImages()
  },
  loginWithPassword: async (payload) => {
    const response = await login({ email: payload.email, password: payload.password })
    localStorage.setItem('gallery_token', response.data.token)
    set({ token: response.data.token, currentUser: response.data.user, error: null })
  },
  registerAccount: async (payload) => {
    const response = await register({
      email: payload.email,
      password: payload.password,
      nickname: payload.nickname || '',
    })
    localStorage.setItem('gallery_token', response.data.token)
    set({ token: response.data.token, currentUser: response.data.user, error: null })
  },
  logout: () => {
    localStorage.removeItem('gallery_token')
    set({ token: null, currentUser: null, myUploads: [], myFavorites: [], myComments: [] })
  },
  loadImages: async () => {
    set({ loadingImages: true, error: null })
    try {
      const params = new URLSearchParams()
      const { search, category, sort, token } = get()
      if (search.trim()) {
        params.set('search', search.trim())
      }
      if (category && category !== '全部') {
        params.set('category', category)
      }
      params.set('sort', sort)
      const response = await fetchImages(params, token || undefined)
      set({
        images: response.data,
        featuredImage: response.data[0] || null,
        loadingImages: false,
      })
    } catch (error) {
      set({
        loadingImages: false,
        error: error instanceof Error ? error.message : '图片加载失败',
      })
    }
  },
  loadImageDetail: async (id) => {
    set({ loadingDetail: true, error: null })
    try {
      const response = await fetchImageDetail(id, get().token || undefined)
      set({ loadingDetail: false, featuredImage: response.data })
      return response.data
    } catch (error) {
      set({
        loadingDetail: false,
        error: error instanceof Error ? error.message : '详情加载失败',
      })
      return null
    }
  },
  loadComments: async (id) => {
    const response = await fetchComments(id)
    set({ comments: response.data })
  },
  submitComment: async (id, content) => {
    const token = get().token
    if (!token) {
      throw new Error('请先登录后再发表评论')
    }
    const response = await createComment(id, content, token)
    set((state) => ({ comments: [response.data, ...state.comments] }))
    await get().loadImages()
  },
  toggleFavorite: async (image) => {
    const token = get().token
    if (!token) {
      throw new Error('请先登录后再收藏图片')
    }
    if (image.isFavorited) {
      await unfavoriteImage(image.id, token)
    } else {
      await favoriteImage(image.id, token)
    }
    await Promise.all([get().loadImages(), get().loadProfileData().catch(() => undefined)])
  },
  uploadNewImage: async (formData) => {
    const token = get().token
    if (!token) {
      throw new Error('请先登录后上传图片')
    }
    const response = await uploadImage(formData, token)
    await Promise.all([get().loadImages(), get().loadProfileData().catch(() => undefined)])
    return response.data
  },
  loadProfileData: async () => {
    const token = get().token
    if (!token) {
      return
    }
    set({ loadingProfile: true })
    try {
      const [uploads, favorites, comments] = await Promise.all([
        fetchMyUploads(token),
        fetchMyFavorites(token),
        fetchMyComments(token),
      ])
      set({
        myUploads: uploads.data,
        myFavorites: favorites.data,
        myComments: comments.data,
        loadingProfile: false,
      })
    } catch (error) {
      set({
        loadingProfile: false,
        error: error instanceof Error ? error.message : '个人数据加载失败',
      })
    }
  },
  removeImage: async (id) => {
    const token = get().token
    if (!token) {
      throw new Error('请先登录后删除图片')
    }
    await deleteImage(id, token)
    await Promise.all([get().loadImages(), get().loadProfileData()])
  },
  clearError: () => set({ error: null }),
}))
