import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import UploadDropzone from '@/components/UploadDropzone'
import { useGalleryStore } from '@/store/useGalleryStore'

export default function UploadPage() {
  const navigate = useNavigate()
  const currentUser = useGalleryStore((state) => state.currentUser)
  const uploadNewImage = useGalleryStore((state) => state.uploadNewImage)
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('风景')
  const [tags, setTags] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file) {
      setMessage('请先选择一张图片')
      return
    }
    setSubmitting(true)
    setMessage(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', title)
      formData.append('description', description)
      formData.append('category', category)
      formData.append('tags', tags)
      const image = await uploadNewImage(formData)
      navigate(`/images/${image.id}`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '上传失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <UploadDropzone file={file} previewUrl={previewUrl} onSelect={setFile} />

      <form className="section-shell space-y-5" onSubmit={handleSubmit}>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Upload Center</p>
          <h1 className="mt-3 text-5xl text-white">上传并整理你的图片作品</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            完整填写标题、描述、分类和标签，能帮助你的图片在首页与详情页获得更好的展示与筛选体验。
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm text-white/70">标题</label>
          <input value={title} onChange={(event) => setTitle(event.target.value)} className="field-shell" placeholder="例如：暮色海岸" />
        </div>

        <div>
          <label className="mb-2 block text-sm text-white/70">描述</label>
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="field-shell min-h-32 resize-none" placeholder="写下画面故事、用途或风格说明" />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-white/70">分类</label>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="field-shell">
              {['风景', '城市', '设计', '自然', '插画', '摄影'].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm text-white/70">标签</label>
            <input value={tags} onChange={(event) => setTags(event.target.value)} className="field-shell" placeholder="用逗号分隔，例如 海岸,黄昏,摄影" />
          </div>
        </div>

        {message && <p className="rounded-2xl border border-[rgba(255,107,107,0.3)] bg-[rgba(255,107,107,0.12)] px-4 py-3 text-sm text-white">{message}</p>}

        <button type="submit" className="action-button-primary w-full" disabled={submitting}>
          {submitting ? '上传中...' : '发布到画廊'}
        </button>
      </form>
    </section>
  )
}
