import { useEffect } from 'react'
import HeroBanner from '@/components/HeroBanner'
import FilterBar from '@/components/FilterBar'
import ImageCard from '@/components/ImageCard'
import EmptyState from '@/components/EmptyState'
import { useGalleryStore } from '@/store/useGalleryStore'

export default function Home() {
  const images = useGalleryStore((state) => state.images)
  const featuredImage = useGalleryStore((state) => state.featuredImage)
  const search = useGalleryStore((state) => state.search)
  const category = useGalleryStore((state) => state.category)
  const sort = useGalleryStore((state) => state.sort)
  const loadingImages = useGalleryStore((state) => state.loadingImages)
  const setFilters = useGalleryStore((state) => state.setFilters)
  const loadImages = useGalleryStore((state) => state.loadImages)
  const toggleFavorite = useGalleryStore((state) => state.toggleFavorite)

  useEffect(() => {
    void loadImages()
  }, [search, category, sort, loadImages])

  return (
    <div className="space-y-8">
      <HeroBanner featured={featuredImage} />
      <FilterBar
        search={search}
        category={category}
        sort={sort}
        onSearchChange={(value) => setFilters({ search: value })}
        onCategoryChange={(value) => setFilters({ category: value })}
        onSortChange={(value) => setFilters({ sort: value })}
      />

      {loadingImages ? (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-[420px] animate-pulse rounded-[28px] border border-white/10 bg-white/[0.04]" />
          ))}
        </section>
      ) : images.length ? (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {images.map((image) => (
            <ImageCard key={image.id} image={image} onFavorite={() => void toggleFavorite(image)} />
          ))}
        </section>
      ) : (
        <EmptyState title="还没有符合条件的图片" description="尝试切换分类或更换关键词，也可以登录后上传你的第一张作品。" />
      )}
    </div>
  )
}
