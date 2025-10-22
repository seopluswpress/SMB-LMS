'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { jwtDecode } from 'jwt-decode'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Clock, Users, Star, Play } from 'lucide-react'
import Layout from '@/components/Layout'
import { useToast } from '@/hooks/use-toast'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function CoursesPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState(null)
  const [courses, setCourses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [enrolledCourses, setEnrolledCourses] = useState([])

  // Fetch user + courses on load
  useEffect(() => {
    const token = localStorage.getItem('lms_auth_token')
    if (!token) return router.push('/login')

    try {
      const decodedUser = jwtDecode(token)
      setUser(decodedUser)
      fetchUserCourses(token)
      fetchCourses(token)
    } catch (error) {
      console.error("Invalid token:", error)
      localStorage.removeItem('lms_auth_token')
      router.push('/login')
    }
  }, [router])

  // ✅ Fetch all published courses
  const fetchCourses = async (token) => {
    setIsLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to fetch courses')

      const data = await res.json()
      const published = data.filter(course => course.is_published)

      const augmented = published.map((course, i) => ({
        ...course,
        id: course._id,
        instructor: 'SMB Jugaad Team',
        thumbnail: `https://picsum.photos/seed/${course._id}/400/300`,
        duration: `${(i % 4) + 6} hours`,
        students: Math.floor(Math.random() * 2000) + 500,
        rating: (Math.random() * 0.5 + 4.5).toFixed(1),
        category: ['Business', 'AI', 'Marketing'][i % 3],
        price: (i % 2 === 0) ? 'Free' : `$${Math.floor(Math.random() * 50) + 29}`,
      }))
      setCourses(augmented)
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  // ✅ Fetch user’s enrolled courses from MongoDB
  const fetchUserCourses = async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to fetch user info')

      const allUsers = await res.json()
      const currentUser = allUsers.find(u => u.email === jwtDecode(token).email)
      setEnrolledCourses(currentUser?.courses?.map(c => c._id || c) || [])
    } catch (error) {
      console.error('Error loading enrolled courses:', error)
    }
  }

  // ✅ Enroll user into a course
  const handleEnroll = async (courseId) => {
    const token = localStorage.getItem('lms_auth_token')
    if (!token) return router.push('/login')

    try {
      const res = await fetch(`${API_BASE_URL}/api/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || 'Failed to enroll')
      }

      setEnrolledCourses(prev => [...prev, courseId])
      toast({ title: 'Success', description: 'You have enrolled successfully!' })
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    }
  }

  const isEnrolled = (courseId) => enrolledCourses.includes(courseId)

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!user || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user.username || 'Learner'}!</h1>
          <p className="text-muted-foreground mt-2">Discover AI and business growth strategies</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative h-48 overflow-hidden">
                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                <Badge className="absolute top-2 right-2">{course.category}</Badge>
              </div>
              <CardHeader>
                <CardTitle className="line-clamp-1">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2">{course.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">by {course.instructor}</p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{course.rating}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{course.students.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{course.duration}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <span className="font-bold text-lg">{course.price}</span>
                {isEnrolled(course.id) ? (
                  <Button onClick={() => router.push(`/courses/${course.id}`)}>
                    <Play className="h-4 w-4 mr-2" />
                    Continue
                  </Button>
                ) : (
                  <Button onClick={() => handleEnroll(course.id)}>
                    Enroll Now
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  )
}
