import { ArrowRight, Download, MessageCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ImageItem } from '../../shared/types'
import { formatDate } from '@/lib/format'

export default function HeroBanner({ featured }: { featured: ImageItem | null }) {
  const tags = featured?.tags.slice(0, 3) || ['精选摄影', '收藏灵感', '即时下载']

  return (
    <section className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr]">
      <div className="section-shell relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,157,92,0.24),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(120,183,255,0.16),transparent_24%)]" />
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-white/55">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
            展示、存放、互动一体化
          </div>
          <div className="max-w-3xl space-y-4">
            <h1 className="text-5xl leading-none text-white md:text-7xl">
              用一个平台存放你的图片，
              <span className="text-[var(--accent-primary)]">让作品真正被看见。</span>
            </h1>
            <p className="max-w-2xl text-base text-[var(--text-secondary)] md:text-lg">
              支持图片上传、高清下载、评论留言和收藏互动，适合作品集展示、灵感图库与轻量社区运营。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/upload" className="action-button-primary">
              立即上传
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/me" className="action-button">
              进入我的空间
            </Link>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-white/60">
            {tags.map((tag) => (
              <span key={tag} className="tag-pill">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="section-shell flex flex-col justify-between gap-4 overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-white/40">今日主推</p>
            <h2 className="mt-3 text-4xl text-white">{featured?.title || '等待你的第一张作品'}</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {featured?.description || '上传后即可在首页获得高质感展示与完整互动体验。'}
            </p>
          </div>
          <span className="tag-pill">{featured?.category || '画廊'}</span>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-white/10 bg-black/30">
          {featured ? (
            <img src={featured.fileUrl} alt={featured.title} className="h-[280px] w-full object-cover" />
          ) : (
            <div className="flex h-[280px] items-center justify-center text-white/35">暂无精选图片</div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 text-sm text-white/70">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 flex items-center gap-2 text-[var(--accent-primary)]">
              <Download className="h-4 w-4" />
              下载
            </div>
            <p>{featured?.downloadCount ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 flex items-center gap-2 text-[var(--accent-secondary)]">
              <MessageCircle className="h-4 w-4" />
              评论
            </div>
            <p>{featured?.commentCount ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="mb-2 text-white/40">上架时间</p>
            <p>{featured ? formatDate(featured.createdAt) : '随时开始'}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
