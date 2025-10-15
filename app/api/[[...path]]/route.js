import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'

// MongoDB connection
let client
let db

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME || 'lms_database')
  }
  return db
}

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Route handler function
async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()

    // Root endpoint
    if (route === '/' && method === 'GET') {
      return handleCORS(NextResponse.json({ 
        message: "LearnHub LMS API",
        version: "1.0.0",
        status: "operational"
      }))
    }

    // ============ COURSES ENDPOINTS ============
    
    // Get all courses - GET /api/courses
    if (route === '/courses' && method === 'GET') {
      const courses = await db.collection('courses')
        .find({})
        .toArray()
      
      const cleanedCourses = courses.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleanedCourses))
    }

    // Create course - POST /api/courses
    if (route === '/courses' && method === 'POST') {
      const body = await request.json()
      
      const course = {
        id: uuidv4(),
        ...body,
        created_at: new Date(),
        updated_at: new Date()
      }

      await db.collection('courses').insertOne(course)
      const { _id, ...cleanedCourse } = course
      return handleCORS(NextResponse.json(cleanedCourse))
    }

    // Get single course - GET /api/courses/:id
    if (route.startsWith('/courses/') && method === 'GET' && path.length === 2) {
      const courseId = path[1]
      const course = await db.collection('courses').findOne({ id: courseId })
      
      if (!course) {
        return handleCORS(NextResponse.json(
          { error: "Course not found" },
          { status: 404 }
        ))
      }

      const { _id, ...cleanedCourse } = course
      return handleCORS(NextResponse.json(cleanedCourse))
    }

    // Update course - PUT /api/courses/:id
    if (route.startsWith('/courses/') && method === 'PUT' && path.length === 2) {
      const courseId = path[1]
      const body = await request.json()
      
      await db.collection('courses').updateOne(
        { id: courseId },
        { $set: { ...body, updated_at: new Date() } }
      )

      const course = await db.collection('courses').findOne({ id: courseId })
      const { _id, ...cleanedCourse } = course
      return handleCORS(NextResponse.json(cleanedCourse))
    }

    // Delete course - DELETE /api/courses/:id
    if (route.startsWith('/courses/') && method === 'DELETE' && path.length === 2) {
      const courseId = path[1]
      
      await db.collection('courses').deleteOne({ id: courseId })
      
      return handleCORS(NextResponse.json({ message: "Course deleted successfully" }))
    }

    // ============ ENROLLMENTS ENDPOINTS ============
    
    // Get user enrollments - GET /api/enrollments/:userId
    if (route.startsWith('/enrollments/') && method === 'GET' && path.length === 2) {
      const userId = path[1]
      const enrollments = await db.collection('enrollments')
        .find({ user_id: userId })
        .toArray()
      
      const cleanedEnrollments = enrollments.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleanedEnrollments))
    }

    // Enroll in course - POST /api/enrollments
    if (route === '/enrollments' && method === 'POST') {
      const body = await request.json()
      
      const enrollment = {
        id: uuidv4(),
        user_id: body.user_id,
        course_id: body.course_id,
        enrolled_at: new Date(),
        progress: 0,
        completed: false
      }

      await db.collection('enrollments').insertOne(enrollment)
      const { _id, ...cleanedEnrollment } = enrollment
      return handleCORS(NextResponse.json(cleanedEnrollment))
    }

    // ============ PROGRESS ENDPOINTS ============
    
    // Update lesson progress - POST /api/progress
    if (route === '/progress' && method === 'POST') {
      const body = await request.json()
      
      const progress = {
        id: uuidv4(),
        user_id: body.user_id,
        course_id: body.course_id,
        lesson_id: body.lesson_id,
        completed: body.completed || false,
        completed_at: body.completed ? new Date() : null,
        watch_time: body.watch_time || 0
      }

      await db.collection('progress').insertOne(progress)
      const { _id, ...cleanedProgress } = progress
      return handleCORS(NextResponse.json(cleanedProgress))
    }

    // Get user progress for a course - GET /api/progress/:userId/:courseId
    if (route.startsWith('/progress/') && method === 'GET' && path.length === 3) {
      const userId = path[1]
      const courseId = path[2]
      
      const progressRecords = await db.collection('progress')
        .find({ user_id: userId, course_id: courseId })
        .toArray()
      
      const cleanedProgress = progressRecords.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleanedProgress))
    }

    // ============ COMMENTS ENDPOINTS ============
    
    // Get lesson comments - GET /api/comments/:lessonId
    if (route.startsWith('/comments/') && method === 'GET' && path.length === 2) {
      const lessonId = path[1]
      const comments = await db.collection('comments')
        .find({ lesson_id: lessonId })
        .sort({ created_at: -1 })
        .toArray()
      
      const cleanedComments = comments.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleanedComments))
    }

    // Add comment - POST /api/comments
    if (route === '/comments' && method === 'POST') {
      const body = await request.json()
      
      const comment = {
        id: uuidv4(),
        lesson_id: body.lesson_id,
        user_id: body.user_id,
        user_name: body.user_name,
        text: body.text,
        created_at: new Date()
      }

      await db.collection('comments').insertOne(comment)
      const { _id, ...cleanedComment } = comment
      return handleCORS(NextResponse.json(cleanedComment))
    }

    // ============ ANALYTICS ENDPOINTS ============
    
    // Get analytics data - GET /api/analytics
    if (route === '/analytics' && method === 'GET') {
      const totalCourses = await db.collection('courses').countDocuments()
      const totalEnrollments = await db.collection('enrollments').countDocuments()
      const totalUsers = await db.collection('users').countDocuments()
      
      const analytics = {
        total_courses: totalCourses,
        total_enrollments: totalEnrollments,
        total_users: totalUsers,
        active_learners: Math.floor(totalUsers * 0.7),
        total_watch_time: "45,678 hours"
      }
      
      return handleCORS(NextResponse.json(analytics))
    }

    // ============ CLOUDINARY SIGNATURE ENDPOINT ============
    
    // Get Cloudinary upload signature - POST /api/cloudinary/sign
    if (route === '/cloudinary/sign' && method === 'POST') {
      // This is a placeholder for when Cloudinary is integrated
      return handleCORS(NextResponse.json({
        signature: "mock_signature",
        timestamp: Date.now(),
        api_key: "mock_api_key",
        cloud_name: "mock_cloud_name"
      }))
    }

    // ============ VIDEO ENDPOINTS ============
    
    // Upload video metadata - POST /api/courses/:courseId/lessons/:lessonId/video
    if (route.match(/^\/courses\/[^/]+\/lessons\/[^/]+\/video$/) && method === 'POST') {
      const body = await request.json()
      
      const videoMetadata = {
        id: uuidv4(),
        course_id: path[1],
        lesson_id: path[3],
        video_url: body.video_url,
        duration: body.duration,
        uploaded_at: new Date()
      }

      await db.collection('lesson_videos').insertOne(videoMetadata)
      const { _id, ...cleanedMetadata } = videoMetadata
      return handleCORS(NextResponse.json(cleanedMetadata))
    }

    // Route not found
    return handleCORS(NextResponse.json(
      { error: `Route ${route} not found` }, 
      { status: 404 }
    ))

  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json(
      { error: "Internal server error", details: error.message }, 
      { status: 500 }
    ))
  }
}

// Export all HTTP methods
export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute