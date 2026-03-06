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
import ProblemView from './pages/Problemview.jsx';
import CreateRoom from './pages/CreateRoom.jsx';
import Room from './pages/Room.jsx';
import JoinRoom from './pages/JoinRoom.jsx';
import RoomEnded from './pages/RoomEnded.jsx';
import DemoPage from './pages/DemoPage.jsx';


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
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/features" element={<Features />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/problem-admin" element={<ProblemAdmin />} />
          <Route path="/problems/:id" element={<ProblemView />} />
          <Route path="/create-room" element={<CreateRoom />} />
          <Route path="/room/:roomId" element={<Room />} />
          <Route path="/join-room" element={<JoinRoom />} />
          <Route path="/room-ended" element={<RoomEnded />} />
          <Route path="/demo" element={<DemoPage />} />
          {/* More routes will come later */}
          <Route path="*" element={<div className="min-h-screen flex items-center justify-center">404 - Not Found</div>} />
        </Routes>
    </>
  )
};

export default App;