import './globals.css'
import { Toaster } from '@/components/ui/toaster'

export const metadata = {
  title: 'SMB-Jugaad - Learning Management System',
  description: 'A comprehensive LMS platform for students, educators, and administrators',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/SMB.webp" />
      </head>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}