import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

const categories = ['全部', '风景', '城市', '设计', '自然', '插画', '摄影']
const sorts = [
  { value: 'latest', label: '最新上传' },
  { value: 'popular', label: '热门互动' },
] as const

type Props = {
  search: string
  category: string
  sort: 'latest' | 'popular'
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onSortChange: (value: 'latest' | 'popular') => void
}

export default function FilterBar(props: Props) {
  return (
    <section className="section-shell mt-8 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">筛选与探索</p>
          <h2 className="mt-2 text-4xl text-white">按灵感、分类与热度寻找图片</h2>
        </div>
        <label className="relative block w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            value={props.search}
            onChange={(event) => props.onSearchChange(event.target.value)}
            placeholder="搜索标题、描述或标签"
            className="field-shell pl-11"
          />
        </label>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              className={cn(
                'tag-pill text-sm transition hover:border-white/20 hover:text-white',
                props.category === item && 'border-[rgba(255,157,92,0.4)] bg-[rgba(255,157,92,0.14)] text-white',
              )}
              onClick={() => props.onCategoryChange(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {sorts.map((item) => (
            <button
              key={item.value}
              className={cn(
                'tag-pill text-sm transition hover:border-white/20 hover:text-white',
                props.sort === item.value && 'border-[rgba(120,183,255,0.45)] bg-[rgba(120,183,255,0.14)] text-white',
              )}
              onClick={() => props.onSortChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
