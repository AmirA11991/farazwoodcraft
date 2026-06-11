import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const session = cookieStore.get('admin_session')?.value

  // IMPORTANT: Do NOT redirect here for unauthenticated users.
  // - Middleware already redirects protected /admin/* (except /login) to /admin/login
  // - If we redirect here unconditionally, /admin/login itself would loop or fail to render.
  // - When no session: render children only (login page is self-contained full-screen UI).
  // - When session present: render full admin chrome + children.
  if (!session) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="border-b border-[#262626] bg-black">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="font-semibold tracking-tight text-xl">پنل مدیریت فراز</Link>
            <span className="text-xs px-2 py-0.5 rounded bg-[#1f1f1f] text-[#737373]">ادمین</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" target="_blank" className="text-[#a3a3a3] hover:text-white">مشاهده سایت ←</Link>
            <form action="/admin/logout" method="POST">
              <button type="submit" className="text-[#a3a3a3] hover:text-red-400">خروج</button>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">{children}</div>
    </div>
  )
}
