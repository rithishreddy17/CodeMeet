import { FileText, CheckCircle2, Layers, Target, Plus } from 'lucide-react';

const StatsHeader = ({ totalProblems, easyCount, mediumCount, hardCount, openCreateForm }) => {
  return (
    <div className="relative bg-linear-to-br from-purple-900/30 via-blue-900/20 to-pink-900/20 border-b border-slate-800/50 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-size-[32px_32px]" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl">
              <FileText className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Problem Library</h1>
              <p className="text-slate-400 text-base">Create, search, and maintain your interview problem set.</p>
            </div>
          </div>

          <button
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all"
          >
            <Plus size={22} />
            Create Problem
          </button>
        </div>

        {/* Stats Cards */}
        <div className="flex flex-wrap gap-3">
          <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
            <FileText className="w-5 h-5 text-purple-400" />
            <span className="text-sm text-slate-400">Total:</span>
            <span className="text-lg font-bold text-white">{totalProblems}</span>
          </div>

          <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            <span className="text-sm text-slate-400">Easy:</span>
            <span className="text-lg font-bold text-white">{easyCount}</span>
          </div>

          <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
            <Layers className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-slate-400">Medium:</span>
            <span className="text-lg font-bold text-white">{mediumCount}</span>
          </div>

          <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-xl px-5 py-3 flex items-center gap-3">
            <Target className="w-5 h-5 text-red-400" />
            <span className="text-sm text-slate-400">Hard:</span>
            <span className="text-lg font-bold text-white">{hardCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsHeader;
