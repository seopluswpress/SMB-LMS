'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { jwtDecode } from 'jwt-decode'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Play, Lock } from 'lucide-react'
import Layout from '@/components/Layout'
import { useToast } from '@/hooks/use-toast'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'

export default function CourseDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()

  const [user, setUser] = useState(null)
  const [course, setCourse] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEnrolled, setIsEnrolled] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('lms_auth_token')
    if (!token) return router.push('/login')

    try {
      const decodedUser = jwtDecode(token)
      setUser(decodedUser)
      if (params.id) {
        fetchCourseDetails(params.id, token)
        fetchUserEnrollment(token, params.id)
      }
    } catch (error) {
      console.error('Authentication Error:', error)
      localStorage.removeItem('lms_auth_token')
      router.push('/login')
    }
  }, [params.id, router])

  // ✅ Fetch course details
  const fetchCourseDetails = async (courseId, token) => {
    setIsLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Course not found or failed to load.')
      const data = await res.json()
      setCourse(data)
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
      router.push('/courses')
    } finally {
      setIsLoading(false)
    }
  }

  // ✅ Check if user already enrolled (from MongoDB)
  const fetchUserEnrollment = async (token, courseId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to fetch user data')

      const users = await res.json()
      const currentUser = users.find((u) => u.email === jwtDecode(token).email)
      if (currentUser?.courses?.some((c) => c._id === courseId || c === courseId)) {
        setIsEnrolled(true)
      }
    } catch (error) {
      console.error('Error checking enrollment:', error)
    }
  }

  // ✅ Enroll user
  const handleEnroll = async () => {
    const token = localStorage.getItem('lms_auth_token')
    try {
      const res = await fetch(`${API_BASE_URL}/api/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId: params.id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to enroll')

      setIsEnrolled(true)
      toast({
        title: 'Enrolled!',
        description: `You now have access to ${course.title}`,
      })
    } catch (error) {
      toast({
        title: 'Enrollment Failed',
        description: error.message,
        variant: 'destructive',
      })
    }
  }

  // ✅ Start watching a lesson
  const handleStartSection = (sectionId) => {
    if (!isEnrolled) {
      toast({
        title: 'Access Restricted',
        description: 'Please enroll in this course to view lessons.',
        variant: 'destructive',
      })
      return
    }
    router.push(`/courses/${params.id}/lesson/${sectionId}`)
  }

  if (isLoading || !course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <Layout user={user}>
      <div className="space-y-6 p-4 md:p-6">
        {/* HEADER IMAGE */}
        <div className="relative h-64 rounded-lg overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
            <div className="p-6 text-white">
              <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT SIDE */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="content">
              <TabsList>
                <TabsTrigger value="content">Course Content</TabsTrigger>
                <TabsTrigger value="about">About</TabsTrigger>
              </TabsList>

              {/* Course Sections */}
              <TabsContent value="content" className="space-y-4">
                {course.sections.length > 0 ? (
                  course.sections.map((section, index) => (
                    <Card key={section._id}>
                      <CardHeader>
                        <CardTitle>
                          Section {index + 1}: {section.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div
                          className="flex items-center justify-between p-3 rounded-lg hover:bg-muted cursor-pointer"
                          onClick={() => handleStartSection(section._id)}
                        >
                          <div className="flex items-center gap-3">
                            {isEnrolled ? (
                              <Play className="h-5 w-5 text-primary" />
                            ) : (
                              <Lock className="h-5 w-5 text-muted-foreground" />
                            )}
                            <p className="font-medium">Watch: {section.title}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    No sections added yet.
                  </p>
                )}
              </TabsContent>

              {/* About Tab */}
              <TabsContent value="about">
                <Card>
                  <CardHeader>
                    <CardTitle>About This Course</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{course.description}</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* RIGHT SIDE (ENROLL CARD) */}
          <div>
            <Card className="sticky top-6">
              <CardContent className="pt-6 space-y-4 text-center">
                <div className="text-3xl font-bold mb-2">Free</div>
                {isEnrolled ? (
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => handleStartSection(course.sections[0]?._id)}
                  >
                    <Play className="h-5 w-5 mr-2" /> Go to Course
                  </Button>
                ) : (
                  <Button className="w-full" size="lg" onClick={handleEnroll}>
                    Enroll Now
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}
