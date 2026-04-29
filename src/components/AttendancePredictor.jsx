import React from 'react';
import { useStore } from '../store/useStore';

export default function AttendancePredictor({ subject }) {
  const { attendance, darkMode } = useStore();
  const data = attendance[subject] || { attended: 0, total: 0 };
  
  if (data.total === 0) {
    return <p className={`text-sm mt-2 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No classes tracked yet.</p>;
  }

  // logic: classesNeeded = ceil((0.75 * total - attended) / 0.25)
  const classesNeeded = Math.ceil((0.75 * data.total - data.attended) / 0.25);
  const percentage = Math.round((data.attended / data.total) * 100);

  if (classesNeeded > 0) {
    return (
      <p className="text-sm mt-2 font-medium text-red-500">
        ⚠️ You need to attend the next {classesNeeded} class{classesNeeded > 1 ? 'es' : ''} to stay above 75%.
      </p>
    );
  } else if (percentage < 75) {
      return (
      <p className="text-sm mt-2 font-medium text-red-500">
        ⚠️ You are below 75%, please attend your next classes.
      </p>
      );
  }

  return (
    <p className="text-sm mt-2 font-medium text-green-500">
      ✅ Safe attendance. Keep it up!
    </p>
  );
}
