import React from 'react';
import { useNavigate } from 'react-router-dom';

const ActiveRoomAlert = ({ currentRoom }) => {
  const navigate = useNavigate();

  if (!currentRoom) return null;

  return (
    <div className="bg-linear-to-r from-blue-600/30 to-cyan-600/30 border border-blue-500/50 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
            Active Session in Progress
          </h3>
          <p className="text-sm text-gray-300 mt-2">You have an ongoing room session. Continue where you left off.</p>
        </div>
        <button
          onClick={() => navigate(`/room/${currentRoom.roomId || currentRoom._id || currentRoom}`)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition whitespace-nowrap ml-4"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default ActiveRoomAlert;
