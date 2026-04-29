import React from 'react';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';
import { Clock, BookOpen, AlertCircle, CheckCircle } from 'lucide-react';
import TodoList from '../components/TodoList';
import SmartPlanner from '../components/SmartPlanner';
import WeeklyAnalytics from '../components/WeeklyAnalytics';

export default function Dashboard() {
  const { user, timetable, attendance, darkMode } = useStore();
  
  const today = format(new Date(), 'EEEE'); // e.g., "Monday"
  const todayClasses = timetable.filter(c => c.day === today).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const totalClasses = Object.values(attendance).reduce((acc, curr) => acc + curr.total, 0);
  const totalAttended = Object.values(attendance).reduce((acc, curr) => acc + curr.attended, 0);
  const overallPercentage = totalClasses === 0 ? 100 : Math.round((totalAttended / totalClasses) * 100);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome back! 👋</h1>
          <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
            Here is your summary for {format(new Date(), 'EEEE, MMMM do')}.
          </p>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
              <Clock size={24} />
            </div>
            <div>
              <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Classes Today</p>
              <p className="text-2xl font-bold">{todayClasses.length}</p>
            </div>
          </div>
        </div>

        <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
              <BookOpen size={24} />
            </div>
            <div>
              <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Subjects</p>
              <p className="text-2xl font-bold">{new Set(timetable.map(c => c.name)).size}</p>
            </div>
          </div>
        </div>

        <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${overallPercentage >= 75 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
              {overallPercentage >= 75 ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
            </div>
            <div>
              <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overall Attendance</p>
              <p className="text-2xl font-bold">{overallPercentage}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WeeklyAnalytics />
        <SmartPlanner />
      </div>

      {/* Today's Schedule */}
      <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
        <h2 className="text-xl font-bold mb-6">Today's Classes</h2>
        
        {todayClasses.length === 0 ? (
          <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            No classes scheduled for today. Enjoy your day off! 🌟
          </div>
        ) : (
          <div className="space-y-4">
            {todayClasses.map((cls, idx) => (
              <div key={idx} className={`flex items-center justify-between p-4 rounded-xl border ${darkMode ? 'bg-gray-700/30 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                <div className="flex items-center space-x-4">
                  <div className={`w-2 h-12 rounded-full`} style={{ backgroundColor: cls.color || '#3b82f6' }}></div>
                  <div>
                    <h3 className="font-bold text-lg">{cls.name}</h3>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {cls.room && <span className="mr-3">📍 {cls.room}</span>}
                      {cls.teacher && <span>👤 {cls.teacher}</span>}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-500">{cls.startTime}</p>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>to {cls.endTime}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <TodoList />
    </div>
  );
}
