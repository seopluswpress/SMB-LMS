// File: app/page.js

'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { jwtDecode } from 'jwt-decode'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('lms_auth_token')
    if (!token) {
      // No token found, redirect to login page.
      router.replace('/login')
      return
    }

    try {
      const decoded = jwtDecode(token)
      const { role, exp } = decoded

      // Check for token expiration
      if (exp && Date.now() >= exp * 1000) {
        localStorage.removeItem('lms_auth_token')
        router.replace('/login')
        return
      }
      
      // Check if role exists in token
      if (!role) {
        localStorage.removeItem('lms_auth_token')
        router.replace('/login')
        return
      }

      // Role-based redirect
      switch (role) {
        case 'admin':
          router.replace('/admin')
          break
        case 'educator':
          router.replace('/educator')
          break
        case 'marketer':
          router.replace('/marketer')
          break
        case 'user':
        default: // Default to courses for 'user' or any other role
          router.replace('/courses')
      }

    } catch (err) {
      // If token is invalid or corrupted
      console.error('Token decode error:', err)
      localStorage.removeItem('lms_auth_token')
      router.replace('/login')
    }
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      <p className="ml-3 text-gray-500">Loading your dashboard...</p>
    </div>
  )
}