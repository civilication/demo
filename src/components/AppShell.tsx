import type { ReactNode } from 'react'
import { Heart, LogIn, Upload, UserCircle2 } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useGalleryStore } from '@/store/useGalleryStore'

const navItems = [
  { to: '/', label: '画廊', icon: Heart },
  { to: '/upload', label: '上传', icon: Upload },
  { to: '/me', label: '我的空间', icon: UserCircle2 },
]

export default function AppShell({ children }: { children: ReactNode }) {
  const currentUser = useGalleryStore((state) => state.currentUser)
  const logout = useGalleryStore((state) => state.logout)

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pb-12 pt-6 md:px-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 rounded-full border border-white/10 bg-black/20 px-4 py-3 backdrop-blur md:px-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(255,157,92,0.25)] bg-[rgba(255,157,92,0.12)] text-[var(--accent-primary)]">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Gallery Vault</p>
            <p className="text-lg font-semibold text-white">暗色数字画廊</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white',
                    isActive && 'bg-white/10 text-white',
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <div className="hidden text-right md:block">
                <p className="text-sm font-semibold text-white">{currentUser.nickname}</p>
                <p className="text-xs text-white/45">{currentUser.email}</p>
              </div>
              <button className="action-button" onClick={logout}>
                退出登录
              </button>
            </>
          ) : (
            <Link to="/login" className="action-button-primary">
              <LogIn className="h-4 w-4" />
              登录 / 注册
            </Link>
          )}
        </div>
      </div>

      <main className="mx-auto mt-8 w-full max-w-7xl">{children}</main>
    </div>
  )
}
