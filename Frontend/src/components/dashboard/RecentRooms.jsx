import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Video } from 'lucide-react';

const RecentRooms = ({ rooms, getTimeAgo }) => {
  const navigate = useNavigate();

  if (!rooms || rooms.length === 0) return null;

  return (
    <div className="bg-gray-800/50 rounded-2xl p-6 space-y-4 shadow border border-gray-700">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <Video className="w-5 h-5 text-blue-400" />
            Recent Rooms
          </h3>
          <p className="text-sm text-gray-400 mt-1">Latest collaborative sessions</p>
        </div>
      </div>
      <div className="space-y-2">
        {rooms.map((room, idx) => (
          <div
            key={room.id || idx}
            className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50 hover:border-gray-600 transition cursor-pointer"
            onClick={() => room.status === 'active' && navigate(`/room/${room.roomId}`)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm truncate">{room.name}</h4>
                  {room.isHost && (
                    <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 text-xs rounded">Host</span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                  <span>{room.problemCount} {room.problemCount === 1 ? 'problem' : 'problems'}</span>
                  <span>•</span>
                  <span>{room.participantCount} {room.participantCount === 1 ? 'participant' : 'participants'}</span>
                  <span>•</span>
                  <span>{getTimeAgo(room.timestamp)}</span>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${
                room.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'
              }`}>
                {room.status === 'active' ? 'Active' : 'Ended'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentRooms;
