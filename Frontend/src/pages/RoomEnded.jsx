import { Link } from 'react-router-dom';
import { XCircle, ArrowRight } from 'lucide-react';
import MainHeader from '../components/layout/MainHeader';

const RoomEnded = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <MainHeader />

      <div className="pt-20 flex flex-col items-center justify-center text-center px-4 max-w-md mx-auto">
        <XCircle size={80} className="text-red-400 mb-6" />

        <h1 className="text-3xl font-bold text-white mb-4">
          Room Not Found or Ended
        </h1>

        <p className="text-slate-400 text-lg mb-10">
          This room either doesn't exist or has been ended by the host.
        </p>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-all shadow-lg shadow-blue-500/20"
        >
          Back to Dashboard
          <ArrowRight size={20} />
        </Link>
      </div>
    </div>
  );
};

export default RoomEnded;