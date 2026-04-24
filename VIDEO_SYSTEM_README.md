# 🎥 FocusED+ Video Learning System

## Overview
This document explains the newly integrated **Hybrid Video Learning System** for FocusED+, which includes:
- **Live Classes** via Jitsi Meet
- **Recorded Lecture Upload** for teachers
- **Video Library** for students to access recorded content

---

## 🚀 Features Implemented

### 1️⃣ Live Class Integration (Jitsi Meet)
- **Route:** `/classroom/live`
- **Access:** Both teachers and students
- **Features:**
  - Embedded Jitsi Meet video conferencing
  - Dynamic room name: `FocusED_class101`
  - Teacher controls: End Class button
  - Student controls: Join/Leave class
  - Full-screen toggle
  - No Jitsi account required

### 2️⃣ Recorded Lecture Upload
- **Route:** `/lectures/upload`
- **Access:** Teachers only (protected route)
- **Features:**
  - Drag & drop video upload
  - File validation (MP4, MOV, AVI, WEBM)
  - Size limit: 100MB (configurable)
  - Upload progress indicator
  - Metadata: title, description, classId
  - Toast notifications for success/failure

### 3️⃣ Lecture Playback Library
- **Route:** `/lectures`
- **Access:** Both teachers and students
- **Features:**
  - Responsive grid layout (2-3 per row on desktop)
  - Video cards with:
    - Thumbnail placeholder
    - Title & description
    - Uploader name
    - Upload date
    - File size
  - Modal video player with controls
  - Teacher-only: Delete lecture button

---

## 📁 New Files Created

### Backend
```
backend/src/
├── models/
│   └── Lecture.js                 # MongoDB schema for lectures
├── controllers/
│   └── lectureController.js      # CRUD operations for lectures
└── routes/
    └── lectureRoutes.js          # API endpoints + multer config
```

### Frontend
```
frontend/src/pages/
├── VideoClassroom.jsx            # Live Jitsi integration
├── RecordedLectures.jsx          # Video library view
└── UploadLecture.jsx             # Teacher upload interface
```

---

## 🔧 Configuration

### Backend Environment Variables (.env)
Add these to your `backend/.env` file:

```env
# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/focusedplus

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here

# Server Configuration
PORT=5000

# File Upload (Optional - defaults used if not set)
MAX_FILE_SIZE=104857600  # 100MB in bytes
```

### Frontend Environment Variables (.env)
Add these to your `frontend/.env` file:

```env
# Backend API URL
VITE_BACKEND_URL=http://localhost:5000
```

---

## 📦 Dependencies Installed

### Backend
- `multer` - File upload handling

### Frontend
- `react-icons` - Icon library for UI

---

## 🎯 API Endpoints

### Lecture Routes
All routes require JWT authentication (`Bearer token` in Authorization header)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/lectures` | All | Get all lectures (query: `?classId=class101`) |
| GET | `/api/lectures/:id` | All | Get single lecture by ID |
| POST | `/api/lectures/upload` | Teachers | Upload new lecture (multipart/form-data) |
| DELETE | `/api/lectures/:id` | Teachers | Delete lecture (owner only) |

### Upload Request Format
```javascript
// FormData structure
{
  video: File,           // Video file (required)
  title: String,         // Lecture title (required)
  description: String,   // Description (required)
  classId: String        // Default: "class101"
}
```

### Response Format
```json
{
  "message": "Lecture uploaded successfully",
  "lecture": {
    "_id": "...",
    "title": "Lecture Title",
    "description": "Description here",
    "uploadedBy": "user_id",
    "uploadedByName": "Teacher Name",
    "videoUrl": "/uploads/lecture-123456.mp4",
    "fileName": "lecture-123456.mp4",
    "fileSize": 25000000,
    "classId": "class101",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 🗺️ Updated Navigation

### Sidebar Links (Role-Based)

**All Users:**
- 🏠 Dashboard → `/dashboard`
- 💬 Chat → `/classroom`
- 🎥 Live Class → `/classroom/live`
- 📚 Recorded Lectures → `/lectures`

**Teachers Only:**
- ⬆️ Upload Lecture → `/lectures/upload`

### Teacher Dashboard Quick Actions
Two new action buttons added:
1. **Start Live Class** - Opens video classroom
2. **Upload Lecture** - Opens upload interface

---

## 🎨 UI Design Guidelines

### Colors & Styling
- **Primary:** Indigo-600 (`bg-indigo-600`)
- **Success:** Green-600 (`bg-green-600`)
- **Danger:** Red-600 (`bg-red-600`)
- **Dark Theme:** All components support dark mode
- **Animations:** Framer Motion for smooth transitions

### Components
- Rounded corners: `rounded-xl`
- Borders: `border-gray-200 dark:border-gray-800`
- Cards: `bg-white dark:bg-gray-900`
- Hover effects: Smooth color transitions

---

## 🔒 Security Features

### Authentication & Authorization
- JWT token validation on all API routes
- Role-based access control (teacher/student)
- Protected routes in React Router
- Token stored in localStorage

### File Upload Security
- File type validation (video formats only)
- File size limits (100MB default)
- Sanitized filenames with timestamps
- Secure storage in `uploads/` directory

---

## 📝 Usage Guide

### For Teachers

#### Starting a Live Class
1. Log in as teacher
2. Click "Start Live Class" on dashboard OR navigate to "Live Class" in sidebar
3. Wait for Jitsi to load
4. Share the room link with students (same URL)
5. Click "End Class" when finished

#### Uploading Recorded Lectures
1. Navigate to "Upload Lecture" (sidebar or dashboard button)
2. Drag & drop video file or click to browse
3. Fill in title and description
4. Click "Upload Lecture"
5. Wait for upload to complete
6. Redirected to lecture library

#### Managing Lectures
1. Go to "Recorded Lectures"
2. View all uploaded videos
3. Click "Watch" to preview
4. Click trash icon to delete (confirmation required)

### For Students

#### Joining Live Class
1. Log in as student
2. Click "Live Class" in sidebar
3. Wait for video room to load
4. Participate in the session
5. Leave when done

#### Watching Recorded Lectures
1. Navigate to "Recorded Lectures"
2. Browse available videos
3. Click "Watch" to play in modal
4. Use video controls (play, pause, seek, volume, fullscreen)

---

## 🐛 Troubleshooting

### Jitsi Not Loading
- Check internet connection
- Ensure no ad blockers are blocking the iframe
- Clear browser cache and reload
- Check browser console for errors

### Video Upload Fails
- **File too large:** Compress video or check size limit
- **Invalid format:** Use MP4, MOV, AVI, or WEBM
- **Network error:** Check backend is running
- **Auth error:** Re-login to refresh token

### Videos Not Playing
- Ensure backend server is running
- Check `VITE_BACKEND_URL` is correctly set
- Verify video file exists in `backend/uploads/`
- Check browser video codec support

### MongoDB Connection Issues
- Verify MongoDB is running (`mongod` service)
- Check `MONGO_URI` in backend `.env`
- Ensure network allows connections
- Review backend console logs

---

## 🚦 Testing Checklist

### Live Classes
- [ ] Teacher can start live class
- [ ] Student can join same room
- [ ] Video/audio works for both roles
- [ ] Fullscreen toggle functions
- [ ] End class button works (teacher only)

### Video Upload
- [ ] File validation works (type & size)
- [ ] Drag & drop functions correctly
- [ ] Upload progress shows accurately
- [ ] Success toast appears
- [ ] Lecture appears in library

### Video Library
- [ ] All lectures display correctly
- [ ] Video cards show proper metadata
- [ ] Modal player opens on click
- [ ] Video plays with controls
- [ ] Delete works (teacher only)

---

## 📊 Database Schema

### Lectures Collection
```javascript
{
  _id: ObjectId,
  title: String,              // Required
  description: String,        // Required
  uploadedBy: ObjectId,       // Ref: User._id
  uploadedByName: String,     // Cached user name
  videoUrl: String,           // "/uploads/filename.mp4"
  fileName: String,           // "lecture-123456.mp4"
  fileSize: Number,           // Bytes
  duration: Number,           // Seconds (optional)
  classId: String,            // "class101" (default)
  createdAt: Date             // Auto-generated
}
```

---

## 🔄 Future Enhancements (Optional)

### Potential Additions
- [ ] Video transcoding for optimization
- [ ] Thumbnail auto-generation from video
- [ ] Chapters/timestamps in videos
- [ ] Comments/notes on lectures
- [ ] Quiz integration after videos
- [ ] View count & analytics
- [ ] Firebase Storage integration (replace local storage)
- [ ] Live class recording feature
- [ ] Subtitles/captions support
- [ ] Multiple quality options (360p, 720p, 1080p)

---

## 🆘 Support

If you encounter issues:
1. Check this README first
2. Review browser console for errors
3. Check backend logs in terminal
4. Verify all environment variables are set
5. Ensure all dependencies are installed

---

## 📜 License
This is part of the FocusED+ platform. All rights reserved.

---

**Built with ❤️ using React, Node.js, Express, MongoDB, Socket.io & Jitsi Meet**
