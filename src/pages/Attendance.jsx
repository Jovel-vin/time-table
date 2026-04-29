import React from 'react';
import { useStore } from '../store/useStore';
import { CheckCircle, XCircle } from 'lucide-react';
import AttendancePredictor from '../components/AttendancePredictor';

export default function Attendance() {
  const { timetable, attendance, updateAttendance, darkMode } = useStore();

  // Get unique subjects
  const subjects = [...new Set(timetable.map(c => c.name))];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Attendance Tracker</h1>
      <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
        Track your attendance to ensure you meet university requirements.
      </p>

      <div className="grid gap-4 mt-8">
        {subjects.length === 0 ? (
          <div className={`p-8 text-center rounded-2xl ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
            You haven't added any subjects to your timetable yet.
          </div>
        ) : (
          subjects.map(subject => {
            const data = attendance[subject] || { attended: 0, total: 0 };
            const percentage = data.total === 0 ? 100 : Math.round((data.attended / data.total) * 100);
            
            let statusColor = 'text-green-500';
            let barColor = 'bg-green-500';
            if (percentage < 75) {
              statusColor = 'text-red-500';
              barColor = 'bg-red-500';
            } else if (percentage < 85) {
              statusColor = 'text-yellow-500';
              barColor = 'bg-yellow-500';
            }

            return (
              <div key={subject} className={`p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
                
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-end mb-2">
                    <h3 className="text-xl font-bold">{subject}</h3>
                    <span className={`text-2xl font-bold ${statusColor}`}>{percentage}%</span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className={`h-3 w-full rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <div 
                      className={`h-full ${barColor} transition-all duration-500`} 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  
                  <div className={`flex justify-between mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    <span>Attended: {data.attended}/{data.total} classes</span>
                  </div>
                  <AttendancePredictor subject={subject} />
                </div>

                <div className="flex space-x-3 w-full md:w-auto">
                  <button 
                    onClick={() => updateAttendance(subject, 'attended')}
                    className="flex-1 md:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-green-500/10 text-green-500 hover:bg-green-500/20 rounded-xl font-medium transition-colors"
                  >
                    <CheckCircle size={20} />
                    <span>Attended</span>
                  </button>
                  <button 
                    onClick={() => updateAttendance(subject, 'missed')}
                    className="flex-1 md:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl font-medium transition-colors"
                  >
                    <XCircle size={20} />
                    <span>Missed</span>
                  </button>
                </div>
                
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
