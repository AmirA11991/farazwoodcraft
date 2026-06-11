import { loginAction } from './actions'
import Link from 'next/link'

interface SearchParams {
  error?: string
}

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const hasError = params.error === '1'

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] px-6">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#f4f1e9] rounded-full flex items-center justify-center">
              <span className="text-[#111] font-bold text-2xl tracking-[-2px]">ف</span>
            </div>
            <span className="font-semibold text-2xl">صنایع چوبی فراز</span>
          </div>
        </div>

        <div className="card p-9 rounded-3xl">
          <h1 className="text-center text-2xl tracking-tight mb-8">ورود به پنل مدیریت</h1>

          {hasError && (
            <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400 text-center">
              رمز عبور اشتباه است. دوباره تلاش کنید.
            </div>
          )}

          <form action={loginAction} className="space-y-4">
            <div>
              <label className="label">رمز عبور مدیر</label>
              <input
                type="password"
                name="password"
                className="input text-center tracking-[4px]"
                required
                autoFocus
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full mt-2 py-3"
            >
              ورود
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-[#737373] hover:text-[#a3a3a3]">
              بازگشت به سایت ←
            </Link>
          </div>

          <p className="text-center text-xs text-[#525252] mt-6">
            این بخش فقط برای مدیران سایت قابل دسترسی است.
          </p>
        </div>
      </div>
    </div>
  )
}
