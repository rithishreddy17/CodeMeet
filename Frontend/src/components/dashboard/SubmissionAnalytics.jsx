import React from 'react';
import { BarChart3, PieChart, TrendingUp, Code, CheckCircle2, XCircle, AlertCircle, Clock } from 'lucide-react';

const SubmissionAnalytics = ({ analytics }) => {
  if (!analytics || analytics.totalSubmissions === 0) return null;

  return (
    <section className="bg-gray-800/50 rounded-2xl p-6 space-y-5 shadow border border-gray-700">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-cyan-400" />
        <h3 className="text-xl font-semibold">Submission Analytics</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Success Rate */}
        <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700/50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm text-gray-400 font-medium">Success Rate</h4>
            <PieChart className="w-4 h-4 text-green-400" />
          </div>
          <div className="flex items-end gap-2">
            <p className="text-3xl font-bold text-green-400">{analytics.successRate}%</p>
            <p className="text-sm text-gray-500 mb-1">
              {analytics.analytics?.statusBreakdown?.AC || 0} / {analytics.totalSubmissions}
            </p>
          </div>
          <div className="mt-3 bg-gray-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-linear-to-r from-green-500 to-green-400 h-full transition-all duration-500"
              style={{ width: `${analytics.successRate}%` }}
            />
          </div>
        </div>

        {/* Average Accuracy */}
        <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700/50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm text-gray-400 font-medium">Average Accuracy</h4>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-end gap-2">
            <p className="text-3xl font-bold text-blue-400">{analytics.averageAccuracy}%</p>
            <p className="text-sm text-gray-500 mb-1">test cases passed</p>
          </div>
          <div className="mt-3 bg-gray-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-linear-to-r from-blue-500 to-blue-400 h-full transition-all duration-500"
              style={{ width: `${analytics.averageAccuracy}%` }}
            />
          </div>
        </div>

        {/* Language Distribution */}
        <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700/50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm text-gray-400 font-medium">Most Used Language</h4>
            <Code className="w-4 h-4 text-purple-400" />
          </div>
          {Object.keys(analytics.languageDistribution).length > 0 ? (
            <div className="space-y-2">
              {Object.entries(analytics.languageDistribution)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([lang, count], idx) => {
                  const percentage = Math.round((count / analytics.totalSubmissions) * 100);
                  return (
                    <div key={lang}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="capitalize text-gray-300">{lang}</span>
                        <span className="text-gray-500">{count} ({percentage}%)</span>
                      </div>
                      <div className="bg-gray-800 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full transition-all ${
                            idx === 0 ? 'bg-purple-500' : 
                            idx === 1 ? 'bg-purple-400' : 'bg-purple-300'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No data yet</p>
          )}
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700/50">
        <h4 className="text-sm text-gray-400 font-medium mb-4">Submission Status Breakdown</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-xs font-medium text-gray-400">Accepted</span>
            </div>
            <p className="text-2xl font-bold text-green-400">{analytics.statusBreakdown?.AC || 0}</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <XCircle className="w-4 h-4 text-red-400" />
              <span className="text-xs font-medium text-gray-400">Wrong</span>
            </div>
            <p className="text-2xl font-bold text-red-400">{analytics.statusBreakdown?.WA || 0}</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <AlertCircle className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-medium text-gray-400">Runtime</span>
            </div>
            <p className="text-2xl font-bold text-orange-400">{analytics.statusBreakdown?.RE || 0}</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Clock className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-medium text-gray-400">Timeout</span>
            </div>
            <p className="text-2xl font-bold text-yellow-400">{analytics.statusBreakdown?.TLE || 0}</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <AlertCircle className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-medium text-gray-400">Compile</span>
            </div>
            <p className="text-2xl font-bold text-gray-400">{analytics.statusBreakdown?.CE || 0}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SubmissionAnalytics;
