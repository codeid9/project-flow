# ProjectFlow 🚀

A modern full-stack project and task management application built with React, Node.js, Express, and MongoDB.

ProjectFlow helps users organize projects, manage tasks, track productivity, and stay on top of deadlines through an intuitive dashboard.

## ✨ Features

### 🔐 Authentication & Profile
- GitHub OAuth Authentication
- JWT-based Authentication
- Protected Routes
- Persistent Login Sessions
- Profile Management
- Custom Avatar Selection
- Change Password for Password-based Accounts

### 📁 Project Management
- Create, Read, Update & Delete Projects
- Project-wise Task Management
- User and Project Ownership
- Project Search
- Project Progress Tracking
- Project Performance Overview

### ✅ Task Management
- Create, Read, Update & Delete Tasks
- Task Status Management
- Task Priority Levels
- Due Dates
- Task Search
- Filter by Status and Priority
- Sort by Due Date, Priority & Creation Date
- Custom Task Labels with Colors
- Filter Tasks by Labels

### 📋 Kanban Board
- Drag & Drop Task Management
- Three Status Columns:
  - Todo
  - In Progress
  - Done
- Update Task Status by Dragging
- Persistent Status Updates

### 📅 Calendar
- Monthly Calendar View
- View Tasks by Due Date
- Navigate Between Months
- Today Shortcut
- Selected Date Task Details

### 📊 Dashboard & Productivity Analytics
- Project and Task Statistics
- Project Progress Overview
- Recent Tasks and Projects
- Recent Notifications
- Due Date Reminders
- Weekly Productivity Analytics
- Tasks Created vs Completed Chart
- 30-Day Productivity Heatmap
- Most Productive Day Tracking

### 💬 Task Collaboration
- Task Comments
- Activity History & Timeline
- Track Task Creation
- Track Task Updates
- Track Task Status Changes

### 🔔 Notifications
- In-App Notifications
- Unread Notification Count
- Mark Notifications as Read
- Due Date Reminder Notifications

### 🎨 User Experience
- Dark Mode & Light Mode
- Theme Preference Persistence
- Modern Dashboard Interface
- Responsive UI improvements in progress

## 🛠️ Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router DOM
- Context API
- React Icons
- dnd-kit (Drag & Drop)

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- node-cron

### Authentication
- GitHub OAuth
- JSON Web Tokens (JWT)

## 📂 Project Structure

```text
ProjectFlow/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layout/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── middleware/
│   │   ├── model/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
│
└── README.md
```

## ⚙️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/codeid9/project-flow.git
cd ProjectFlow
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=8080
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:8080/api/auth/github/callback

FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

## 🌐 Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 📌 Development Status

ProjectFlow is actively under development.

New features, improvements, and optimizations are being added step by step.

The focus is on building a practical, user-friendly project management experience while continuously improving functionality and performance.

## 👨‍💻 Developer

Built with ❤️ as a continuous learning and development project.

More updates coming soon! 🚀