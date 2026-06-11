'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'faraz1370'

export async function loginAction(formData: FormData) {
  const password = (formData.get('password') as string) || ''

  if (password === ADMIN_PASSWORD) {
    const cookieStore = await cookies()
    cookieStore.set('admin_session', 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    // Server-side redirect ensures cookie is sent with the response
    redirect('/admin')
  }

  // If failed, we can redirect back with error or re-render page.
  // For simplicity we redirect to login with a query param (client can show toast if wanted).
  redirect('/admin/login?error=1')
}
