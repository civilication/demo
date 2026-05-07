import { ImageOff } from 'lucide-react'

export default function EmptyState({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="section-shell flex min-h-72 flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/55">
        <ImageOff className="h-7 w-7" />
      </div>
      <h3 className="mt-6 text-3xl text-white">{title}</h3>
      <p className="mt-3 max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
    </div>
  )
}
