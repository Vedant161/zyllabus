# Zyllabus

Zyllabus is a centralized academic resource-sharing platform designed specifically for college students. It allows students to access, upload, and manage previous year question papers and notes categorized by various metadata (Department, Year, Semester, Subject, Batch) and provides AI-powered summarization using the GROQ API.

## Features
- **Role-based Access**: Student, Contributor, Admin roles with distinct dashboards and permissions.
- **Strict Authentication**: Restricted to `@pcu.edu.in` domains.
- **Advanced Filtering**: Multi-filter + search system by Batch, Department, Course, Semester, File Type.
- **AI Integration**: Automatic resource summarization via GROQ.
- **Modern UI/UX**: Premium design utilizing #003CFF theme, pure CSS, and dark mode.

## Setup Instructions

### Backend
1. `cd backend`
2. `npm install`
3. Make sure MongoDB is running locally or specify `MONGODB_URI` in `backend/.env`.
4. Add your Groq API key strictly to `GROQ_API_KEY` in `backend/.env`.
5. Run using `node server.js` or `npm start`.

### Frontend
1. `cd frontend`
2. `npm install`
3. Run using `npm run dev`.
4. Open the application in your browser.

## Database Models
- **User**: Name, Email (pcu.edu.in), Password, Role, Batch, Department, Bookmarks.
- **File**: Title, Description, Department, Course, Year, Semester, Subject, Batch, ExamType, FileType, Tags, URL, AI Summary, Contributor, Status, Views, Downloads.
