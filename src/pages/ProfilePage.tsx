import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import EmptyState from '@/components/EmptyState'
import ImageCard from '@/components/ImageCard'
import { formatDate } from '@/lib/format'
import { useGalleryStore } from '@/store/useGalleryStore'

export default function ProfilePage() {
  const [tab, setTab] = useState<'uploads' | 'favorites' | 'comments'>('uploads')
  const currentUser = useGalleryStore((state) => state.currentUser)
  const myUploads = useGalleryStore((state) => state.myUploads)
  const myFavorites = useGalleryStore((state) => state.myFavorites)
  const myComments = useGalleryStore((state) => state.myComments)
  const loadingProfile = useGalleryStore((state) => state.loadingProfile)
  const loadProfileData = useGalleryStore((state) => state.loadProfileData)
  const toggleFavorite = useGalleryStore((state) => state.toggleFavorite)
  const removeImage = useGalleryStore((state) => state.removeImage)

  useEffect(() => {
    if (currentUser) {
      void loadProfileData()
    }
  }, [currentUser, loadProfileData])

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  const tabButtonClass = (value: typeof tab) =>
    `rounded-full px-4 py-2 text-sm ${tab === value ? 'bg-white/10 text-white' : 'text-white/45'}`

  return (
    <div className="space-y-6">
      <section className="section-shell">
        <p className="text-xs uppercase tracking-[0.3em] text-white/45">My Gallery</p>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-6xl leading-none text-white">{currentUser.nickname} 的作品空间</h1>
            <p className="mt-4 text-base text-[var(--text-secondary)]">
              统一查看你的上传、收藏和留言记录，快速回到每一张图片详情继续互动。
            </p>
          </div>
          <Link to="/upload" className="action-button-primary">继续上传</Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-xs text-white/45">我的上传</p>
            <p className="mt-2 text-4xl text-white">{myUploads.length}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-xs text-white/45">我的收藏</p>
            <p className="mt-2 text-4xl text-white">{myFavorites.length}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-xs text-white/45">我的评论</p>
            <p className="mt-2 text-4xl text-white">{myComments.length}</p>
          </div>
        </div>
      </section>

      <section className="section-shell">
        <div className="flex flex-wrap gap-2 rounded-full border border-white/10 bg-black/15 p-1">
          <button className={tabButtonClass('uploads')} onClick={() => setTab('uploads')}>我的上传</button>
          <button className={tabButtonClass('favorites')} onClick={() => setTab('favorites')}>我的收藏</button>
          <button className={tabButtonClass('comments')} onClick={() => setTab('comments')}>我的评论</button>
        </div>
      </section>

      {loadingProfile ? (
        <div className="section-shell">正在加载你的个人数据...</div>
      ) : null}

      {tab === 'uploads' && (
        myUploads.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {myUploads.map((image) => (
              <div key={image.id} className="space-y-3">
                <ImageCard image={image} onFavorite={() => void toggleFavorite(image)} />
                <button className="action-button w-full justify-center text-[var(--danger)]" onClick={() => void removeImage(image.id)}>
                  删除图片
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="你还没有上传图片" description="去上传第一张作品，首页与个人中心都会自动展示。" />
        )
      )}

      {tab === 'favorites' && (
        myFavorites.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {myFavorites.map((image) => (
              <ImageCard key={image.id} image={image} onFavorite={() => void toggleFavorite(image)} />
            ))}
          </div>
        ) : (
          <EmptyState title="还没有收藏图片" description="浏览首页与详情页，点击收藏即可在这里统一查看。" />
        )
      )}

      {tab === 'comments' && (
        myComments.length ? (
          <div className="space-y-4">
            {myComments.map((comment) => (
              <article key={comment.id} className="section-shell">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm text-white/45">评论于《{comment.imageTitle}》</p>
                    <p className="mt-2 text-base text-white">{comment.content}</p>
                  </div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    <p>{formatDate(comment.createdAt)}</p>
                    <Link to={`/images/${comment.imageId}`} className="mt-2 inline-block text-[var(--accent-secondary)]">查看原图</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="还没有评论记录" description="在图片详情页留言后，这里会自动同步你的互动历史。" />
        )
      )}
    </div>
  )
}
