import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, TrendingUp, Trophy, Award, Video, CheckCircle, XCircle, Clock, Plus, Activity, BarChart3, PieChart } from 'lucide-react';
import AdminStatsCard from './AdminStatsCard';

const AdminOverviewSection = ({ stats, submissionStats }) => {
  const navigate = useNavigate();

  if (!stats || !submissionStats) return null;

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Platform Overview</h2>
          <p className="text-gray-400 text-sm mt-1">Key metrics and statistics</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => navigate('/admin/problems')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Problem
          </button>
        </div>
      </div>
      
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <AdminStatsCard
          icon={Users}
          title="Total Users"
          value={stats.totalUsers || 0}
          subtitle={<><TrendingUp className="w-3 h-3" /> Active platform</>}
          gradientFrom="from-blue-900/40"
          gradientTo="to-blue-800/20"
          borderColor="border-blue-700/50 hover:shadow-blue-500/20"
          iconColor="text-blue-400"
        />
        
        <AdminStatsCard
          icon={BookOpen}
          title="Practice Problems"
          value={stats.totalProblems || 0}
          subtitle={<><Activity className="w-3 h-3" /> Available</>}
          gradientFrom="from-purple-900/40"
          gradientTo="to-purple-800/20"
          borderColor="border-purple-700/50 hover:shadow-purple-500/20"
          iconColor="text-purple-400"
        />
        
        <AdminStatsCard
          icon={TrendingUp}
          title="Total Submissions"
          value={submissionStats.overview.totalSubmissions || 0}
          subtitle={<><BarChart3 className="w-3 h-3" /> All attempts</>}
          gradientFrom="from-cyan-900/40"
          gradientTo="to-cyan-800/20"
          borderColor="border-cyan-700/50 hover:shadow-cyan-500/20"
          iconColor="text-cyan-400"
        />
        
        <AdminStatsCard
          icon={Award}
          title="Accepted"
          value={submissionStats.overview.acceptedCount || 0}
          subtitle={<><CheckCircle className="w-3 h-3" /> Successful</>}
          gradientFrom="from-green-900/40"
          gradientTo="to-green-800/20"
          borderColor="border-green-700/50 hover:shadow-green-500/20"
          iconColor="text-green-400"
        />
        
        <AdminStatsCard
          icon={Trophy}
          title="Success Rate"
          value={`${submissionStats.overview.overallAcceptanceRate || 0}%`}
          subtitle={<><PieChart className="w-3 h-3" /> Platform avg</>}
          gradientFrom="from-yellow-900/40"
          gradientTo="to-yellow-800/20"
          borderColor="border-yellow-700/50 hover:shadow-yellow-500/20"
          iconColor="text-yellow-400"
        />
        
        <AdminStatsCard
          icon={Video}
          title="Total Rooms"
          value={stats.totalRooms || 0}
          subtitle={<><Video className="w-3 h-3" /> Sessions</>}
          gradientFrom="from-orange-900/40"
          gradientTo="to-orange-800/20"
          borderColor="border-orange-700/50 hover:shadow-orange-500/20"
          iconColor="text-orange-400"
        />
      </div>

      {/* Submission Status Breakdown */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-purple-400" />
          Submissions Breakdown
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-900/20 border border-green-700/30 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-green-400 font-medium">Accepted</span>
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-2xl font-bold text-white">{submissionStats.overview.acceptedCount || 0}</p>
            <div className="mt-2 bg-gray-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-green-500 h-full transition-all duration-500"
                style={{ width: `${submissionStats.overview.overallAcceptanceRate || 0}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-red-400 font-medium">Wrong Answer</span>
              <XCircle className="w-5 h-5 text-red-400" />
            </div>
            <p className="text-2xl font-bold text-white">{submissionStats.overview.wrongAnswerCount || 0}</p>
            <div className="mt-2 bg-gray-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-red-500 h-full transition-all duration-500"
                style={{ width: `${submissionStats.overview.totalSubmissions > 0 ? Math.round((submissionStats.overview.wrongAnswerCount / submissionStats.overview.totalSubmissions) * 100) : 0}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-4">
            <div className="flex items-center justify-between mb- 2">
              <span className="text-yellow-400 font-medium">Runtime Errors</span>
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <p className="text-2xl font-bold text-white">{submissionStats.overview.runtimeErrorCount || 0}</p>
            <div className="mt-2 bg-gray-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-yellow-500 h-full transition-all duration-500"
                style={{ width: `${submissionStats.overview.totalSubmissions > 0 ? Math.round((submissionStats.overview.runtimeErrorCount / submissionStats.overview.totalSubmissions) * 100) : 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminOverviewSection;
