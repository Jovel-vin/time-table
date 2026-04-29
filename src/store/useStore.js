import { create } from 'zustand';

const demoTimetable = [
  { id: '1', name: 'Maths', day: 'Monday', startTime: '09:00', endTime: '10:00', room: '211', teacher: '', color: '#3b82f6' },
  { id: '2', name: 'Physics', day: 'Monday', startTime: '10:15', endTime: '11:15', room: '105', teacher: '', color: '#8b5cf6' },
  { id: '3', name: 'English', day: 'Monday', startTime: '11:30', endTime: '12:30', room: '302', teacher: '', color: '#f59e0b' },
  
  { id: '4', name: 'Chemistry', day: 'Tuesday', startTime: '09:00', endTime: '10:00', room: '', teacher: '', color: '#ef4444' },
  { id: '5', name: 'Maths', day: 'Tuesday', startTime: '10:15', endTime: '11:15', room: '', teacher: '', color: '#3b82f6' },
  { id: '6', name: 'Lab', day: 'Tuesday', startTime: '13:00', endTime: '15:00', room: '', teacher: '', color: '#f97316' },

  { id: '7', name: 'Computer Science', day: 'Wednesday', startTime: '09:00', endTime: '10:30', room: '', teacher: '', color: '#10b981' },
  { id: '8', name: 'English', day: 'Wednesday', startTime: '10:45', endTime: '11:45', room: '', teacher: '', color: '#f59e0b' },

  { id: '9', name: 'Physics', day: 'Thursday', startTime: '09:00', endTime: '10:00', room: '', teacher: '', color: '#8b5cf6' },
  { id: '10', name: 'Chemistry', day: 'Thursday', startTime: '10:15', endTime: '11:15', room: '', teacher: '', color: '#ef4444' },

  { id: '11', name: 'Maths', day: 'Friday', startTime: '09:00', endTime: '10:00', room: '', teacher: '', color: '#3b82f6' },
  { id: '12', name: 'Computer Science', day: 'Friday', startTime: '10:15', endTime: '11:15', room: '', teacher: '', color: '#10b981' },

  { id: '13', name: 'Lab', day: 'Saturday', startTime: '09:00', endTime: '11:00', room: '', teacher: '', color: '#f97316' },
  { id: '14', name: 'Revision / Study', day: 'Saturday', startTime: '11:30', endTime: '12:30', room: '', teacher: '', color: '#ec4899' },
];

// Store for app state (fallback when Firebase is not configured)
export const useStore = create((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  
  timetable: demoTimetable,
  setTimetable: (timetable) => set({ timetable }),
  addSubject: (subject) => set((state) => ({ timetable: [...state.timetable, subject] })),
  removeSubject: (id) => set((state) => ({ timetable: state.timetable.filter(s => s.id !== id) })),
  updateSubject: (id, updatedSubject) => set((state) => ({
    timetable: state.timetable.map(s => s.id === id ? { ...s, ...updatedSubject } : s)
  })),

  attendance: {}, // { subjectId: { attended: 0, total: 0 } }
  setAttendance: (attendance) => set({ attendance }),
  updateAttendance: (subjectId, type) => set((state) => {
    const prev = state.attendance[subjectId] || { attended: 0, total: 0 };
    return {
      attendance: {
        ...state.attendance,
        [subjectId]: {
          attended: type === 'attended' ? prev.attended + 1 : prev.attended,
          total: prev.total + 1
        }
      }
    };
  }),
  
  darkMode: true,
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}));
