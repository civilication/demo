import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { DEMO_CREDENTIALS } from '@/lib/api'
import { useGalleryStore } from '@/store/useGalleryStore'

export default function LoginPage() {
  const navigate = useNavigate()
  const currentUser = useGalleryStore((state) => state.currentUser)
  const loginWithPassword = useGalleryStore((state) => state.loginWithPassword)
  const registerAccount = useGalleryStore((state) => state.registerAccount)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState(DEMO_CREDENTIALS.email)
  const [password, setPassword] = useState(DEMO_CREDENTIALS.password)
  const [nickname, setNickname] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (currentUser) {
    return <Navigate to="/me" replace />
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setMessage(null)
    try {
      if (mode === 'login') {
        await loginWithPassword({ email, password })
      } else {
        await registerAccount({ email, password, nickname })
      }
      navigate('/me')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '操作失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="grid min-h-[78vh] gap-6 lg:grid-cols-[1fr_0.92fr]">
      <div className="section-shell flex flex-col justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">Account Access</p>
          <h1 className="mt-4 text-6xl leading-none text-white">登录后开始上传、收藏与评论你的图片内容。</h1>
          <p className="mt-6 max-w-xl text-base text-[var(--text-secondary)]">
            演示账号已预置，可直接使用。你也可以快速注册新账号，进入个人空间管理自己的上传与互动记录。
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs text-white/45">演示邮箱</p>
            <p className="mt-2 text-sm text-white">{DEMO_CREDENTIALS.email}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs text-white/45">演示密码</p>
            <p className="mt-2 text-sm text-white">{DEMO_CREDENTIALS.password}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs text-white/45">推荐用途</p>
            <p className="mt-2 text-sm text-white">快速体验上传、评论与收藏流程</p>
          </div>
        </div>
      </div>

      <div className="section-shell flex items-center justify-center">
        <form className="w-full max-w-md space-y-5" onSubmit={handleSubmit}>
          <div className="rounded-full border border-white/10 bg-black/20 p-1">
            <div className="grid grid-cols-2 gap-1">
              <button type="button" className={`rounded-full px-4 py-2 text-sm ${mode === 'login' ? 'bg-white/10 text-white' : 'text-white/45'}`} onClick={() => setMode('login')}>
                登录
              </button>
              <button type="button" className={`rounded-full px-4 py-2 text-sm ${mode === 'register' ? 'bg-white/10 text-white' : 'text-white/45'}`} onClick={() => setMode('register')}>
                注册
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="mb-2 block text-sm text-white/70">昵称</label>
              <input value={nickname} onChange={(event) => setNickname(event.target.value)} className="field-shell" placeholder="输入你的展示昵称" />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-white/70">邮箱</label>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field-shell" placeholder="name@example.com" />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">密码</label>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="field-shell" placeholder="请输入密码" />
          </div>

          {message && <p className="rounded-2xl border border-[rgba(255,107,107,0.3)] bg-[rgba(255,107,107,0.12)] px-4 py-3 text-sm text-white">{message}</p>}

          <button type="submit" className="action-button-primary w-full" disabled={submitting}>
            {submitting ? '处理中...' : mode === 'login' ? '进入画廊' : '创建账号'}
          </button>
        </form>
      </div>
    </section>
  )
}
