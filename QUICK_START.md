# 🚀 Quick Start Guide - FocusED+ Video Learning System

## Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or cloud URI)
- npm or yarn package manager

---

## 📦 Installation Steps

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies
```bash
cd frontend
npm install
```

---

## ⚙️ Configuration

### 1. Backend Configuration
Create `backend/.env` file (or copy from `.env.example`):

```env
MONGO_URI=mongodb://localhost:27017/focusedplus
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

**Important:** Change `JWT_SECRET` to a secure random string in production!

### 2. Frontend Configuration
Create `frontend/.env` file (or copy from `.env.example`):

```env
VITE_BACKEND_URL=http://localhost:5000
```

---

## 🎬 Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```

Expected output:
```
🚀 Server running on port 5000
✅ MongoDB Connected
```

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v7.x.x ready in xxx ms
➜ Local: http://localhost:5173/
```

---

## 🧪 Testing the Video System

### 1. Create Test Accounts
1. Open `http://localhost:5173/register`
2. Create a **Teacher** account
3. Create a **Student** account

### 2. Test Live Classes
**As Teacher:**
1. Login with teacher account
2. Click "Start Live Class" button on dashboard
3. Wait for Jitsi to load
4. Copy the URL

**As Student:**
1. Login with student account (in incognito/another browser)
2. Navigate to "Live Class" in sidebar
3. Both users should see each other in the video room

### 3. Test Video Upload
**As Teacher:**
1. Navigate to "Upload Lecture"
2. Prepare a test video (MP4, < 100MB)
3. Drag & drop or click to select
4. Fill in title: "Test Lecture"
5. Fill in description: "This is a test"
6. Click "Upload Lecture"
7. Wait for success message

### 4. Test Video Playback
**As Student:**
1. Navigate to "Recorded Lectures"
2. You should see the uploaded lecture
3. Click "Watch" button
4. Video should play in modal

---

## 📂 File Structure

```
FocusEd+/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── lectureController.js       ← NEW
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Message.js
│   │   │   └── Lecture.js                 ← NEW
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── messageRoutes.js
│   │   │   └── lectureRoutes.js           ← NEW
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   └── index.js                       ← UPDATED
│   ├── uploads/                           ← NEW (auto-created)
│   ├── .env                               ← CREATE THIS
│   ├── .env.example                       ← NEW
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx                ← UPDATED
│   │   │   ├── Loader.jsx
│   │   │   └── QueryCard.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── TeacherDashboard.jsx       ← UPDATED
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── Classroom.jsx
│   │   │   ├── VideoClassroom.jsx         ← NEW
│   │   │   ├── RecordedLectures.jsx       ← NEW
│   │   │   └── UploadLecture.jsx          ← NEW
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx                        ← UPDATED
│   │   └── main.jsx
│   ├── .env                               ← CREATE THIS
│   ├── .env.example                       ← NEW
│   └── package.json
│
├── VIDEO_SYSTEM_README.md                 ← NEW (Full Documentation)
└── QUICK_START.md                         ← NEW (This file)
```

---

## 🔑 Key Features Checklist

### ✅ Live Classes (Jitsi Meet)
- [x] Embedded video conferencing
- [x] Dynamic room names
- [x] Teacher controls (End Class)
- [x] Student access (Join Class)
- [x] Fullscreen mode

### ✅ Video Upload
- [x] Drag & drop interface
- [x] File validation (type & size)
- [x] Upload progress tracking
- [x] Metadata storage (title, description)
- [x] Teacher-only access

### ✅ Video Library
- [x] Responsive grid layout
- [x] Video card UI
- [x] Modal video player
- [x] Delete functionality (teacher)
- [x] Both roles can view

### ✅ Navigation & UI
- [x] Sidebar integration
- [x] Role-based navigation
- [x] Teacher dashboard buttons
- [x] Dark theme support
- [x] Smooth animations

---

## 🐛 Common Issues & Fixes

### "Cannot connect to MongoDB"
**Solution:**
1. Start MongoDB: `mongod` (or start service)
2. Check MONGO_URI in `.env`
3. Verify port 27017 is not blocked

### "Port 5000 already in use"
**Solution:**
1. Change PORT in backend `.env`
2. Update VITE_BACKEND_URL in frontend `.env`
3. Restart both servers

### "Module not found: react-icons"
**Solution:**
```bash
cd frontend
npm install react-icons
```

### "Module not found: multer"
**Solution:**
```bash
cd backend
npm install multer
```

### Videos not loading in player
**Solution:**
1. Check backend console for errors
2. Verify `uploads/` folder exists
3. Ensure backend URL is correct in frontend `.env`
4. Try clearing browser cache

---

## 📱 Browser Compatibility

**Recommended Browsers:**
- Chrome/Edge (v90+)
- Firefox (v88+)
- Safari (v14+)

**Note:** Jitsi Meet works best in Chrome/Chromium-based browsers.

---

## 🔐 Security Notes

### Development
- Default JWT secret is for development only
- MongoDB connection is local

### Production Deployment
- [ ] Change JWT_SECRET to secure random string
- [ ] Use MongoDB Atlas or secure database
- [ ] Enable CORS with specific origins
- [ ] Add rate limiting on upload endpoint
- [ ] Use environment-specific .env files
- [ ] Enable HTTPS for video streaming

---

## 📞 Support Resources

- **Full Documentation:** `VIDEO_SYSTEM_README.md`
- **Environment Config:** `.env.example` files
- **API Documentation:** See VIDEO_SYSTEM_README.md

---

## 🎯 Next Steps

1. ✅ Install dependencies
2. ✅ Configure environment variables
3. ✅ Start both servers
4. ✅ Create test accounts
5. ✅ Test all features
6. 🚀 Deploy to production (optional)

---

**Happy Teaching & Learning! 🎓**
