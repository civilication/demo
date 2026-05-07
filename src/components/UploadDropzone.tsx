import { ImagePlus, UploadCloud } from 'lucide-react'

type Props = {
  file: File | null
  previewUrl: string | null
  onSelect: (file: File | null) => void
}

export default function UploadDropzone({ file, previewUrl, onSelect }: Props) {
  return (
    <label className="section-shell flex min-h-[360px] cursor-pointer flex-col items-center justify-center overflow-hidden border-dashed text-center transition hover:border-[rgba(255,157,92,0.35)] hover:bg-white/[0.07]">
      {previewUrl ? (
        <div className="w-full space-y-4">
          <img src={previewUrl} alt="上传预览" className="h-[320px] w-full rounded-[24px] object-cover" />
          <div className="flex items-center justify-between gap-4 text-left">
            <div>
              <p className="font-semibold text-white">{file?.name}</p>
              <p className="text-sm text-[var(--text-secondary)]">重新点击可替换图片</p>
            </div>
            <span className="tag-pill border-[rgba(255,157,92,0.3)] bg-[rgba(255,157,92,0.14)] text-white">
              已选择
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[rgba(255,157,92,0.25)] bg-[rgba(255,157,92,0.12)] text-[var(--accent-primary)]">
            <UploadCloud className="h-9 w-9" />
          </div>
          <div>
            <h3 className="text-4xl text-white">拖拽或点击上传图片</h3>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              支持 JPG、PNG、WEBP，单张图片大小不超过 10MB。
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">
            <ImagePlus className="h-4 w-4" />
            点击选择文件
          </div>
        </div>
      )}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => onSelect(event.target.files?.[0] || null)}
      />
    </label>
  )
}
