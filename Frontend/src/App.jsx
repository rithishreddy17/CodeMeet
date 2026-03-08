import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useUserDispatch } from './redux/hooks';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Landing from './pages/Landing.jsx';
import Features from './pages/Features.jsx';
import HowItWorks from './pages/HowItWorks.jsx';
import ProblemAdmin from './pages/ProblemAdmin.jsx';
import ProblemView from './pages/ProblemView.jsx';
import CreateRoom from './pages/CreateRoom.jsx';
import Room from './pages/Room.jsx';
import JoinRoom from './pages/JoinRoom.jsx';
import RoomEnded from './pages/RoomEnded.jsx';
import DemoPage from './pages/DemoPage.jsx';
import Practice from './pages/Practice.jsx';
import ProblemSolver from './pages/ProblemSolver.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminProblems from './pages/AdminProblems.jsx';
import AdminProblemCreate from './pages/AdminProblemCreate.jsx';
import AdminProblemEdit from './pages/AdminProblemEdit.jsx';
import AdminProblemView from './pages/AdminProblemView.jsx';
import EditProfile from './pages/EditProfile.jsx';
import ContactUs from './pages/ContactUs.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import PublicRoute from './components/PublicRoute.jsx';


function App() {
  const { hydrateUser } = useUserDispatch();

  // Hydrate user data from localStorage on app mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        hydrateUser(userData);
      } catch (err) {
        console.error('Failed to hydrate user:', err);
      }
    }
  }, [hydrateUser]);

  return (
    <>
      <Toaster position="top-center" />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/features" element={<Features />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/contact" element={<ContactUs />} />
          
          {/* Auth Routes (redirect if already logged in) */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/admin-login" element={<PublicRoute><AdminLogin /></PublicRoute>} />
          
          {/* Protected User Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/problem-admin" element={<ProtectedRoute><ProblemAdmin /></ProtectedRoute>} />
          <Route path="/problems/:id" element={<ProtectedRoute><ProblemView /></ProtectedRoute>} />
          <Route path="/create-room" element={<ProtectedRoute><CreateRoom /></ProtectedRoute>} />
          <Route path="/room/:roomId" element={<ProtectedRoute><Room /></ProtectedRoute>} />
          <Route path="/join-room" element={<ProtectedRoute><JoinRoom /></ProtectedRoute>} />
          <Route path="/room-ended" element={<ProtectedRoute><RoomEnded /></ProtectedRoute>} />
          <Route path="/practice" element={<ProtectedRoute><Practice /></ProtectedRoute>} />
          <Route path="/practice/:problemId" element={<ProtectedRoute><ProblemSolver /></ProtectedRoute>} />
          
          {/* Protected Admin Routes */}
          <Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin-problems" element={<AdminRoute><AdminProblems /></AdminRoute>} />
          <Route path="/admin-create-problem" element={<AdminRoute><AdminProblemCreate /></AdminRoute>} />
          <Route path="/admin-problems/:id" element={<AdminRoute><AdminProblemView /></AdminRoute>} />
          <Route path="/admin-problems/:id/edit" element={<AdminRoute><AdminProblemEdit /></AdminRoute>} />
          
          {/* 404 - Not Found */}
          <Route path="*" element={<div className="min-h-screen flex items-center justify-center">404 - Not Found</div>} />
        </Routes>
    </>
  )
};

export default App;