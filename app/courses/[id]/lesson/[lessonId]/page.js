'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { jwtDecode } from 'jwt-decode'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Play, ChevronLeft, ChevronRight, BookOpen, Sparkles, Send } from 'lucide-react' // MODIFIED icons
import Layout from '@/components/Layout'
import { useToast } from '@/hooks/use-toast'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'



const convertYoutubeUrlToEmbed = (url) => {
  // ... (function is unchanged)
  if (!url) return ''
  try {
    const shortRegex = /youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/i
    const normalRegex = /v=([a-zA-Z0-9_-]+)/i
    const shortMatch = url.match(shortRegex)
    const normalMatch = url.match(normalRegex)
    const videoId = shortMatch ? shortMatch[1] : normalMatch ? normalMatch[1] : null
    return videoId ? `https://www.youtube.com/embed/${videoId}` : ''
  } catch { return '' }
}

export default function LessonPlayerPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [user, setUser] = useState(null)
  const [course, setCourse] = useState(null)
  const [currentLesson, setCurrentLesson] = useState(null)
  const [progress, setProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  // NEW: State for AI Chatbot
  const [chatHistory, setChatHistory] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [isAiResponding, setIsAiResponding] = useState(false)


  useEffect(() => {
    // ... (useEffect for auth and data fetching is mostly unchanged)
    const token = localStorage.getItem('lms_auth_token')
    if (!token) return router.push('/login')

    try {
      const decodedUser = jwtDecode(token)
      setUser(decodedUser)
      if (params.id && params.lessonId) fetchCourseAndLessonData(params.id, params.lessonId, token)
    } catch (error) {
      console.error('Invalid token:', error)
      localStorage.removeItem('lms_auth_token')
      router.push('/login')
    }
  }, [params.id, params.lessonId, router])
  
  // NEW: Reset chat history when lesson changes
  useEffect(() => {
    setChatHistory([])
  }, [params.lessonId])

  const fetchCourseAndLessonData = async (courseId, lessonId, token) => {
    setIsLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to fetch course data.')

      const courseData = await res.json()
      const lessonData = courseData.sections.find((s) => s._id === lessonId)
      if (!lessonData) throw new Error('Lesson not found.')

      setCourse(courseData)
      setCurrentLesson(lessonData)

      const currentIndex = courseData.sections.findIndex((s) => s._id === lessonId)
      const totalLessons = courseData.sections.length
      setProgress(((currentIndex + 1) / totalLessons) * 100)

      // log history (optional)
      await fetch(`${API_BASE_URL}/api/course-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ course: courseId }),
      })
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
      router.push(`/courses/${courseId}`)
    } finally {
      setIsLoading(false)
    }
  }

  const getCurrentLessonIndex = () => course?.sections.findIndex((s) => s._id === params.lessonId) ?? -1
  const handlePrevious = () => {
    const currentIndex = getCurrentLessonIndex()
    if (currentIndex > 0) {
      const prevLesson = course.sections[currentIndex - 1]
      router.push(`/courses/${params.id}/lesson/${prevLesson._id}`)
    }
  }

  const handleNext = () => {
    const currentIndex = getCurrentLessonIndex()
    if (course && currentIndex < course.sections.length - 1) {
      const nextLesson = course.sections[currentIndex + 1]
      router.push(`/courses/${params.id}/lesson/${nextLesson._id}`)
    }
  }

  // MODIFIED: AI Chat Handler
  const handleSendMessage = async () => {
    if (!newMessage.trim() || isAiResponding) return
    
    const userMsg = { role: 'user', parts: [{ text: newMessage }] }
    const updatedHistory = [...chatHistory, userMsg]
    setChatHistory(updatedHistory)
    setNewMessage('')
    setIsAiResponding(true)

    try {
        const res = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userMessage: newMessage,
                lessonContext: currentLesson.context,
                history: chatHistory, // Send the history for conversational context
            }),
        });
        
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || 'AI failed to respond.');
        }

        const { response } = await res.json();
        const aiMsg = { role: 'model', parts: [{ text: response }] };
        setChatHistory(prev => [...prev, aiMsg]);

    } catch (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' })
        // Optional: remove the user's message if the AI fails
        setChatHistory(prev => prev.slice(0, -1));
    } finally {
        setIsAiResponding(false);
    }
  }

  if (isLoading || !user || !currentLesson || !course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const currentIndex = getCurrentLessonIndex()
  const hasPrevious = currentIndex > 0
  const hasNext = currentIndex < course.sections.length - 1

  return (
    <Layout user={user}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 md:p-6">
        {/* LEFT SIDEBAR - Course Context */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{course.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{course.description}</p>
              <div className="space-y-2">
                {course.sections.map((sec, index) => (
                  <div key={sec._id} onClick={() => router.push(`/courses/${params.id}/lesson/${sec._id}`)}
                    className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition ${
                      sec._id === currentLesson._id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted text-foreground'
                    }`}>
                    <Play className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{index + 1}. {sec.title}</span>
                  </div>
                ))}
              </div>
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 text-lg font-semibold mb-3">
                  <Sparkles className="h-5 w-5 text-primary" />AI Tutor
                </div>
                <div className="max-h-80 h-80 overflow-y-auto bg-muted/30 rounded-md p-3 flex flex-col space-y-3">
                  {chatHistory.length === 0 ? (
                    <div className="m-auto text-center text-sm text-muted-foreground">
                      <p>Have a question about the lesson?</p>
                      <p>Ask the AI Tutor!</p>
                    </div>
                  ) : (
                    chatHistory.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-background border'}`}>
                          {msg.parts[0].text}
                        </div>
                      </div>
                    ))
                  )}
                  {isAiResponding && (
                     <div className="flex justify-start">
                        <div className="max-w-[80%] rounded-lg px-3 py-2 text-sm bg-background border animate-pulse">
                          Thinking...
                        </div>
                      </div>
                  )}
                </div>
                <div className="flex gap-2 mt-4">
                  <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Ask a question about the lesson..." className="flex-1" disabled={isAiResponding} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}/>
                  <Button onClick={handleSendMessage} disabled={isAiResponding || !newMessage.trim()}><Send className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT SIDE - Video Player and AI Chat */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.push(`/courses/${params.id}`)}>
                  <ChevronLeft className="h-4 w-4 mr-2" /> Back to Course
                </Button>
                <div className="text-sm text-muted-foreground">Lesson {currentIndex + 1} of {course.sections.length}</div>
              </div>
              <CardTitle className="text-2xl mt-2">{currentLesson.title}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="aspect-video bg-black rounded-lg overflow-hidden border">
                <iframe src={convertYoutubeUrlToEmbed(currentLesson.youtubeUrl)} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title={currentLesson.title} />
              </div>

              {currentLesson.context && (
  <div className="p-6 border rounded-2xl bg-gradient-to-b from-muted/40 to-background shadow-sm">
    {/* Header */}
    <div className="flex items-center gap-2 mb-3 pb-2 border-b">
      <BookOpen className="h-5 w-5 text-primary" />
      <h2 className="text-xl font-semibold text-foreground">Lesson Material</h2>
    </div>

    {/* Rich Text Presentation */}
    <div className="prose prose-sm max-w-none text-foreground/90 leading-relaxed">
      {currentLesson.context.split('\n').map((para, index) => {
        // Detect headings, bullet points, or code snippets
        if (para.startsWith('###')) {
          return (
            <h3 key={index} className="text-lg font-semibold mt-4 mb-2 text-primary">
              {para.replace('###', '').trim()}
            </h3>
          )
        } else if (para.startsWith('- ')) {
          return (
            <ul key={index} className="list-disc list-inside ml-4 text-foreground/80">
              <li>{para.replace('- ', '').trim()}</li>
            </ul>
          )
        } else if (para.startsWith('```')) {
          return (
            <pre
              key={index}
              className="bg-muted text-foreground/90 rounded-md p-3 text-xs font-mono overflow-x-auto"
            >
              {para.replace(/```/g, '').trim()}
            </pre>
          )
        } else {
          return (
            <p key={index} className="mb-3">
              {para.trim()}
            </p>
          )
        }
      })}
    </div>
  </div>
)}


              

              {/* Navigation */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} />
              </div>

              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={handlePrevious} disabled={!hasPrevious} className="flex-1"><ChevronLeft className="h-4 w-4 mr-2" /> Previous</Button>
                <Button onClick={handleNext} disabled={!hasNext} className="flex-1">Next <ChevronRight className="h-4 w-4 ml-2" /></Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}