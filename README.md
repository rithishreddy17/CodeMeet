# CodeMeet - Real-time Collaborative Coding Platform

A modern platform for conducting technical interviews and collaborative coding sessions with real-time editing, video chat, and code execution.

## 🚀 Features

### Core Features
- **Real-time Collaborative Editing** - Multi-cursor support with ShareDB on a single shared document
- **Live Video & Audio Calls** - WebRTC-based peer-to-peer communication with connection state indicators
- **Code Execution** - Execute and test code in 60+ programming languages via Judge0 API
- **Multi-Problem Sessions** - Host can switch between multiple coding problems during a session
- **Session Persistence** - Automatic reconnection with state recovery on page refresh
- **Practice Mode** - Solo practice with LeetCode-style problems and test case validation

### Advanced Features
- **Admin Dashboard** - User management, analytics, and problem creation
- **Real-time Chat** - In-room messaging system
- **Contact Form** - EmailJS integration for user inquiries
- **Authentication** - Secure JWT-based auth with role-based access control
- **Code Syntax Highlighting** - Monaco Editor with multi-language support
- **Responsive UI** - Tailwind CSS with dark mode optimized design

### Technical Highlights
- **Single Port Deployment** - Express, Socket.IO, and ShareDB run on the same port (5000) for easy free hosting
- **Automatic Reconnection** - Smart reconnection logic for both WebRTC and WebSocket connections  
- **Race Condition Handling** - Proper event listener ordering to prevent peer visibility issues
- **Session Safety** - Distinguishes between page refresh and tab close to prevent accidental session termination

## 📋 Tech Stack

### Frontend
- **React 19** - Latest React with improved hooks and concurrent features
- **Vite** - Fast build tool and dev server
- **Redux Toolkit** - Centralized state management
- **Tailwind CSS** - Utility-first CSS framework
- **Monaco Editor** - VS Code's editor component
- **Socket.IO Client** - Real-time WebSocket communication
- **ShareDB Client** - Operational transformation for collaborative editing
- **EmailJS** - Client-side email service

### Backend
- **Node.js v20+** - JavaScript runtime
- **Express 5** - Web application framework
- **MongoDB (Mongoose)** - NoSQL database with ODM
- **Socket.IO** - WebSocket server for signaling and real-time events
- **ShareDB** - Operational transformation server for collaborative editing
- **JWT** - Secure token-based authentication
- **Judge0 API** - Remote code execution engine
- **WebSocket (ws)** - Low-level WebSocket server for ShareDB

### Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Port 5173)                  │
│  React + Vite + Redux + Monaco Editor + Tailwind            │
└─────────────────────────────────────────────────────────────┘
         │              │                    │
         │              │                    │
    HTTP/REST      Socket.IO            ShareDB WS
         │          (WebRTC)          (Collaborative)
         │              │                    │
         ▼              ▼                    ▼
┌─────────────────────────────────────────────────────────────┐
│                     Backend (Port 5000)                      │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────────┐    │
│  │ Express  │  │Socket.IO │  │ ShareDB (path:/sharedb)│    │
│  │   API    │  │  Server  │  │      WebSocket         │    │
│  └──────────┘  └──────────┘  └────────────────────────┘    │
│         │              │                    │                │
│         └──────────────┴────────────────────┘                │
│                        │                                      │
│                  HTTP Server                                  │
└─────────────────────────────────────────────────────────────┘
         │                              │
         ▼                              ▼
   MongoDB Atlas                  Judge0 API
```

## 🛠️ Local Development Setup

### Prerequisites
- Node.js (v20+)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd CodeMeet
```

### 2. Backend Setup
```bash
cd Backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### 3. Frontend Setup
```bash
cd Frontend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### 4. Environment Variables

**Backend (.env)**
```env
MONGO_URI=mongodb://localhost:27017/codemeet
JWT_SECRET=<your-64-char-random-secret>
ADMIN_KEY=<your-strong-admin-key>
CORS_ORIGIN=http://localhost:5173
PORT=5000
JUDGE0_PUBLIC=https://ce.judge0.com
```

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
VITE_COLLAB_WS_URL=ws://localhost:5000/sharedb
VITE_EMAILJS_SERVICE_ID=<your-emailjs-service-id>
VITE_EMAILJS_TEMPLATE_ID=<your-emailjs-template-id>
VITE_EMAILJS_PUBLIC_KEY=<your-emailjs-public-key>
```

## 🚀 Deployment Guide

### Deploy Frontend on Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd Frontend
   vercel
   ```

3. **Set Environment Variables** in Vercel Dashboard:
   - `VITE_API_URL` → Your backend URL (e.g., `https://your-backend.onrender.com`)
   - `VITE_SOCKET_URL` → Your backend URL
   - `VITE_COLLAB_WS_URL` → Your backend WebSocket URL with /sharedb path (e.g., `wss://your-backend.onrender.com/sharedb`)
   - `VITE_EMAILJS_SERVICE_ID` → Your EmailJS service ID
   - `VITE_EMAILJS_TEMPLATE_ID` → Your EmailJS template ID
   - `VITE_EMAILJS_PUBLIC_KEY` → Your EmailJS public key

4. **Deploy Production**
   ```bash
   vercel --prod
   ```

### Deploy Backend on Render/Railway

**Backend cannot be deployed on Vercel** (requires WebSocket support and long-running processes).

#### Option 1: Render.com (Recommended)

1. **Create New Web Service** on [Render](https://render.com)
2. **Connect GitHub Repository**
3. **Configure:**
   - **Root Directory**: `Backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free or Starter

4. **Add Environment Variables:**
   ```
   MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/codemeet
   JWT_SECRET=<64-char-random-string>
   ADMIN_KEY=<strong-random-key>
   CORS_ORIGIN=https://your-frontend.vercel.app
   PORT=5000
   JUDGE0_PUBLIC=https://ce.judge0.com
   ```

5. **Deploy** - Render will auto-deploy on push

#### Option 2: Railway.app

1. **Create New Project** on [Railway](https://railway.app)
2. **Deploy from GitHub**
3. **Set Root Directory**: `Backend`
4. **Add Environment Variables** (same as above)
5. **Deploy**

### Database Setup (MongoDB Atlas)

1. **Create Free Cluster** on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. **Create Database User**
3. **Whitelist IP** (0.0.0.0/0 for production)
4. **Get Connection String**
   ```
   mongodb+srv://<username>:<password>@cluster.mongodb.net/codemeet?retryWrites=true&w=majority
   ```
5. **Update `MONGO_URI`** in your backend environment variables

### EmailJS Setup

1. **Create Account** at [EmailJS](https://www.emailjs.com/)
2. **Add Email Service** (Gmail/Outlook)
3. **Create Template** with variables:
   - `{{from_name}}`
   - `{{from_email}}`
   - `{{subject}}`
   - `{{message}}`
   - `{{to_name}}`
4. **Get Keys**:
   - Service ID
   - Template ID
   - Public Key
5. **Update Frontend `.env`**

## 🔒 Security Checklist

### Before Deploying:

- [ ] **Generate Strong Secrets**
  ```bash
  # JWT Secret
  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
  
  # Admin Key
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

- [ ] **Update Production URLs**
  - Backend: Update `CORS_ORIGIN` to production frontend URL
  - Frontend: Update all API URLs to production backend

- [ ] **Database**
  - Use MongoDB Atlas (not local MongoDB)
  - Secure connection string
  - Enable authentication

- [ ] **Environment Variables**
  - Never commit `.env` files
  - All secrets in platform dashboard
  - Strong passwords/keys

- [ ] **HTTPS**
  - Vercel provides HTTPS automatically ✅
  - Render/Railway provide HTTPS automatically ✅

## 📦 Build Commands

### Frontend
```bash
npm run dev      # Development server (http://localhost:5173)
npm run build    # Production build (outputs to dist/)
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
```

### Backend
```bash
npm run dev      # Development with nodemon (auto-restart on changes)
npm start        # Production mode
npm test         # Run tests (if configured)
```

## 🔧 Development Workflow

### Starting Development

1. **Start MongoDB** (if using local):
   ```bash
   mongod
   ```

2. **Start Backend** (terminal 1):
   ```bash
   cd Backend
   npm run dev
   ```
   Wait for: `✅ Server running on port 5000`

3. **Start Frontend** (terminal 2):
   ```bash
   cd Frontend
   npm run dev
   ```
   Visit: `http://localhost:5173`

### Making Changes

**Backend Changes:**
- Nodemon auto-restarts on file save
- Check terminal for errors
- Test API endpoints with Postman/Thunder Client

**Frontend Changes:**
- Vite HMR updates immediately
- **Exception**: `.env` changes require full restart
- Check browser console for errors

### Testing Features

**Collaborative Editing:**
1. Open two browser windows (or incognito + normal)
2. Login with different accounts
3. Create room in window 1, join in window 2
4. Type in editor - should sync in real-time
5. Check console for `[ShareDB]` and `[WebRTC]` logs

**Video/Audio:**
1. Allow camera/mic permissions
2. Both users should see video tiles
3. Check console for connection state logs
4. Toggle video/mic to test controls

## 📚 API Documentation

### Authentication Endpoints

#### POST `/api/auth/register`
Register new user
```json

We welcome contributions! Please follow these guidelines:

### Getting Started
1. Fork the repository
2. Create feature branch: `git checkout -b feature/AmazingFeature`
3. Make your changes
4. Test thoroughly (both backend and frontend)
5. Commit with clear messages: `git commit -m 'Add: AmazingFeature description'`
6. Push to branch: `git push origin feature/AmazingFeature`
7. Open Pull Request with detailed description

### Code Standards
- **Backend**: Follow existing patterns, use async/await, add error handling
- **Frontend**: Use functional components, hooks, and follow Redux Toolkit patterns
- **Both**: Add comments for complex logic, maintain consistent formatting
- **Commits**: Use conventional commits (feat:, fix:, docs:, refactor:, etc.)

### Testing Checklist
Before submitting PR, verify:
- [ ] Backend starts without errors
- [ ] Frontend builds successfully
- [ ] No console errors in browser
- [ ] Collaborative editing works
- [ ] Video/audio connections work
- [ ] Room creation and joining works
- [ ] Page refresh doesn't break functionality
- [ ] Code follows project style

## 🐛 Known Issues

- **ShareDB Performance**: Large documents (>10MB) may experience lag
- **WebRTC Behind Strict NAT**: May need dedicated TURN server
- **Browser Compatibility**: Best experience on Chrome/Edge; Firefox works but with minor CSS differences
- **Mobile Support**: Currently optimized for desktop; mobile UI needs improvement

## 🚀 Roadmap

### Planned Features
- [ ] Screen sharing support
- [ ] Code execution history
- [ ] Team workspaces (multiple rooms per team)
- [ ] Interview recording and replay
- [ ] Whiteboard integration
- [ ] More code execution languages
- [ ] AI-powered code suggestions
- [ ] Performance analytics dashboard
- [ ] Mobile app (React Native)

### Performance Improvements
- [ ] Redis caching for frequently accessed data
- [ ] Database query optimization with indexes
- [ ] Code execution result caching
- [ ] Lazy loading for problem lists
- [ ] WebSocket connection pooling

## 📄 License

This project is licensed under the MIT License - see below for details:

```
MIT License

Copyright (c) 2026 CodeMeet

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```
Returns: `{ success: true, token: "jwt-token", user: {...} }`

#### POST `/api/auth/admin-login`
Special thanks to:

- **[Judge0](https://judge0.com/)** - Robust code execution engine
- **[EmailJS](https://www.emailjs.com/)** - Client-side email service
- **[MongoDB Atlas](https://www.mongodb.com/cloud/atlas)** - Cloud database hosting
- **[ShareDB](https://github.com/share/sharedb)** - Operational transformation library
- **[Socket.IO](https://socket.io/)** - Real-time bidirectional communication
- **[Monaco Editor](https://microsoft.github.io/monaco-editor/)** - VS Code's editor
- **[Vercel](https://vercel.com/)** - Frontend hosting and deployment
- **[Render](https://render.com/)** - Backend hosting platform
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework
- **[React](https://react.dev/)** - UI library
- **[Vite](https://vitejs.dev/)** - Next generation frontend tooling

### Open Source Libraries Used
- `socket.io-client` - WebSocket client
- `sharedb-client` - ShareDB client library  
- `@teamwork/websocket-json-stream` - WebSocket stream wrapper
- `axios` - HTTP client
- `react-redux` / `@reduxjs/toolkit` - State management
- `react-router-dom` - Client-side routing
- `react-hot-toast` - Toast notifications
- `lucide-react` - Icon library
- `@monaco-editor/react` - Monaco React component
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT implementation
- `mongoose` - MongoDB ODM
- `express` - Web framework
- `cors` - CORS middleware
- `dotenv` - Environment variables

## 📧 Support & Contact

- **Issues**: [GitHub Issues](https://github.com/your-username/codemeet/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/codemeet/discussions)
- **Email**: support@codemeet.dev
- **Website**: [Contact Form](/contact)

## 📊 Project Stats

![Stars](https://img.shields.io/github/stars/your-username/codemeet?style=social)
![Forks](https://img.shields.io/github/forks/your-username/codemeet?style=social)
![Issues](https://img.shields.io/github/issues/your-username/codemeet)
![License](https://img.shields.io/github/license/your-username/codemeet)

---

<div align="center">

### ⭐ Star this repo if you find it useful!

**Made with ❤️ for developers by developers**

[Report Bug](https://github.com/your-username/codemeet/issues) · 
[Request Feature](https://github.com/your-username/codemeet/issues) · 
[Documentation](https://github.com/your-username/codemeet/wiki)

</div>
  "name": "Technical Interview - John",
  "problemIds": ["problem-id-1", "problem-id-2"]
}
```

#### GET `/api/rooms/:roomId`
Get room details

#### POST `/api/rooms/:roomId/join`
Join existing room

#### PATCH `/api/rooms/:roomId/end`
End room (host only)

#### PATCH `/api/rooms/:roomId/leave`
Leave room

### Problem Endpoints

#### GET `/api/problems/practice/all`
Get all practice problems (auth required)

#### GET `/api/problems/:id`
Get specific problem details

### Code Execution

#### POST `/api/code/practice/execute`
Run code against single test case
```json
{
  "code": "function solution(x) { return x * 2; }",
  "language": "javascript",
  "problemId": "problem-id",
  "testCaseIndex": 0
}
```

#### POST `/api/code/practice/submit`
Submit solution against all test cases
```json
{
  "code": "function solution(x) { return x * 2; }",
  "language": "javascript",
  "problemId": "problem-id"
}
```

### WebSocket Events (Socket.IO)

**Client → Server:**
- `join-room` - Join room for general events
- `join-room-webrtc` - Join with WebRTC info
- `offer`, `answer`, `ice-candidate` - WebRTC signaling
- `chat-message` - Send chat message
- `video-toggle`, `mic-toggle` - Media controls
- `end-meeting` - Host ends the session

**Server → Client:**
- `existing-peers` - List of current room members
- `new-peer-joined` - New user joined
- `peer-left` - User disconnected
- `chat-message` - Broadcast message
- `meeting-ended` - Room ended by host

### ShareDB WebSocket

**Connection:** `ws://localhost:5000/sharedb?room=ROOMID&name=USERNAME`

**Custom Messages:**
- `{ type: 'init', clientId, color, name }` - Client initialization
- `{ type: 'awareness', users: [...] }` - User presence/cursors
- `{ type: 'cursor', cursor: {...} }` - Cursor position update

**ShareDB Protocol:** Automatic OT synchronization

## 🐛 Troubleshooting

### Common Issues

#### Issue: Port 5000 Already in Use
**Solution**: 
```bash
# Kill process on port 5000 (PowerShell)
$procs = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | 
         Select-Object -ExpandProperty OwningProcess -Unique | 
         Where-Object { $_ -ne 0 }
if ($procs) { $procs | ForEach-Object { Stop-Process -Id $_ -Force } }

# Or change PORT in backend .env
PORT=5001
```

#### Issue: CORS Error
**Solution**: Update `CORS_ORIGIN` in backend `.env` to match frontend URL
```env
# Development
CORS_ORIGIN=http://localhost:5173

# Production
CORS_ORIGIN=https://your-app.vercel.app
```

#### Issue: WebSocket Connection Failed
**Solutions**: 
- **Development**: Ensure backend is running on port 5000
- **Production**: 
  - Use `wss://` (not `ws://`) for ShareDB
  - Update frontend `.env`: `VITE_COLLAB_WS_URL=wss://your-backend.onrender.com/sharedb`
  - Check firewall/hosting settings allow WebSocket
  - Verify hosting platform supports WebSocket (Render/Railway do, Vercel doesn't)
app.js                 # Main server entry point
│   │   ├── collabServer.js        # ShareDB WebSocket server setup
│   │   ├── yjsServer.js           # Alternative Yjs server (unused)
│   │   ├── config/
│   │   │   ├── db.js              # MongoDB connection
│   │   │   ├── env.js             # Environment configuration
│   │   │   └── jwt.js             # JWT setup
│   │   ├── controller/
│   │   │   ├── auth.controller.js       # Login, register, admin auth
│   │   │   ├── room.controller.js       # Room CRUD operations
│   │   │   ├── problem.controller.js    # Problem management
│   │   │   ├── execute.controller.js    # Code execution via Judge0
│   │   │   └── statsController.js       # User/admin statistics
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js       # JWT verification
│   │   │   ├── errorMiddleware.js       # Global error handler
│   │   │   ├── rateLimitMiddleware.js   # Rate limiting
│   │   │   └── validationMiddleware.js  # Request validation
│   │   ├── models/
│   │   │   ├── User.js                  # User schema
│   │   │   ├── Room.js                  # Room schema
│   │   │   ├── Problem.js               # Problem schema
│   │   │   ├── AdminProblem.js          # Admin problem schema
│   │   │   ├── Submission.js            # Code submission schema
│   │   │   └── sessionModel.js          # Session data schema
│   │   ├── routes/
│   │   │   ├── index.js                 # Route aggregation
│   │   │   ├── auth.routes.js           # Auth endpoints
│   │   │   ├── room.routes.js           # Room endpoints
│   │   │   ├── problem.routes.js        # Problem endpoints
│   │   │   ├── executeRoutes.js         # Code execution endpoints
│   │   │   └── statsRoutes.js           # Statistics endpoints
│   │   ├── services/
│   │   │   ├── authService.js           # Auth business logic
│   │   │   ├── roomService.js           # Room business logic
│   │   │   ├── executionService.js      # Code execution logic
│   │   │   └── emailService.js          # Email notifications
│   │   ├── sockets/
│   │   │   └── index.js                 # Socket.IO event handlers
│   │   └── utils/
│   │       ├── constants.js             # App constants
│   │       ├── helpers.js               # Utility functions
│   │       └── logger.js                # Logging utility
│   ├── .env.example                     # Environment template
│   ├── package.json
│   └── SETUP_GUIDE.md                   # Detailed setup instructions
├── Frontend/
│   ├── src/
│   │   ├── main.jsx                     # App entry point
│   │   ├── App.jsx                      # Root component
│   │   ├── components/
│   │   │   ├── AdminRoute.jsx           # Protected admin route
│   │   │   ├── ProtectedRoute.jsx       # Protected user route
│   │   │   └── layout/                  # Header, Footer, etc.
│   │   ├── pages/
│   │   │   ├── Landing.jsx              # Home page
│   │   │   ├── Login.jsx                # User login
│   │   │   ├── Register.jsx             # User registration
│   │   │   ├── Dashboard.jsx            # User dashboard
│   │   │   ├── CreateRoom.jsx           # Create coding room
│   │   │   ├── JoinRoom.jsx             # Join existing room
│   │   │   ├── Room.jsx                 # Main collaborative room (most complex)
│   │   │   ├── Practice.jsx             # Practice problems list
│   │   │   ├── ProblemSolver.jsx        # Solo problem solving
│   │   │   ├── AdminLogin.jsx           # Admin authentication
│   │   │   ├── AdminDashboard.jsx       # Admin panel
│   │   │   ├── AdminProblems.jsx        # Admin problem management
│   │   │   └── ContactUs.jsx            # Contact form
│   │   ├── hooks/
│   │   │   └── useCollabEditor.js       # ShareDB collaborative editing hook
│   │   ├── redux/
│   │   │   ├── store.js                 # Redux store configuration
│   │   │   ├── hooks.js                 # Typed hooks
│   │   │   └── slices/                  # State slices (auth, room, etc.)
│   │   ├── services/
│   │   │   └── api.js                   # API client functions
│   │   ├── config/
│   │   │   └── api.js                   # API endpoints configuration
│   │   └── utils/
│   ├── public/                          # Static assets
│   ├── .env.example                     # Environment template
│   ├── vercel.json                      # Vercel deployment config
│   ├── vite.config.js                   # Vite configuration
│   └── package.json
├── README.md                            # This file
└── SHAREDB_PORT_CONSOLIDATION.md        # Technical docs for port changes
```

## 🎯 Key Files Explained

### Backend

**`app.js`** - Main server file that:
- Creates HTTP server
- Initializes Socket.IO for WebRTC signaling
- Sets up ShareDB on `/sharedb` path
- Configures Express routes and middleware
- All three services (Express, Socket.IO, ShareDB) run on port 5000

**`collabServer.js`** - ShareDB collaborative editing:
- Handles operational transformation for real-time code sync
- Manages cursor awareness and user presence
- Filters custom messages before passing to ShareDB
- Prevents "Invalid message" errors

### Frontend

**`Room.jsx`** - Most complex component with:
- WebRTC peer-to-peer video/audio
- Socket.IO for signaling
- ShareDB collaborative editing via `useCollabEditor` hook
- Monaco Editor integration
- Chat system
- Problem management
- ~1000+ lines of carefully orchestrated real-time features

**`useCollabEditor.js`** - Custom hook for ShareDB:
- Manages WebSocket connection to ShareDB server
- Handles document subscription and OT operations
- Multi-cursor awareness rendering
- Editor content synchronizationolution**: Fixed using `sessionStorage` to detect refresh vs tab close
- Page refresh preserves room state
- Tab close properly ends/leaves room
- Force refresh: Clear browser cache if still having issues

#### Issue: MongoDB Connection Failed
**Solutions**:
- Verify connection string format
- Check IP whitelist in MongoDB Atlas (add `0.0.0.0/0` for all IPs)
- Ensure database user has read/write permissions
- Test connection: `mongosh "your-connection-string"`

#### Issue: Judge0 Rate Limit
**Solutions**: 
- Use Judge0 self-hosted instance
- Upgrade to paid Judge0 tier
- Implement request caching/throttling
- Batch test case execution

#### Issue: EmailJS Not Working
**Solutions**:
- Verify all three keys are correct (Service ID, Template ID, Public Key)
- Check EmailJS dashboard for error logs
- Ensure template variables match: `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`
- Test in EmailJS playground first

#### Issue: Collaborative Editing Not Syncing
**Solutions**:
1. **Check Console**: Look for ShareDB connection errors
2. **Verify WebSocket URL**: Should be `ws://localhost:5000/sharedb?room=ROOMID&name=USERNAME`
3. **Clear Browser Cache**: Hard refresh with `Ctrl+Shift+R`
4. **Check Backend Logs**: Look for ShareDB connection messages
5. **Restart Both Servers**: Backend and Frontend

### Performance Issues

#### Slow Initial Load
- **Production**: Ensure proper build optimization
- **Check Network**: Large Monaco Editor bundle loading
- **Enable Compression**: Gzip/Brotli on hosting platform

#### Video Lag / Poor Quality
- **Check Network Speed**: WebRTC needs good bandwidth
- **Reduce Video Resolution**: Modify constraints in `getUserMedia()`
- **Use TURN Server**: Add dedicated TURN server for better reliability

#### Memory Leaks
- **Ensure Cleanup**: All WebSocket/Socket.IO listeners removed on unmount
- **Close Peer Connections**: Properly close RTCPeerConnection objects
- **Monitor Chrome DevTools**: Memory tab for heap snapshots

## 📝 Project Structure

```
CodeMeet/
├── Backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controller/      # Route controllers
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── sockets/         # Socket.IO handlers
│   │   └── utils/           # Helper functions
│   ├── .env.example
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── redux/           # State management
│   │   ├── hooks/           # Custom hooks
│   │   └── services/        # API services
│   ├── .env.example
│   ├── vercel.json          # Vercel configuration
│   └── package.json
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Judge0](https://judge0.com/) - Code execution engine
- [EmailJS](https://www.emailjs.com/) - Email service
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - Database hosting
- [Vercel](https://vercel.com/) - Frontend hosting
- [Render](https://render.com/) - Backend hosting

## 📧 Contact

For questions or support, visit the [Contact Page](/contact) or email support@codemeet.dev.

---

**Made with ❤️ for developers by developers**
