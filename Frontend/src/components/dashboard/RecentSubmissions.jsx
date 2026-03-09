import React from 'react';
import { CheckCircle2, XCircle, Clock, AlertCircle, Code } from 'lucide-react';

const RecentSubmissions = ({ submissions, getTimeAgo }) => {
  if (!submissions || submissions.length === 0) return null;

  const statusConfig = {
    AC: { icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10', label: 'Accepted' },
    WA: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10', label: 'Wrong Answer' },
    RE: { icon: AlertCircle, color: 'text-orange-400', bg: 'bg-orange-500/10', label: 'Runtime Error' },
    TLE: { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10', label: 'Time Limit' },
    CE: { icon: AlertCircle, color: 'text-gray-400', bg: 'bg-gray-500/10', label: 'Compile Error' },
  };

  return (
    <div className="bg-gray-800/50 rounded-2xl p-6 space-y-4 shadow border border-gray-700">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <Code className="w-5 h-5 text-purple-400" />
            Recent Submissions
          </h3>
          <p className="text-sm text-gray-400 mt-1">Latest practice attempts</p>
        </div>
      </div>
      <div className="space-y-2">
        {submissions.map((submission, idx) => {
          const config = statusConfig[submission.status] || statusConfig.WA;
          const StatusIcon = config.icon;
          
          return (
            <div
              key={submission.id || idx}
              className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50 hover:border-gray-600 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{submission.problemTitle}</h4>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                    <span className={`px-2 py-0.5 rounded-full ${
                      submission.difficulty === 'Hard' ? 'bg-red-600/20 text-red-300' : 
                      submission.difficulty === 'Medium' ? 'bg-yellow-600/20 text-yellow-300' : 
                      'bg-green-600/20 text-green-300'
                    }`}>
                      {submission.difficulty}
                    </span>
                    <span>•</span>
                    <span className="capitalize">{submission.language}</span>
                    <span>•</span>
                    <span>{getTimeAgo(submission.timestamp)}</span>
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${config.bg} whitespace-nowrap`}>
                  <StatusIcon className={`w-3.5 h-3.5 ${config.color}`} />
                  <span className={`text-xs font-medium ${config.color}`}>
                    {submission.status === 'AC' ? `${submission.passedTestCases}/${submission.totalTestCases}` : config.label}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentSubmissions;
