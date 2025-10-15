'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Clock, Users, Star, Play, CheckCircle2, Lock } from 'lucide-react'
import Layout from '@/components/Layout'

export default function CourseDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [user, setUser] = useState(null)
  const [course, setCourse] = useState(null)
  const [isEnrolled, setIsEnrolled] = useState(false)

  useEffect(() => {
    const userSession = localStorage.getItem('lms_user_session')
    if (!userSession) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userSession))
    
    // Check enrollment
    const enrolled = JSON.parse(localStorage.getItem('enrolled_courses') || '[]')
    setIsEnrolled(enrolled.includes(params.id))
    
    // Fetch course details
    fetchCourseDetails()
  }, [params.id])

  const fetchCourseDetails = () => {
    // Mock course details
    const mockCourse = {
      id: params.id,
      title: 'Introduction to Web Development',
      description: 'Learn the fundamentals of HTML, CSS, and JavaScript to build modern websites',
      instructor: 'John Doe',
      thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
      duration: '8 hours',
      students: 1234,
      rating: 4.8,
      category: 'Development',
      price: 'Free',
      sections: [
        {
          id: 's1',
          title: 'Getting Started',
          lessons: [
            { id: 'l1', title: 'Introduction to Web Development', duration: '10:30', completed: false },
            { id: 'l2', title: 'Setting Up Your Environment', duration: '15:20', completed: false },
            { id: 'l3', title: 'Your First HTML Page', duration: '20:15', completed: false }
          ]
        },
        {
          id: 's2',
          title: 'HTML Fundamentals',
          lessons: [
            { id: 'l4', title: 'HTML Tags and Elements', duration: '25:40', completed: false },
            { id: 'l5', title: 'Forms and Input', duration: '18:30', completed: false },
            { id: 'l6', title: 'Semantic HTML', duration: '22:10', completed: false }
          ]
        },
        {
          id: 's3',
          title: 'CSS Styling',
          lessons: [
            { id: 'l7', title: 'CSS Selectors', duration: '19:45', completed: false },
            { id: 'l8', title: 'Box Model', duration: '24:20', completed: false },
            { id: 'l9', title: 'Flexbox Layout', duration: '28:30', completed: false }
          ]
        }
      ],
      about: 'This comprehensive course will take you from zero to building your first website. You\'ll learn HTML for structure, CSS for styling, and JavaScript for interactivity.',
      requirements: [
        'No prior programming experience required',
        'A computer with internet connection',
        'Enthusiasm to learn!'
      ],
      learningOutcomes: [
        'Build responsive websites from scratch',
        'Understand HTML5 and CSS3 fundamentals',
        'Create interactive web pages with JavaScript',
        'Deploy your websites online'
      ]
    }
    setCourse(mockCourse)
  }

  const handleEnroll = () => {
    const enrolled = JSON.parse(localStorage.getItem('enrolled_courses') || '[]')
    enrolled.push(params.id)
    localStorage.setItem('enrolled_courses', JSON.stringify(enrolled))
    setIsEnrolled(true)
  }

  const handleStartLesson = (lessonId) => {
    router.push(`/courses/${params.id}/lesson/${lessonId}`)
  }

  if (!user || !course) return null

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div className="relative h-64 rounded-lg overflow-hidden">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
            <div className="p-6 text-white">
              <Badge className="mb-2">{course.category}</Badge>
              <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
              <p className="text-lg opacity-90">{course.description}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="content">
              <TabsList>
                <TabsTrigger value="content">Course Content</TabsTrigger>
                <TabsTrigger value="about">About</TabsTrigger>
                <TabsTrigger value="instructor">Instructor</TabsTrigger>
              </TabsList>
              
              <TabsContent value="content" className="space-y-4">
                {course.sections.map((section, sectionIndex) => (
                  <Card key={section.id}>
                    <CardHeader>
                      <CardTitle>Section {sectionIndex + 1}: {section.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {section.lessons.map((lesson, lessonIndex) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between p-3 rounded-lg hover:bg-muted cursor-pointer"
                          onClick={() => isEnrolled && handleStartLesson(lesson.id)}
                        >
                          <div className="flex items-center gap-3">
                            {isEnrolled ? (
                              lesson.completed ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <Play className="h-5 w-5 text-primary" />
                              )
                            ) : (
                              <Lock className="h-5 w-5 text-muted-foreground" />
                            )}
                            <div>
                              <p className="font-medium">Lesson {lessonIndex + 1}: {lesson.title}</p>
                              <p className="text-sm text-muted-foreground">{lesson.duration}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
              
              <TabsContent value="about" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>About This Course</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p>{course.about}</p>
                    <Separator />
                    <div>
                      <h3 className="font-semibold mb-2">What You'll Learn</h3>
                      <ul className="space-y-2">
                        {course.learningOutcomes.map((outcome, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Separator />
                    <div>
                      <h3 className="font-semibold mb-2">Requirements</h3>
                      <ul className="space-y-2">
                        {course.requirements.map((req, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-muted-foreground">•</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="instructor">
                <Card>
                  <CardHeader>
                    <CardTitle>Instructor</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-4">
                      <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold">
                        {course.instructor.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{course.instructor}</h3>
                        <p className="text-muted-foreground">Senior Web Developer</p>
                        <p className="mt-2">Experienced developer with 10+ years in web development. Passionate about teaching and helping others learn to code.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div>
            <Card className="sticky top-6">
              <CardContent className="pt-6 space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">{course.price}</div>
                  {isEnrolled ? (
                    <Button className="w-full" size="lg" onClick={() => handleStartLesson('l1')}>
                      <Play className="h-5 w-5 mr-2" />
                      Start Learning
                    </Button>
                  ) : (
                    <Button className="w-full" size="lg" onClick={handleEnroll}>
                      Enroll Now
                    </Button>
                  )}
                </div>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{course.rating} Rating</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      <span className="font-medium">{course.students.toLocaleString()} Students</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      <span className="font-medium">{course.duration} Total</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}
