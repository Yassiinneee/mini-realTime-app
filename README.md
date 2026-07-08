<div align="center">

# 💬 Mini Real-Time Discussion Application

A modern **Full-Stack Real-Time Chat Application** built with **React**, **Node.js**, **Express**, and **Socket.IO**. The application provides secure user authentication using JWT, real-time messaging, typing indicators, online user tracking, and persistent message storage through a MongoDB-like JSON database.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real_Time-010101?style=for-the-badge&logo=socketdotio)
![JWT](https://img.shields.io/badge/Auth-JWT-orange?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</div>

---

# 📖 Overview

This project demonstrates how to build a **real-time discussion platform** where authenticated users can communicate instantly through WebSockets. The application combines a responsive React frontend with a secure Express backend and uses Socket.IO to synchronize chat messages and user presence in real time.

The project also showcases modern backend architecture by separating routes, controllers, middleware, models, and socket logic into dedicated modules.

---

# ✨ Features

- 🔐 Secure user registration
- 🔑 JWT Authentication & Authorization
- 🔒 Password hashing using bcrypt
- 💬 Instant real-time messaging
- 👥 Live online users list
- ⌨️ Real-time typing indicator
- 📜 Persistent chat history
- 🔄 Automatic synchronization across connected clients
- 🚪 Secure logout functionality
- 📱 Responsive user interface
- ⚡ Fast development with Vite

---

# 🛠️ Technology Stack

## Frontend

- React 19
- TypeScript
- React Router
- Socket.IO Client
- Tailwind CSS
- Lucide React Icons

## Backend

- Node.js
- Express.js
- Socket.IO
- JSON Web Token (JWT)
- bcryptjs
- dotenv

## Database

- JSON-based persistence layer that simulates MongoDB-style collections and operations.

---

# 📂 Project Structure

```text
mini-real-time-discussion-application/
│
├── assets/
├── src/                       # React Frontend
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   └── ...
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   └── socket/
│
├── server.js                  # Express & Socket.IO Server
├── package.json
└── README.md
```

---

# ⚙️ Installation

## 1. Clone the repository

```bash
git clone https://github.com/my-username/mini-real-time-app.git
```

## 2. Navigate to the project

```bash
cd mini-real-time-discussion-app
```

## 3. Install dependencies

```bash
npm install
```

---

# ▶️ Running the Application

Start the development server:

```bash
npm run dev
```

The application will be available at:

```
http://localhost:3000
```

---

# 📦 Production Build

Build the application:

```bash
npm run build
```

Run the production server:

```bash
npm start
```

---

# 🔐 Authentication Flow

1. User creates an account.
2. Password is securely hashed using **bcryptjs**.
3. User logs in with credentials.
4. Server generates a **JWT access token**.
5. Protected routes validate the token.
6. Authenticated users can join the chat room.

---

# 💬 Real-Time Communication

The application uses **Socket.IO** to provide:

- Instant message delivery
- Online/offline user updates
- Typing notifications
- Automatic synchronization between all connected clients

No page refresh is required.

---

# 🗄️ Database

Instead of using a running MongoDB server, this project includes a lightweight JSON persistence layer that mimics MongoDB/Mongoose behavior.

Stored data includes:

- Registered users
- Chat messages
- Authentication information

This approach keeps the project simple while preserving a MongoDB-like architecture.

---

# 📡 API Endpoints

## Authentication

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user |

## Messages

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/messages` | Retrieve chat history |
| POST | `/api/messages` | Send a new message |

---

# 🧩 Project Architecture

```text
React Client
      │
      │ HTTP (REST API)
      ▼
Express Server
      │
      ├──────── JWT Authentication
      ├──────── Controllers
      ├──────── Routes
      ├──────── Models
      └──────── Socket.IO
                │
                ▼
      Real-Time Communication
                │
                ▼
        JSON Database Storage
```

---

# 📚 Learning Objectives

This project demonstrates:

- Full-Stack application development
- REST API implementation
- JWT authentication
- Password hashing
- Middleware architecture
- Modular backend design
- Socket.IO integration
- Real-time event handling
- State synchronization
- Persistent data storage

---

# 🚀 Future Improvements

- MongoDB integration
- Private messaging
- Group chat rooms
- User profile management
- Message reactions
- Image and file sharing
- Read receipts
- Chat search functionality
- Dark/Light theme
- Deployment using Docker

---

# 👨‍💻 Author

*Yassine Kalthoum*
Developed as a **Full-Stack Real-Time Discussion Application** demonstrating secure authentication, modular backend architecture, and real-time communication using modern JavaScript technologies.

---

<div align="center">

**⭐ If you found this project helpful, consider giving it a star! ⭐**

</div>
