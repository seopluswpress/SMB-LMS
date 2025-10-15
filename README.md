# LearnHub - Learning Management System (LMS)

A comprehensive, role-based Learning Management System built with Next.js, MongoDB, and Supabase (ready for integration).

## 🚀 Features

### Authentication
- **Email & Password Login** - Traditional authentication with role selection
- **Magic Link OTP** - Passwordless authentication via email (ready for Supabase integration)
- **Role-Based Access Control** - 4 user roles with different permissions:
  - **Student**: Access courses, track progress, leave comments
  - **Educator**: Create and manage courses, track student performance
  - **Admin**: Manage all users, courses, and platform analytics
  - **Marketer**: View analytics, track enrollments and revenue

### Student Features
- Browse course catalog with search and filters
- View course details with curriculum breakdown
- Enroll in courses
- Watch video lessons (ready for Cloudinary integration)
- Track learning progress with completion indicators
- Leave comments and engage in discussions
- Continue watching from where you left off

### Educator Dashboard
- Create and manage courses
- Add course metadata (title, description, category, pricing)
- Upload course thumbnails
- Publish/unpublish courses
- Track student enrollments and revenue
- View course performance metrics

### Admin Dashboard
- Monitor platform-wide metrics:
  - Total users
  - Total courses
  - Active learners
  - Total watch time
- Manage all courses (approve/reject/publish)
- Manage user accounts and roles
- View detailed course and user statistics

### Marketer Dashboard
- Comprehensive analytics with charts:
  - Enrollment trends over time
  - Revenue tracking
  - Course performance by category
  - Student retention rates
  - Completion metrics
- Beautiful data visualizations using Recharts

### Course Player
- Full-screen video player (ready for Cloudinary integration)
- Lesson navigation (previous/next)
- Progress tracking
- Mark lessons as complete
- Comments section for each lesson
- "Up Next" suggestions

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes
- **Database**: MongoDB (ready for integration)
- **Authentication**: Mock system (ready for Supabase Auth)
- **Video Storage**: Placeholder videos (ready for Cloudinary)
- **Charts**: Recharts
- **Icons**: Lucide React

## 📁 Project Structure

```
/app
├── app/
│   ├── page.js                    # Home page with auth redirect
│   ├── layout.js                  # Root layout with Toaster
│   ├── login/page.js              # Login page with role selection
│   ├── courses/
│   │   ├── page.js                # Course catalog
│   │   ├── [id]/page.js           # Course detail page
│   │   └── [id]/lesson/[lessonId]/page.js  # Lesson player
│   ├── educator/page.js           # Educator dashboard
│   ├── admin/page.js              # Admin dashboard
│   ├── marketer/page.js           # Marketer analytics dashboard
│   └── api/[[...path]]/route.js   # Backend API routes
├── components/
│   ├── Layout.js                  # Main layout with navigation
│   └── ui/                        # shadcn/ui components
├── hooks/
│   └── use-toast.js               # Toast notifications hook
└── lib/
    └── utils.js                   # Utility functions
```

## 🔌 API Endpoints

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create a new course
- `GET /api/courses/:id` - Get course details
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Enrollments
- `GET /api/enrollments/:userId` - Get user enrollments
- `POST /api/enrollments` - Enroll in a course

### Progress
- `POST /api/progress` - Update lesson progress
- `GET /api/progress/:userId/:courseId` - Get user progress

### Comments
- `GET /api/comments/:lessonId` - Get lesson comments
- `POST /api/comments` - Add a comment

### Analytics
- `GET /api/analytics` - Get platform analytics

### Cloudinary (Ready for Integration)
- `POST /api/cloudinary/sign` - Get upload signature
- `POST /api/courses/:courseId/lessons/:lessonId/video` - Upload video metadata

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and Yarn
- MongoDB running locally or connection string

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   cd /app
   yarn install
   ```

3. Set up environment variables in `.env`:
   ```env
   MONGO_URL=mongodb://localhost:27017
   DB_NAME=lms_database
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   CORS_ORIGINS=*
   ```

4. Start the development server:
   ```bash
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

### Default Login
Use any email/password combination and select your role:
- **Student**: View and enroll in courses
- **Educator**: Create and manage courses  
- **Admin**: Manage platform
- **Marketer**: View analytics

For Magic Link OTP, use code: `123456`

## 🔄 Integration Readiness

### Supabase Integration
The app is structured to easily integrate Supabase:

1. **Authentication**: Replace mock auth in `/app/login/page.js` with Supabase Auth
   - Email/password sign-in
   - Magic link OTP
   - Session management

2. **Database**: Replace localStorage with Supabase database
   - User profiles
   - Courses and enrollments
   - Progress tracking
   - Comments

### Cloudinary Integration
Video upload flow is ready for Cloudinary:

1. **Upload Signature**: Backend endpoint at `/api/cloudinary/sign`
2. **Direct Upload**: Client-side direct upload to Cloudinary
3. **Video Metadata**: Store video URLs and metadata
4. **Video Player**: Replace placeholder videos with Cloudinary URLs

## 🎨 Design System

Built with shadcn/ui components and Tailwind CSS:
- Consistent color scheme using CSS variables
- Responsive layouts for all screen sizes
- Dark/light theme ready (Toaster component supports it)
- Accessible components with proper ARIA labels
- Beautiful animations and transitions

## 📊 Mock Data

The application currently uses mock data stored in localStorage:
- User sessions
- Course enrollments
- Educator courses
- Comments
- Progress tracking

This makes it easy to test and demonstrate all features before connecting to real databases.

## 🚦 Next Steps

1. **Integrate Supabase**:
   - Set up Supabase project
   - Configure authentication
   - Create database schema
   - Replace mock auth and localStorage

2. **Integrate Cloudinary**:
   - Set up Cloudinary account
   - Configure upload widget
   - Implement video player
   - Add thumbnail upload

3. **Add Features**:
   - Email notifications
   - Payment processing (Stripe)
   - Course ratings and reviews
   - Certificates of completion
   - Live classes
   - Quizzes and assessments

## 📝 License

MIT License - feel free to use this project for learning or production!

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Charts by [Recharts](https://recharts.org/)

---

**Status**: ✅ MVP Complete - All core features implemented and ready for integration!
