'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { GraduationCap, LayoutDashboard, BookOpen, Users, TrendingUp, LogOut, Menu } from 'lucide-react'
import { useState } from 'react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'

export default function Layout({ children, user }) {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('lms_user_session')
    router.push('/login')
  }

  const navigation = [
    { name: 'Courses', href: '/courses', icon: BookOpen, roles: ['user', 'educator', 'admin', 'marketer'] },
    { name: 'Educator Dashboard', href: '/educator', icon: LayoutDashboard, roles: ['educator'] },
    { name: 'Admin', href: '/admin', icon: Users, roles: ['admin'] },
    { name: 'Analytics', href: '/marketer', icon: TrendingUp, roles: ['marketer'] },
  ]

  const filteredNavigation = navigation.filter(item => item.roles.includes(user?.role))

  const NavLinks = () => (
    <>
      {filteredNavigation.map((item) => {
        const Icon = item.icon
        return (
          <Button
            key={item.name}
            variant="ghost"
            className="w-full justify-start"
            onClick={() => {
              router.push(item.href)
              setMobileOpen(false)
            }}
          >
            <Icon className="h-4 w-4 mr-2" />
            {item.name}
          </Button>
        )
      })}
    </>
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64">
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-2 bg-primary rounded-lg">
                    <GraduationCap className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <span className="font-bold text-xl">LearnHub</span>
                </div>
                <nav className="space-y-1">
                  <NavLinks />
                </nav>
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/courses')}>
              <div className="p-2 bg-primary rounded-lg">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl hidden sm:block">LearnHub</span>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              <NavLinks />
            </nav>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar>
                  <AvatarFallback>
                    {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                  <p className="text-xs leading-none text-muted-foreground capitalize mt-1">
                    Role: {user?.role}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="container py-6">
        {children}
      </main>
    </div>
  )
}
