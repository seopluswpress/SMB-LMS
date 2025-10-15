'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { CheckCircle2, ChevronLeft, ChevronRight, Play, MessageCircle } from 'lucide-react'
import Layout from '@/components/Layout'

export default function LessonPlayerPage() {
  const router = useRouter()
  const params = useParams()
  const [user, setUser] = useState(null)
  const [lesson, setLesson] = useState(null)
  const [course, setCourse] = useState(null)
  const [completed, setCompleted] = useState(false)
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const userSession = localStorage.getItem('lms_user_session')
    if (!userSession) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userSession))
    
    // Fetch lesson and course data
    fetchLessonData()
    loadComments()
  }, [params.lessonId])

  const fetchLessonData = () => {
    // Mock lesson data
    const mockLesson = {
      id: params.lessonId,
      title: 'Introduction to Web Development',
      content: 'Welcome to this comprehensive guide to web development...',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration: '10:30',
      description: 'In this lesson, we\'ll cover the basics of web development, including what tools you\'ll need and how to get started.'
    }
    
    const mockCourse = {
      id: params.id,
      title: 'Introduction to Web Development',
      lessons: [
        { id: 'l1', title: 'Introduction to Web Development', completed: false },
        { id: 'l2', title: 'Setting Up Your Environment', completed: false },
        { id: 'l3', title: 'Your First HTML Page', completed: false },
        { id: 'l4', title: 'HTML Tags and Elements', completed: false },
      ]
    }
    
    setLesson(mockLesson)
    setCourse(mockCourse)
    
    // Calculate progress
    const completedLessons = mockCourse.lessons.filter(l => l.completed).length
    const totalLessons = mockCourse.lessons.length
    setProgress((completedLessons / totalLessons) * 100)
  }

  const loadComments = () => {
    const savedComments = localStorage.getItem(`comments_${params.lessonId}`)
    if (savedComments) {
      setComments(JSON.parse(savedComments))
    }
  }

  const handleMarkComplete = () => {
    setCompleted(true)
    // Update progress
    setProgress(prev => Math.min(prev + 25, 100))
  }

  const handleAddComment = () => {
    if (!comment.trim()) return
    
    const newComment = {
      id: Date.now().toString(),
      user: user.name,
      text: comment,
      timestamp: new Date().toISOString()
    }
    
    const updatedComments = [...comments, newComment]
    setComments(updatedComments)
    localStorage.setItem(`comments_${params.lessonId}`, JSON.stringify(updatedComments))
    setComment('')
  }

  const getCurrentLessonIndex = () => {
    return course?.lessons.findIndex(l => l.id === params.lessonId) || 0
  }

  const handlePrevious = () => {
    const currentIndex = getCurrentLessonIndex()
    if (currentIndex > 0) {
      const prevLesson = course.lessons[currentIndex - 1]
      router.push(`/courses/${params.id}/lesson/${prevLesson.id}`)
    }
  }

  const handleNext = () => {
    const currentIndex = getCurrentLessonIndex()
    if (currentIndex < course.lessons.length - 1) {
      const nextLesson = course.lessons[currentIndex + 1]
      router.push(`/courses/${params.id}/lesson/${nextLesson.id}`)
    }
  }

  if (!user || !lesson || !course) return null

  const currentIndex = getCurrentLessonIndex()
  const hasPrevious = currentIndex > 0
  const hasNext = currentIndex < course.lessons.length - 1

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push(`/courses/${params.id}`)}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Course
          </Button>
          <div className="text-sm text-muted-foreground">
            Lesson {currentIndex + 1} of {course.lessons.length}
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-2xl">{lesson.title}</CardTitle>
                <p className="text-muted-foreground">{lesson.description}</p>
              </div>
              {!completed && (
                <Button onClick={handleMarkComplete}>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Mark Complete
                </Button>
              )}
              {completed && (
                <div className="flex items-center text-green-500">
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                  <span className="font-medium">Completed</span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              <iframe
                src={lesson.videoUrl}
                className="w-full h-full"
                allowFullScreen
                title={lesson.title}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Course Progress</span>
                <span className="text-muted-foreground">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>

            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={!hasPrevious}
                className="flex-1"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous Lesson
              </Button>
              <Button
                onClick={handleNext}
                disabled={!hasNext}
                className="flex-1"
              >
                Next Lesson
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Discussion ({comments.length})
              </h3>
              
              <div className="space-y-2">
                <Textarea
                  placeholder="Add a comment or ask a question..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <Button onClick={handleAddComment}>Post Comment</Button>
              </div>

              <div className="space-y-4">
                {comments.map((c) => (
                  <Card key={c.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
                          {c.user[0].toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium">{c.user}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(c.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm">{c.text}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Up Next</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {course.lessons.slice(currentIndex + 1, currentIndex + 4).map((nextLesson) => (
                <div
                  key={nextLesson.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted cursor-pointer"
                  onClick={() => router.push(`/courses/${params.id}/lesson/${nextLesson.id}`)}
                >
                  <Play className="h-4 w-4 text-primary" />
                  <span className="font-medium">{nextLesson.title}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
