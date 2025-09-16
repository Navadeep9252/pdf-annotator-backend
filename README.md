
# 📄 PDF Annotator Backend

Backend service for the **PDF Annotator App** built with **Node.js, Express, and MongoDB**.  
Handles authentication, PDF file uploads, highlight persistence, and user-specific document management.

---

## 🚀 Features
- 🔐 Authentication (signup/login with JWT)  
- 📂 PDF upload API (local storage + metadata in MongoDB)  
- ✨ Highlight API (create, fetch, update, delete highlights)  
- 📚 PDF listing API (user-specific dashboard)  

---

## 🛠️ Tech Stack
- Node.js + Express  
- MongoDB + Mongoose  
- Multer (file uploads)  
- bcryptjs (password hashing)  
- jsonwebtoken (JWT authentication)  
- uuid (unique PDF IDs)  

---

## ⚙️ Setup Instructions
1. Navigate to backend folder:
   ```bash
   cd backend
Install dependencies:

npm install


Create .env file:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key


Start server:

npm run dev   # development (nodemon)
npm start     # production

📂 Project Structure
backend/
│── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── server.js
│── uploads/   (stored PDFs)
└── package.json
