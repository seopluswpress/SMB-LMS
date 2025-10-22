'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { jwtDecode } from 'jwt-decode'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Edit, Trash2, Sparkles, Loader2 } from 'lucide-react'
import Layout from '@/components/Layout'
import { useToast } from '@/hooks/use-toast'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function EducatorPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState(null)
  const [courses, setCourses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [generatingContextForIndex, setGeneratingContextForIndex] = useState(null)

  const initialSection = { title: '', youtubeUrl: '', context: '' };

  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    sections: [initialSection],
  })

  const [editCourse, setEditCourse] = useState({
    title: '',
    description: '',
    sections: [initialSection],
  })

  useEffect(() => {
    const token = localStorage.getItem('lms_auth_token')
    if (!token) return router.push('/login')

    try {
      const decodedUser = jwtDecode(token)
      if (decodedUser.role !== 'educator' && decodedUser.role !== 'admin') {
        router.push('/courses')
        return
      }
      setUser(decodedUser)
      loadCourses(token)
    } catch (error) {
      console.error("Authentication error:", error)
      localStorage.removeItem('lms_auth_token')
      router.push('/login')
    }
  }, [router])

  const loadCourses = async (token) => {
    setIsLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`, { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error('Failed to fetch courses')
      const data = await res.json()
      setCourses(data)
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateCourse = async () => {
    if (!newCourse.title || !newCourse.description) {
      toast({ title: 'Error', description: 'Please fill in title and description', variant: 'destructive' })
      return
    }
    for (let i = 0; i < newCourse.sections.length; i++) {
      const s = newCourse.sections[i]
      if (!s.title || !s.youtubeUrl) {
        toast({ title: 'Error', description: `Please fill all fields for section ${i + 1}`, variant: 'destructive' })
        return
      }
    }
    const token = localStorage.getItem('lms_auth_token')
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newCourse)
      })
      if (!res.ok) throw new Error((await res.json()).message || 'Failed to create course')
      const created = await res.json()
      setCourses([...courses, created])
      toast({ title: 'Success', description: 'Course created successfully' })
      setIsCreating(false)
      setNewCourse({ title: '', description: '', sections: [{ title: '', youtubeUrl: '' }] })
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    }
  }

  const handleEditClick = (course) => {
    setSelectedCourse(course)
    setEditCourse({ title: course.title, description: course.description, sections: course.sections || [{ title: '', youtubeUrl: '' }] })
    setIsEditing(true)
  }

  const handleUpdateCourse = async () => {
    const token = localStorage.getItem('lms_auth_token')
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${selectedCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(editCourse)
      })
      if (!res.ok) throw new Error((await res.json()).message || 'Failed to update course')
      const updated = await res.json()
      setCourses(courses.map(c => c._id === selectedCourse._id ? updated : c))
      toast({ title: 'Success', description: 'Course updated successfully' })
      setIsEditing(false)
      setSelectedCourse(null)
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    }
  }

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure?')) return
    const token = localStorage.getItem('lms_auth_token')
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error('Failed to delete course')
      setCourses(courses.filter(c => c._id !== courseId))
      toast({ title: 'Deleted', description: 'Course removed' })
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' })
    }
  }

  const handleSectionChange = (type, index, field, value) => {
    const sections = type === 'create' ? [...newCourse.sections] : [...editCourse.sections]
    sections[index][field] = value
    type === 'create' ? setNewCourse({ ...newCourse, sections }) : setEditCourse({ ...editCourse, sections })
  }

  const addSection = (type) => {
    const newSection = { title: '', youtubeUrl: '', context: '' }
    type === 'create' ? setNewCourse({ ...newCourse, sections: [...newCourse.sections, newSection] }) : setEditCourse({ ...editCourse, sections: [...editCourse.sections, newSection] })
  }

  const removeSection = (type, index) => {
    const sections = type === 'create' ? newCourse.sections.filter((_, i) => i !== index) : editCourse.sections.filter((_, i) => i !== index)
    type === 'create' ? setNewCourse({ ...newCourse, sections }) : setEditCourse({ ...editCourse, sections })
  }

  const handleGenerateContext = async (type, index) => {
    setGeneratingContextForIndex(index)
    const courseData = type === 'create' ? newCourse : editCourse
    const lessonTitle = courseData.sections[index].title

    if (!courseData.title || !lessonTitle) {
      toast({
        title: 'Missing Information',
        description: 'Please provide a course title and a title for this lesson before generating.',
        variant: 'destructive',
      })
      setGeneratingContextForIndex(null)
      return
    }

    try {
      // This fetch call remains exactly the same.
      const res = await fetch('/api/ai/generate-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: courseData.title,
          courseDescription: courseData.description,
          lessonTitle: lessonTitle,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || 'Failed to generate content')
      }

      const { context } = await res.json()
      handleSectionChange(type, index, 'context', context)
      toast({ title: 'Success', description: 'AI-generated context has been added.' })
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } finally {
      setGeneratingContextForIndex(null)
    }
  }

  if (!user || isLoading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>

  return (
    <Layout user={user}>
      <div className="space-y-6">
        {/* Header and Dialog Trigger */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Educator Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your courses and track performance</p>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Create Course</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>Create New Course</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-2">
                <Label htmlFor="title">Course Title</Label>
                <Input id="title" value={newCourse.title} onChange={e => setNewCourse({ ...newCourse, title: e.target.value })} />
                <Label htmlFor="description">Course Description</Label>
                <Textarea id="description" value={newCourse.description} onChange={e => setNewCourse({ ...newCourse, description: e.target.value })} rows={4} />

                {newCourse.sections.map((s, i) => (
                  <div key={i} className="border p-3 rounded-md space-y-2 bg-muted/50">
                    <h4 className="font-semibold text-sm">Section {i + 1}</h4>
                    <Input placeholder="Section Title" value={s.title} onChange={e => handleSectionChange('create', i, 'title', e.target.value)} />
                    <Input placeholder="YouTube URL" value={s.youtubeUrl} onChange={e => handleSectionChange('create', i, 'youtubeUrl', e.target.value)} />
                    <Textarea placeholder="Lesson Context (supplementary text, links, etc.)" value={s.context} onChange={e => handleSectionChange('create', i, 'context', e.target.value)} rows={5} />
                    
                    <div className="flex justify-between items-center">
                      <Button variant="outline" size="sm" onClick={() => handleGenerateContext('create', i)} disabled={generatingContextForIndex === i}>
                        {generatingContextForIndex === i ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4 mr-2" />
                        )}
                        Generate with AI
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => removeSection('create', i)}>Remove Section</Button>
                    </div>
                  </div>
                ))}
                <Button variant="secondary" onClick={() => addSection('create')}>+ Add Section</Button>
              </div>
              <div className="flex gap-2 pt-4 border-t flex-shrink-0 bg-white">
                <Button onClick={handleCreateCourse} className="flex-1">Create Course</Button>
                <Button variant="outline" onClick={() => setIsCreating(false)} className="flex-1">Cancel</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Courses List */}
                <Card>
                  <CardHeader><CardTitle>Your Courses</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {courses.length === 0 ? <p className="text-center text-muted-foreground py-8">No courses yet.</p> :
                        courses.map(c => (
                          <Card key={c._id}>
                            <CardContent className="pt-6 flex justify-between items-start">
                              <div>
                                <h3 className="font-semibold text-lg">{c.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{c.description}</p>
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline" onClick={() => handleEditClick(c)}><Edit className="h-4 w-4" /></Button>
                                <Button size="sm" variant="destructive" onClick={() => handleDeleteCourse(c._id)}><Trash2 className="h-4 w-4" /></Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      }
                    </div>
                  </CardContent>
                </Card>
        
                {/* Edit Dialog */}
                <Dialog open={isEditing} onOpenChange={setIsEditing}>
                  <DialogContent className="sm:max-w-lg max-h-[80vh] flex flex-col">
                    <DialogHeader className="flex-shrink-0"><DialogTitle>Edit Course</DialogTitle></DialogHeader>
                    <div className="py-4 overflow-y-auto flex-1 pr-2">
                        <Input className="mb-4" placeholder="Course Title" value={editCourse.title} onChange={e => setEditCourse({ ...editCourse, title: e.target.value })} />
                        <Textarea className="mb-4" placeholder="Course Description" value={editCourse.description} onChange={e => setEditCourse({ ...editCourse, description: e.target.value })} rows={4} />
        
                        <div>
                          <h3 className="font-medium mb-2">Sections</h3>
                          {editCourse.sections.map((s, i) => (
                            <div key={i} className="border p-3 rounded mb-2 space-y-2 bg-muted/50">
                              <Input placeholder="Section Title" value={s.title} onChange={e => handleSectionChange('edit', i, 'title', e.target.value)} />
                              <Input placeholder="YouTube URL" value={s.youtubeUrl} onChange={e => handleSectionChange('edit', i, 'youtubeUrl', e.target.value)} />
                              {/* NEW: Textarea for context */}
                              <Textarea placeholder="Lesson Context" value={s.context} onChange={e => handleSectionChange('edit', i, 'context', e.target.value)} rows={5} />
                              <Button variant="destructive" size="sm" onClick={() => removeSection('edit', i)}>Remove</Button>
                            </div>
                          ))}
                          <Button variant="outline" onClick={() => addSection('edit')}><Plus className="h-4 w-4 mr-1" /> Add Section</Button>
                        </div>
                    </div>
                    <div className="flex gap-2 mt-4 pt-4 border-t flex-shrink-0 bg-white">
                      <Button onClick={handleUpdateCourse} className="flex-1">Update</Button>
                      <Button variant="outline" onClick={() => setIsEditing(false)} className="flex-1">Cancel</Button>
                    </div>
                  </DialogContent>
                </Dialog>

      </div>
    </Layout>
  )
}