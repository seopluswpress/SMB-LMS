'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Clock, Users, Star, Play } from 'lucide-react'
import Layout from '@/components/Layout'

export default function CoursesPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [courses, setCourses] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [enrolledCourses, setEnrolledCourses] = useState([])

  useEffect(() => {
    const userSession = localStorage.getItem('lms_user_session')
    if (!userSession) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userSession))
    
    // Get enrolled courses
    const enrolled = JSON.parse(localStorage.getItem('enrolled_courses') || '[]')
    setEnrolledCourses(enrolled)
    
    // Fetch courses
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    // Mock courses data
    const mockCourses = [
      {
        id: '1',
        title: 'Introduction to Web Development',
        description: 'Learn the fundamentals of HTML, CSS, and JavaScript',
        instructor: 'John Doe',
        thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
        duration: '8 hours',
        students: 1234,
        rating: 4.8,
        category: 'Development',
        price: 'Free'
      },
      {
        id: '2',
        title: 'React Advanced Patterns',
        description: 'Master advanced React patterns and best practices',
        instructor: 'Jane Smith',
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
        duration: '12 hours',
        students: 856,
        rating: 4.9,
        category: 'Development',
        price: '$49'
      },
      {
        id: '3',
        title: 'UI/UX Design Fundamentals',
        description: 'Create beautiful and functional user interfaces',
        instructor: 'Mike Johnson',
        thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400',
        duration: '10 hours',
        students: 2103,
        rating: 4.7,
        category: 'Design',
        price: '$39'
      },
      {
        id: '4',
        title: 'Python for Data Science',
        description: 'Analyze data and build machine learning models',
        instructor: 'Sarah Williams',
        thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400',
        duration: '15 hours',
        students: 3421,
        rating: 4.9,
        category: 'Data Science',
        price: '$59'
      },
      {
        id: '5',
        title: 'Digital Marketing Mastery',
        description: 'Learn SEO, social media, and content marketing',
        instructor: 'Tom Brown',
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
        duration: '6 hours',
        students: 1567,
        rating: 4.6,
        category: 'Marketing',
        price: 'Free'
      },
      {
        id: '6',
        title: 'Mobile App Development with React Native',
        description: 'Build cross-platform mobile applications',
        instructor: 'Emily Davis',
        thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400',
        duration: '20 hours',
        students: 987,
        rating: 4.8,
        category: 'Development',
        price: '$79'
      }
    ]
    setCourses(mockCourses)
  }

  const handleEnroll = async (courseId) => {
    const enrolled = [...enrolledCourses, courseId]
    setEnrolledCourses(enrolled)
    localStorage.setItem('enrolled_courses', JSON.stringify(enrolled))
  }

  const isEnrolled = (courseId) => enrolledCourses.includes(courseId)

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!user) return null

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Explore Courses</h1>
          <p className="text-muted-foreground mt-2">Discover new skills and advance your career</p>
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
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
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
              <CardFooter className="flex justify-between">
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
