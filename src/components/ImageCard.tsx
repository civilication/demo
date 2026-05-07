import { Download, Heart, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ImageItem } from '../../shared/types'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

type Props = {
  image: ImageItem
  onFavorite?: (image: ImageItem) => void
}

export default function ImageCard({ image, onFavorite }: Props) {
  return (
    <article className="group overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] shadow-[0_20px_50px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06]">
      <div className="relative overflow-hidden">
        <img
          src={image.fileUrl}
          alt={image.title}
          className="h-72 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-90" />
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
          <div>
            <span className="tag-pill border-white/15 bg-black/35 text-white/75">{image.category}</span>
            <h3 className="mt-3 text-3xl leading-none text-white">{image.title}</h3>
            <p className="mt-2 text-sm text-white/60">{image.uploaderName} · {formatDate(image.createdAt)}</p>
          </div>
          <button
            type="button"
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white/75 backdrop-blur transition hover:scale-105 hover:text-white',
              image.isFavorited && 'border-[rgba(255,157,92,0.45)] bg-[rgba(255,157,92,0.18)] text-[var(--accent-primary)]',
            )}
            onClick={() => onFavorite?.(image)}
          >
            <Heart className={cn('h-4 w-4', image.isFavorited && 'fill-current')} />
          </button>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <p className="line-clamp-2 text-sm text-[var(--text-secondary)]">{image.description}</p>
        <div className="flex flex-wrap gap-2">
          {image.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="tag-pill">#{tag}</span>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-4 text-sm text-white/65">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2"><Heart className="h-4 w-4" />{image.favoriteCount}</span>
            <span className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4" />{image.commentCount}</span>
            <span className="inline-flex items-center gap-2"><Download className="h-4 w-4" />{image.downloadCount}</span>
          </div>
          <Link to={`/images/${image.id}`} className="text-[var(--accent-secondary)] transition hover:text-white">
            查看详情
          </Link>
        </div>
      </div>
    </article>
  )
}
