import type { CommentItem } from '../../shared/types'
import { formatDate } from '@/lib/format'

export default function CommentList({ comments }: { comments: CommentItem[] }) {
  if (comments.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm text-[var(--text-secondary)]">
        暂无评论，成为第一个留下想法的人。
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <article key={comment.id} className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-white">{comment.nickname}</p>
              <p className="text-xs text-white/40">{formatDate(comment.createdAt)}</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">{comment.content}</p>
        </article>
      ))}
    </div>
  )
}
