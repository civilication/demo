import { useEffect, useState } from 'react'
import { Download, Heart, MessageCircle } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import CommentComposer from '@/components/CommentComposer'
import CommentList from '@/components/CommentList'
import { formatBytes, formatDate } from '@/lib/format'
import { useGalleryStore } from '@/store/useGalleryStore'

export default function ImageDetailPage() {
  const { id = '' } = useParams()
  const currentUser = useGalleryStore((state) => state.currentUser)
  const featuredImage = useGalleryStore((state) => state.featuredImage)
  const comments = useGalleryStore((state) => state.comments)
  const loadingDetail = useGalleryStore((state) => state.loadingDetail)
  const loadImageDetail = useGalleryStore((state) => state.loadImageDetail)
  const loadComments = useGalleryStore((state) => state.loadComments)
  const submitComment = useGalleryStore((state) => state.submitComment)
  const toggleFavorite = useGalleryStore((state) => state.toggleFavorite)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    void loadImageDetail(id)
    void loadComments(id)
  }, [id, loadComments, loadImageDetail])

  if (!id) {
    return <Navigate to="/" replace />
  }

  if (loadingDetail && !featuredImage) {
    return <div className="section-shell">正在加载图片详情...</div>
  }

  if (!featuredImage || String(featuredImage.id) !== id) {
    return <div className="section-shell">未找到对应图片。</div>
  }

  async function handleComment(content: string) {
    try {
      await submitComment(id, content)
      await loadComments(id)
      setMessage('评论已发布')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '评论发布失败')
    }
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[1.2fr_0.88fr]">
      <div className="section-shell overflow-hidden">
        <img src={featuredImage.fileUrl} alt={featuredImage.title} className="max-h-[760px] w-full rounded-[28px] object-cover" />
      </div>

      <div className="space-y-6">
        <div className="section-shell space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="tag-pill">{featuredImage.category}</span>
              <h1 className="mt-4 text-6xl leading-none text-white">{featuredImage.title}</h1>
              <p className="mt-4 text-base text-[var(--text-secondary)]">{featuredImage.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {featuredImage.tags.map((tag) => (
              <span key={tag} className="tag-pill">#{tag}</span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs text-white/45">上传者</p>
              <p className="mt-2 text-sm text-white">{featuredImage.uploaderName}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs text-white/45">文件大小</p>
              <p className="mt-2 text-sm text-white">{formatBytes(featuredImage.fileSize)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs text-white/45">收藏数</p>
              <p className="mt-2 text-sm text-white">{featuredImage.favoriteCount}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs text-white/45">发布日期</p>
              <p className="mt-2 text-sm text-white">{formatDate(featuredImage.createdAt)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a href={`/api/images/${featuredImage.id}/download`} className="action-button-primary">
              <Download className="h-4 w-4" />
              下载原图
            </a>
            <button className="action-button" onClick={() => void toggleFavorite(featuredImage)}>
              <Heart className={`h-4 w-4 ${featuredImage.isFavorited ? 'fill-current text-[var(--accent-primary)]' : ''}`} />
              {featuredImage.isFavorited ? '取消收藏' : '收藏图片'}
            </button>
            {!currentUser && (
              <Link to="/login" className="action-button">
                <MessageCircle className="h-4 w-4" />
                登录后评论
              </Link>
            )}
          </div>
        </div>

        <div className="section-shell space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">Comments</p>
              <h2 className="mt-2 text-4xl text-white">评论与留言</h2>
            </div>
            <span className="tag-pill">{comments.length} 条留言</span>
          </div>
          <CommentComposer disabled={!currentUser} onSubmit={handleComment} />
          {message && <p className="text-sm text-[var(--accent-primary)]">{message}</p>}
          <CommentList comments={comments} />
        </div>
      </div>
    </section>
  )
}
