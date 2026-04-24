# FocusED+ 🚀

**Smart Interactive Learning & Emergency-Resilient Classroom Platform**

FocusED+ is a full-stack web platform designed to make online education more **interactive, structured, and resilient**. It addresses critical gaps in existing online learning tools such as missed student doubts, low engagement, lack of real-time analytics, and complete breakdown of learning during emergencies (e.g., floods, pandemics).

The platform supports **normal online classes as well as emergency learning scenarios**, ensuring academic continuity at all times.

---

## 🔍 Problem Statement

Current online learning platforms (Google Meet, Zoom, MS Teams, etc.) suffer from:

- ❌ Student doubts getting lost in chat
- ❌ No mechanism to track unresolved queries
- ❌ Low student engagement and participation
- ❌ No real-time quizzes with analytics
- ❌ No disaster-resilient or low-bandwidth learning support

FocusED+ is built to solve these challenges through **intelligent query management, real-time engagement tools, and resilient system design**.

---

## ✨ Key Features (Phase 1)

### 🧠 Smart Query Retention System

- Student doubts are stored persistently
- Unresolved queries automatically reappear after a defined time (e.g., 20 minutes)
- Queries cannot be marked resolved without proper explanation

### 🎥 Persistent Live Class (Jitsi Integration)

- Live class remains active even when switching tabs
- Class ends only when teacher clicks **End Class**
- Teacher can manage quizzes, queries, and analytics during the class

### ❓ Real-Time Query & Chat System

- Socket.io-based real-time communication
- Separate panels for chat and queries (no clutter in dashboards)

### 📝 Real-Time Quiz System

- Teachers can send multiple timed quizzes during live class
- Instant evaluation and feedback
- Quiz performance stored for analytics

### 📊 Role-Based Dashboards

**Teacher Dashboard**
- Student count, query stats, quiz stats
- Engagement overview
- Quick actions (Start Class, Create Quiz, Resolve Queries)

**Student Dashboard**
- Live class status (Online / Offline)
- Quiz history and performance
- Query tracking and notifications

### 🌐 Modern UI/UX

- Built with Vite + React + TailwindCSS
- Responsive, professional EdTech-style design
- Personalized welcome message with user name
- Dark / Light mode support

---

## 🧩 Phase 2 (Planned Enhancements)

- 🤖 AI-based engagement scoring
- 🤖 AI-assisted query categorization & summarization
- 📈 Predictive analytics for student performance
- 🧠 Adaptive AI-generated quizzes
- 🌍 Low-bandwidth & offline learning mode
- 🌐 Multi-language support

---

## 🛠️ Tech Stack

### Frontend

- **React** (Vite)
- **Tailwind CSS** for styling
- **Recharts / Chart.js** for analytics
- **Jitsi Meet** for live classes

### Backend

- **Node.js** runtime
- **Express.js** framework
- **Socket.io** for real-time communication
- **JWT** for authentication

### Database

- **MongoDB** (with Mongoose ODM)

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/focused.git
cd focused
```

### 2️⃣ Backend Setup

```bash
cd backend
npm install
npm run dev
```

**Create a `.env` file in the `backend` folder:**

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

**URLs:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

---

## 👤 User Roles

### Teacher

- Start live class
- Send quizzes
- Resolve queries
- View analytics

### Student

- Join live class
- Ask doubts
- Attempt quizzes
- Track performance

---

## 📁 Project Structure

```
FocusED+/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # MongoDB schemas
│   │   ├── routes/       # API endpoints
│   │   ├── middleware/   # Auth & custom middleware
│   │   └── utils/        # Helper functions
│   └── package.json
│
├── frontend/             # React + Vite + TailwindCSS
│   ├── public/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context
│   │   ├── services/     # API calls
│   │   └── utils/        # Utilities
│   └── package.json
```

---

## 🚀 Getting Started

1. **Clone the repository** and navigate to the project directory
2. **Set up backend**: Install dependencies and configure MongoDB
3. **Set up frontend**: Install dependencies and run the dev server
4. **Access the app** at `http://localhost:3000`
5. **Create an account** as Teacher or Student

---

## 📝 License

This project is licensed under the MIT License.

---

## 🤝 Contributing

Contributions are welcome! Feel free to fork this repository and submit pull requests.

---

## 📞 Support

For issues, questions, or feedback, please open an issue on GitHub.

**Happy Learning with FocusED+! 🎓**
