import React from 'react';
import { useStore } from '../store/useStore';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';

export default function WeeklyAnalytics() {
  const { timetable, attendance, darkMode } = useStore();

  const totalClasses = Object.values(attendance).reduce((acc, curr) => acc + curr.total, 0);
  const totalAttended = Object.values(attendance).reduce((acc, curr) => acc + curr.attended, 0);
  const overallPercentage = totalClasses === 0 ? 100 : Math.round((totalAttended / totalClasses) * 100);

  let bestSubject = 'N/A';
  let weakSubject = 'N/A';
  let maxPercentage = -1;
  let minPercentage = 101;

  Object.entries(attendance).forEach(([sub, data]) => {
    if (data.total > 0) {
      const percentage = Math.round((data.attended / data.total) * 100);
      if (percentage > maxPercentage) {
        maxPercentage = percentage;
        bestSubject = sub;
      }
      if (percentage < minPercentage) {
        minPercentage = percentage;
        weakSubject = sub;
      }
    }
  });

  return (
    <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
      <div className="flex items-center space-x-3 mb-6">
        <BarChart3 className="text-blue-500" size={24} />
        <h2 className="text-xl font-bold">Weekly Analytics</h2>
      </div>

      <div className="space-y-6">
        {/* Progress bar for overall attendance */}
        <div>
          <div className="flex justify-between items-end mb-2">
            <span className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overall Attendance</span>
            <span className="font-bold">{overallPercentage}%</span>
          </div>
          <div className={`h-2 w-full rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <div 
              className={`h-full ${overallPercentage >= 75 ? 'bg-green-500' : 'bg-red-500'}`} 
              style={{ width: `${overallPercentage}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700/30 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
            <div className="flex items-center space-x-2 text-green-500 mb-1">
              <TrendingUp size={16} />
              <span className="text-sm font-bold">Best Subject</span>
            </div>
            <p className="font-medium text-lg">{bestSubject}</p>
            {maxPercentage !== -1 && <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{maxPercentage}% attendance</p>}
          </div>

          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700/30 border-gray-700 border-red-500/30' : 'bg-red-50 border-red-100'}`}>
            <div className="flex items-center space-x-2 text-red-500 mb-1">
              <TrendingDown size={16} />
              <span className="text-sm font-bold">Most Missed</span>
            </div>
            <p className="font-medium text-lg text-red-500">{weakSubject}</p>
            {minPercentage !== 101 && <p className="text-xs text-red-400">{minPercentage}% attendance</p>}
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
          <div>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Tracked Classes</p>
            <p className="font-bold text-lg">{totalClasses}</p>
          </div>
          <div className="text-right">
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Classes Attended</p>
            <p className="font-bold text-lg text-green-500">{totalAttended}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
