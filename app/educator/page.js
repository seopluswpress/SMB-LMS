'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, Video, Users, DollarSign } from 'lucide-react'
import Layout from '@/components/Layout'
import { useToast } from '@/hooks/use-toast'

export default function EducatorPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState(null)
  const [courses, setCourses] = useState([])
  const [isCreating, setIsCreating] = useState(false)
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    category: 'Development',
    price: 'Free',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400'
  })

  useEffect(() => {
    const userSession = localStorage.getItem('lms_user_session')
    if (!userSession) {
      router.push('/login')
      return
    }
    const userData = JSON.parse(userSession)
    if (userData.role !== 'educator') {
      router.push('/courses')
      return
    }
    setUser(userData)
    loadCourses(userData)
  }, [])

  const loadCourses = (userData) => {
    // Load courses from localStorage
    const savedCourses = localStorage.getItem(`educator_courses_${userData.id}`)
    if (savedCourses) {
      setCourses(JSON.parse(savedCourses))
    } else {
      // Initialize with a sample course
      const sampleCourses = [
        {
          id: '1',
          title: 'Introduction to React',
          description: 'Learn React from scratch',
          category: 'Development',
          price: 'Free',
          students: 245,
          revenue: 0,
          status: 'published',
          thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400'
        }
      ]
      setCourses(sampleCourses)
      localStorage.setItem(`educator_courses_${userData.id}`, JSON.stringify(sampleCourses))
    }
  }

  const handleCreateCourse = () => {
    if (!newCourse.title || !newCourse.description) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      })
      return
    }

    const course = {
      id: Date.now().toString(),
      ...newCourse,
      students: 0,
      revenue: 0,
      status: 'draft'
    }

    const updatedCourses = [...courses, course]
    setCourses(updatedCourses)
    localStorage.setItem(`educator_courses_${user.id}`, JSON.stringify(updatedCourses))

    toast({
      title: 'Success!',
      description: 'Course created successfully'
    })

    setIsCreating(false)
    setNewCourse({
      title: '',
      description: '',
      category: 'Development',
      price: 'Free',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400'
    })
  }

  const handleDeleteCourse = (courseId) => {
    const updatedCourses = courses.filter(c => c.id !== courseId)
    setCourses(updatedCourses)
    localStorage.setItem(`educator_courses_${user.id}`, JSON.stringify(updatedCourses))
    
    toast({
      title: 'Course deleted',
      description: 'The course has been removed'
    })
  }

  const handlePublishCourse = (courseId) => {
    const updatedCourses = courses.map(c =>
      c.id === courseId ? { ...c, status: c.status === 'published' ? 'draft' : 'published' } : c
    )
    setCourses(updatedCourses)
    localStorage.setItem(`educator_courses_${user.id}`, JSON.stringify(updatedCourses))
    
    toast({
      title: 'Status updated',
      description: 'Course status has been changed'
    })
  }

  if (!user) return null

  const totalStudents = courses.reduce((sum, course) => sum + course.students, 0)
  const totalRevenue = courses.reduce((sum, course) => sum + course.revenue, 0)
  const publishedCourses = courses.filter(c => c.status === 'published').length

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Educator Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your courses and track performance</p>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Course
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Course</DialogTitle>
                <DialogDescription>Fill in the details to create your course</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Course Title</Label>
                  <Input
                    id="title"
                    value={newCourse.title}
                    onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                    placeholder="e.g., Introduction to Web Development"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newCourse.description}
                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                    placeholder="Describe what students will learn..."
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select value={newCourse.category} onValueChange={(value) => setNewCourse({ ...newCourse, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Development">Development</SelectItem>
                        <SelectItem value="Design">Design</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                        <SelectItem value="Marketing">Marketing</SelectItem>
                        <SelectItem value="Data Science">Data Science</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      value={newCourse.price}
                      onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })}
                      placeholder="e.g., Free or $49"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="thumbnail">Thumbnail URL</Label>
                  <Input
                    id="thumbnail"
                    value={newCourse.thumbnail}
                    onChange={(e) => setNewCourse({ ...newCourse, thumbnail: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreateCourse} className="flex-1">Create Course</Button>
                  <Button variant="outline" onClick={() => setIsCreating(false)} className="flex-1">Cancel</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
              <Video className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{courses.length}</div>
              <p className="text-xs text-muted-foreground">{publishedCourses} published</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStudents.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Across all courses</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">All time earnings</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Courses</CardTitle>
            <CardDescription>Manage and edit your course content</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courses.length === 0 ? (
                <div className="text-center py-12">
                  <Video className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">No courses yet</p>
                  <p className="text-muted-foreground mb-4">Create your first course to get started</p>
                  <Button onClick={() => setIsCreating(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Course
                  </Button>
                </div>
              ) : (
                courses.map((course) => (
                  <Card key={course.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-32 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-lg">{course.title}</h3>
                              <p className="text-sm text-muted-foreground mt-1">{course.description}</p>
                              <div className="flex items-center gap-4 mt-2">
                                <Badge variant={course.status === 'published' ? 'default' : 'secondary'}>
                                  {course.status}
                                </Badge>
                                <span className="text-sm">{course.students} students</span>
                                <span className="text-sm">{course.category}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handlePublishCourse(course.id)}
                              >
                                {course.status === 'published' ? 'Unpublish' : 'Publish'}
                              </Button>
                              <Button size="sm" variant="outline">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDeleteCourse(course.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
