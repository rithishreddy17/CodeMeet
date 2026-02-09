import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-slate-950">
      <Header />

      <main className="pt-20 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold text-cyan-400 mb-10">
            Welcome to Dashboard
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-8 hover:border-cyan-600 transition-all">
              <h2 className="text-2xl font-semibold mb-4">Create Room</h2>
              <p className="text-slate-400 mb-6">Start a new coding interview session</p>
              <Link to="/create-room">
                <button className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-medium">
                    New Interview Room
                </button>
               </Link>
            </div>

            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-8 hover:border-cyan-600 transition-all">
              <h2 className="text-2xl font-semibold mb-4">My Problems</h2>
              <p className="text-slate-400 mb-6">Manage your coding questions</p>
                <Link to="/problem-admin">
                    <button className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-medium">
                        Go to Problem Admin
                    </button>
                </Link>
            </div>

            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-8 hover:border-cyan-600 transition-all">
              <h2 className="text-2xl font-semibold mb-4">Join Room</h2>
              <p className="text-slate-400 mb-6">Enter an existing interview room</p>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Enter room code"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg"
                />
                <button className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-medium">
                  Join Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;