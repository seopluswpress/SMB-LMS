'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { jwtDecode } from 'jwt-decode'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Users, GraduationCap, XCircle, Eye } from 'lucide-react'
// ✨ FIX 1: Corrected the import path for useToast to the shadcn/ui standard
import { useToast } from '@/hooks/use-toast' 
import Layout from '@/components/Layout'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'

export default function AdminPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    unpublishedCourses: 0,
  })
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCourse, setSelectedCourse] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('lms_auth_token')
    if (!token) return router.push('/login')

    try {
      const decodedUser = jwtDecode(token)
      if (decodedUser.role !== 'admin') return router.push('/dashboard')
      setUser(decodedUser)
      loadData(token)
    } catch (err) {
      localStorage.removeItem('lms_auth_token')
      router.push('/login')
    }
  }, [router])

  const getAuthHeader = (token) => ({ Authorization: `Bearer ${token}` })

  const loadData = async (token) => {
    setLoading(true)
    try {
      const [usersRes, coursesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/users`, { headers: getAuthHeader(token) }),
        fetch(`${API_BASE_URL}/api/courses`, { headers: getAuthHeader(token) }),
      ])
      
      if (!usersRes.ok) throw new Error('Failed to fetch users')
      const usersData = await usersRes.json()
      setUsers(usersData)

      if (!coursesRes.ok) throw new Error('Failed to fetch courses')
      const coursesData = await coursesRes.json()
      setCourses(coursesData)

      setStats({
        totalUsers: usersData.length,
        totalCourses: coursesData.length,
        unpublishedCourses: coursesData.filter(c => !c.is_published).length,
      })
    } catch (err) {
      toast({ title: 'Error loading data', description: err.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const togglePublishCourse = async (courseId, currentState) => {
    const token = localStorage.getItem('lms_auth_token')
    try {
      // ✨ FIX 2: Updated the fetch URL to match the correct backend endpoint
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}/publish`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(token),
        },
        body: JSON.stringify({ is_published: !currentState }),
      })
      if (!res.ok) {
         const errorData = await res.json();
         throw new Error(errorData.message || 'Failed to update course status');
      }
      
      const { course: updatedCourse } = await res.json()
      
      // Update the stats immediately for a better user experience
      setStats(prevStats => ({
        ...prevStats,
        unpublishedCourses: courses.filter(c => c._id !== courseId && !c.is_published).length + (updatedCourse.is_published ? 0 : 1)
      }));

      setCourses(courses.map(c => (c._id === courseId ? updatedCourse : c)))
      
      toast({
        title: 'Success',
        description: `Course ${updatedCourse.is_published ? 'published' : 'unpublished'} successfully`,
      })
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    }
  }

  if (!user || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <Layout user={user}>
      <div className="p-6 md:p-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome, {user.email}!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row justify-between items-center pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold">{stats.totalUsers}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row justify-between items-center pb-2">
                <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold">{stats.totalCourses}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row justify-between items-center pb-2">
                <CardTitle className="text-sm font-medium">Unpublished Courses</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.unpublishedCourses}</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="courses">
            <TabsList>
              <TabsTrigger value="courses">Courses</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
            </TabsList>

            <TabsContent value="courses" className="mt-4">
              <div className="rounded-md border">
                {courses.map(course => (
                  <div key={course._id} className="flex items-center p-4 justify-between border-b last:border-b-0">
                    <div>
                      <h3 className="font-semibold">{course.title}</h3>
                      <Badge variant={course.is_published ? 'default' : 'secondary'} className="mt-2">
                        {course.is_published ? 'Published' : 'Unpublished'}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedCourse(course)}>
                        <Eye className="h-4 w-4 mr-2" /> View Details
                      </Button>
                      <Button size="sm" onClick={() => togglePublishCourse(course._id, course.is_published)}>
                        {course.is_published ? 'Unpublish' : 'Publish'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="users" className="mt-4">
              <div className="rounded-md border">
                {users.map(u => (
                  <div key={u._id} className="flex items-center p-4 justify-between border-b last:border-b-0">
                    <div>
                      <h3 className="font-semibold">{u.username}</h3>
                      <p className="text-sm text-muted-foreground">{u.email}</p>
                    </div>
                    <Badge variant={u.role === 'admin' ? 'destructive' : 'outline'}>{u.role}</Badge>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={!!selectedCourse} onOpenChange={() => setSelectedCourse(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedCourse?.title}</DialogTitle>
            <DialogDescription>{selectedCourse?.description}</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto pr-4 mt-4">
            <h4 className="font-semibold mb-2">Sections</h4>
            <div className="space-y-2">
              {selectedCourse?.sections.map((section, index) => (
                <div key={index} className="p-3 border rounded-md text-sm">
                  <p className="font-medium">{section.title}</p>
                  <a href={section.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline break-all">
                    {section.youtubeUrl}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  )
}