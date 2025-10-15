import './globals.css'
import { Toaster } from '@/components/ui/toaster'

export const metadata = {
  title: 'LearnHub - Learning Management System',
  description: 'A comprehensive LMS platform for students, educators, and administrators',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}