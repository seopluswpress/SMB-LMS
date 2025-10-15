'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, GraduationCap, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react'
import Layout from '@/components/Layout'

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    totalUsers: 12345,
    totalCourses: 156,
    activeLearners: 8934,
    totalWatchTime: '45,678 hours'
  })
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])

  useEffect(() => {
    const userSession = localStorage.getItem('lms_user_session')
    if (!userSession) {
      router.push('/login')
      return
    }
    const userData = JSON.parse(userSession)
    if (userData.role !== 'admin') {
      router.push('/courses')
      return
    }
    setUser(userData)
    loadData()
  }, [])

  const loadData = () => {
    // Mock users data
    const mockUsers = [
      { id: '1', name: 'John Doe', email: 'john@example.com', role: 'user', status: 'active', courses: 5 },
      { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'educator', status: 'active', courses: 12 },
      { id: '3', name: 'Bob Wilson', email: 'bob@example.com', role: 'user', status: 'active', courses: 3 },
      { id: '4', name: 'Alice Brown', email: 'alice@example.com', role: 'educator', status: 'inactive', courses: 8 },
      { id: '5', name: 'Charlie Davis', email: 'charlie@example.com', role: 'marketer', status: 'active', courses: 0 },
    ]
    setUsers(mockUsers)

    // Mock courses data
    const mockCourses = [
      { id: '1', title: 'Web Development Bootcamp', instructor: 'John Doe', students: 1234, status: 'published', revenue: 45000 },
      { id: '2', title: 'React Masterclass', instructor: 'Jane Smith', students: 856, status: 'published', revenue: 32000 },
      { id: '3', title: 'UI/UX Design', instructor: 'Bob Wilson', students: 654, status: 'pending', revenue: 0 },
      { id: '4', title: 'Python for Beginners', instructor: 'Alice Brown', students: 2103, status: 'published', revenue: 78000 },
      { id: '5', title: 'Digital Marketing', instructor: 'Charlie Davis', students: 432, status: 'draft', revenue: 0 },
    ]
    setCourses(mockCourses)
  }

  const handleApprove = (courseId) => {
    setCourses(courses.map(c =>
      c.id === courseId ? { ...c, status: 'published' } : c
    ))
  }

  const handleReject = (courseId) => {
    setCourses(courses.map(c =>
      c.id === courseId ? { ...c, status: 'rejected' } : c
    ))
  }

  const handleChangeUserRole = (userId, newRole) => {
    setUsers(users.map(u =>
      u.id === userId ? { ...u, role: newRole } : u
    ))
  }

  if (!user) return null

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">Monitor and manage the entire platform</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+12% from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCourses}</div>
              <p className="text-xs text-muted-foreground">+8 new this month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Learners</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeLearners.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">72% of total users</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Watch Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWatchTime}</div>
              <p className="text-xs text-muted-foreground">Across all courses</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses">
          <TabsList>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>
          
          <TabsContent value="courses" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Course Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {courses.map((course) => (
                    <Card key={course.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{course.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">by {course.instructor}</p>
                            <div className="flex items-center gap-4 mt-2">
                              <Badge variant={course.status === 'published' ? 'default' : course.status === 'pending' ? 'secondary' : 'outline'}>
                                {course.status}
                              </Badge>
                              <span className="text-sm">{course.students} students</span>
                              <span className="text-sm">${course.revenue.toLocaleString()} revenue</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {course.status === 'pending' && (
                              <>
                                <Button size="sm" onClick={() => handleApprove(course.id)}>
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Approve
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleReject(course.id)}>
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Reject
                                </Button>
                              </>
                            )}
                            {course.status === 'published' && (
                              <Button size="sm" variant="outline">
                                View Details
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((usr) => (
                    <Card key={usr.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
                              {usr.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <h3 className="font-semibold">{usr.name}</h3>
                              <p className="text-sm text-muted-foreground">{usr.email}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge>{usr.role}</Badge>
                                <Badge variant={usr.status === 'active' ? 'default' : 'secondary'}>
                                  {usr.status}
                                </Badge>
                                <span className="text-sm text-muted-foreground">{usr.courses} courses</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              Edit Role
                            </Button>
                            <Button size="sm" variant="outline">
                              View Profile
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
