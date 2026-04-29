import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function TodoList() {
  const { darkMode } = useStore();
  
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('timetable_tasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    localStorage.setItem('timetable_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now().toString(), text: newTask.trim(), done: false }]);
    setNewTask('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
      <h2 className="text-xl font-bold mb-6">Today's Tasks</h2>
      
      <form onSubmit={handleAddTask} className="flex space-x-3 mb-6">
        <input 
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a new task..."
          className={`flex-1 px-4 py-3 rounded-xl border outline-none transition-all duration-200 ${
            darkMode 
              ? 'bg-gray-700/50 border-gray-600 focus:bg-gray-700 focus:border-blue-500' 
              : 'bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-500'
          }`}
        />
        <button 
          type="submit"
          className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors flex items-center justify-center font-medium shadow-sm"
        >
          <Plus size={20} className="md:mr-2" />
          <span className="hidden md:inline">Add Task</span>
        </button>
      </form>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className={`text-center py-6 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            No tasks for today. You're all caught up! ✨
          </div>
        ) : (
          tasks.map(task => (
            <div 
              key={task.id} 
              className={`flex items-center justify-between p-4 rounded-xl border group transition-all duration-200 ${
                darkMode ? 'bg-gray-700/30 border-gray-700' : 'bg-gray-50 border-gray-100'
              } ${task.done ? 'opacity-60' : ''}`}
            >
              <div 
                className="flex items-center space-x-4 flex-1 cursor-pointer"
                onClick={() => toggleTask(task.id)}
              >
                <button className={`flex-shrink-0 transition-colors ${task.done ? 'text-green-500' : (darkMode ? 'text-gray-500' : 'text-gray-400')}`}>
                  {task.done ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>
                <span className={`flex-1 font-medium ${task.done ? 'line-through text-gray-500' : ''}`}>
                  {task.text}
                </span>
              </div>
              <button 
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-500 hover:bg-red-400/10 rounded-lg transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
