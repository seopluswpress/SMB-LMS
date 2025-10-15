'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  
  useEffect(() => {
    // Check if user is logged in
    const userSession = localStorage.getItem('lms_user_session')
    if (userSession) {
      const user = JSON.parse(userSession)
      // Redirect based on role
      switch(user.role) {
        case 'admin':
          router.push('/admin')
          break
        case 'educator':
          router.push('/educator')
          break
        case 'marketer':
          router.push('/marketer')
          break
        default:
          router.push('/courses')
      }
    } else {
      router.push('/login')
    }
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  )
}
