import { useState } from 'react'
import { Send } from 'lucide-react'

export default function CommentComposer({
  disabled,
  onSubmit,
}: {
  disabled: boolean
  onSubmit: (value: string) => Promise<void>
}) {
  const [value, setValue] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!value.trim()) {
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(value.trim())
      setValue('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-3 rounded-[24px] border border-white/10 bg-white/5 p-4">
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={disabled ? '登录后可发表评论与留言' : '写下你对这张图片的想法'}
        disabled={disabled || submitting}
        className="field-shell min-h-28 resize-none"
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-white/40">支持留下使用场景、审美反馈或收藏理由。</p>
        <button className="action-button-primary" disabled={disabled || submitting} onClick={handleSubmit}>
          <Send className="h-4 w-4" />
          {submitting ? '发布中...' : '发布评论'}
        </button>
      </div>
    </div>
  )
}
