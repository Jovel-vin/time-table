import React from 'react';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';
import { BrainCircuit } from 'lucide-react';

const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

export default function SmartPlanner() {
  const { timetable, attendance, darkMode } = useStore();
  const today = format(new Date(), 'EEEE');
  
  const todayClasses = timetable
    .filter(c => c.day === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Find lowest attendance subject
  let weakSubject = 'any subject';
  let minPercentage = 101;
  const subjects = [...new Set(timetable.map(c => c.name))];
  
  subjects.forEach(sub => {
    const data = attendance[sub] || { attended: 0, total: 0 };
    if (data.total > 0) {
      const percentage = (data.attended / data.total) * 100;
      if (percentage < minPercentage) {
        minPercentage = percentage;
        weakSubject = sub;
      }
    }
  });

  if (subjects.length > 0 && minPercentage === 101) {
    // If no data, pick a random subject or the first one
    weakSubject = subjects[0];
  }

  const gaps = [];
  for (let i = 0; i < todayClasses.length - 1; i++) {
    const currentClass = todayClasses[i];
    const nextClass = todayClasses[i + 1];
    
    const endMins = timeToMinutes(currentClass.endTime);
    const nextStartMins = timeToMinutes(nextClass.startTime);
    
    // Minimum 30 mins free time to suggest studying
    if (nextStartMins - endMins >= 30) {
      gaps.push({
        start: currentClass.endTime,
        end: nextClass.startTime,
      });
    }
  }

  return (
    <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
      <div className="flex items-center space-x-3 mb-6">
        <BrainCircuit className="text-purple-500" size={24} />
        <h2 className="text-xl font-bold">Smart Study Plan</h2>
      </div>

      {todayClasses.length < 2 ? (
        <div className={`text-center py-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Not enough scheduled classes today to find gaps. Use your free time well!
        </div>
      ) : gaps.length === 0 ? (
        <div className={`text-center py-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Your schedule is fully packed today! No big study gaps found.
        </div>
      ) : (
        <div className="space-y-4">
          {gaps.map((gap, idx) => (
            <div key={idx} className={`flex items-center justify-between p-4 rounded-xl border ${darkMode ? 'bg-gray-700/30 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
              <div className="flex items-center space-x-4">
                <div className="w-2 h-10 rounded-full bg-purple-500"></div>
                <div>
                  <h3 className="font-bold text-lg">Study {weakSubject}</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    AI Suggestion (Lowest Attendance)
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-purple-500">{gap.start}</p>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>to {gap.end}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
