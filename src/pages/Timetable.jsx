import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, X, Trash2 } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import jsPDF from 'jspdf';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

export default function Timetable() {
  const { timetable, addSubject, removeSubject, updateSubject, darkMode } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', day: 'Monday', startTime: '09:00', endTime: '10:00', room: '', teacher: '', color: COLORS[4]
  });

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      await Notification.requestPermission();
    }
  };

  const openAddModal = () => {
    setFormData({ name: '', day: 'Monday', startTime: '09:00', endTime: '10:00', room: '', teacher: '', color: COLORS[4] });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cls) => {
    setFormData(cls);
    setEditingId(cls.id);
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateSubject(editingId, formData);
    } else {
      addSubject({ ...formData, id: Date.now().toString() });
      requestNotificationPermission();
    }
    setIsModalOpen(false);
  };

  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const draggedClass = timetable.find(c => c.id === draggableId);
    if (!draggedClass) return;

    const sourceDay = source.droppableId;
    const destDay = destination.droppableId;
    
    // Get classes in destination day sorted by time
    const destClasses = timetable.filter(c => c.day === destDay).sort((a,b) => a.startTime.localeCompare(b.startTime));
    
    let updatedClass = { ...draggedClass, day: destDay };
    
    if (destClasses.length > 0 && destination.index < destClasses.length) {
      const targetClass = destClasses[destination.index];
      if (targetClass && targetClass.id !== draggedClass.id) {
        // Swap times to auto-adjust and prevent overlaps
        updatedClass.startTime = targetClass.startTime;
        updatedClass.endTime = targetClass.endTime;
        
        const updatedTargetClass = {
          ...targetClass,
          startTime: draggedClass.startTime,
          endTime: draggedClass.endTime
        };
        updateSubject(targetClass.id, updatedTargetClass);
      }
    }

    updateSubject(draggedClass.id, updatedClass);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Weekly Timetable', 20, 20);
    
    let yPos = 40;
    DAYS.forEach(day => {
      const classes = timetable.filter(c => c.day === day).sort((a,b) => a.startTime.localeCompare(b.startTime));
      if (classes.length > 0) {
        doc.setFontSize(14);
        doc.text(day, 20, yPos);
        yPos += 10;
        doc.setFontSize(10);
        classes.forEach(c => {
          doc.text(`${c.startTime} - ${c.endTime} | ${c.name} ${c.room ? `(${c.room})` : ''}`, 30, yPos);
          yPos += 8;
        });
        yPos += 5;
      }
    });
    doc.save('timetable.pdf');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Weekly Timetable</h1>
        <div className="space-x-3">
          <button onClick={exportPDF} className={`px-4 py-2 rounded-xl font-medium transition-colors ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white border border-gray-200 hover:bg-gray-50'}`}>
            Export PDF
          </button>
          <button onClick={openAddModal} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium flex items-center space-x-2 transition-colors">
            <Plus size={18} /> <span>Add Class</span>
          </button>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className={`rounded-2xl overflow-x-auto shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-white border border-gray-100'}`}>
          <div className="flex divide-x divide-gray-200/20 min-w-[1050px]">
            {DAYS.map(day => (
              <Droppable key={day} droppableId={day}>
                {(provided, snapshot) => (
                  <div 
                    ref={provided.innerRef} 
                    {...provided.droppableProps}
                    className={`flex-1 min-w-[150px] transition-colors ${snapshot.isDraggingOver ? (darkMode ? 'bg-gray-700/50' : 'bg-blue-50/50') : ''}`}
                  >
                    <div className={`p-4 text-center font-bold border-b ${darkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-100 bg-gray-50'}`}>
                      {day.substring(0,3)}
                    </div>
                    <div className="p-3 space-y-3 min-h-[500px]">
                      {timetable.filter(c => c.day === day).sort((a,b) => a.startTime.localeCompare(b.startTime)).map((cls, index) => (
                        <Draggable key={cls.id} draggableId={cls.id} index={index}>
                          {(provided, snapshot) => (
                            <div 
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => openEditModal(cls)}
                              style={{ borderLeftColor: cls.color || '#3b82f6', ...provided.draggableProps.style }} 
                              className={`p-3 rounded-xl border-l-4 group relative cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all ${
                                snapshot.isDragging 
                                  ? 'shadow-xl scale-105 z-50 ' + (darkMode ? 'bg-gray-600' : 'bg-white') 
                                  : (darkMode ? 'bg-gray-700/50' : 'bg-gray-50 shadow-sm')
                              }`}
                            >
                              <button 
                                onClick={(e) => { e.stopPropagation(); removeSubject(cls.id); }} 
                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-opacity"
                              >
                                <Trash2 size={16} />
                              </button>
                              <p className="font-bold text-sm mb-1">{cls.name}</p>
                              <p className={`text-xs mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{cls.startTime} - {cls.endTime}</p>
                              {cls.room && <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rm: {cls.room}</p>}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </div>
      </DragDropContext>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl p-6 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{editingId ? 'Edit Class' : 'Add New Class'}</h2>
              <button onClick={() => setIsModalOpen(false)} className={`p-2 rounded-full ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Subject Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full p-2.5 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} placeholder="e.g. Mathematics" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Day</label>
                  <select value={formData.day} onChange={e => setFormData({...formData, day: e.target.value})} className={`w-full p-2.5 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Color</label>
                  <div className="flex space-x-2 mt-2">
                    {COLORS.map(c => (
                      <button type="button" key={c} onClick={() => setFormData({...formData, color: c})} className={`w-6 h-6 rounded-full border-2 ${formData.color === c ? 'border-white ring-2 ring-blue-500' : 'border-transparent'}`} style={{backgroundColor: c}} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time</label>
                  <input required type="time" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} className={`w-full p-2.5 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time</label>
                  <input required type="time" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} className={`w-full p-2.5 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Room (Optional)</label>
                  <input type="text" value={formData.room} onChange={e => setFormData({...formData, room: e.target.value})} className={`w-full p-2.5 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} placeholder="e.g. 101" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Teacher (Optional)</label>
                  <input type="text" value={formData.teacher} onChange={e => setFormData({...formData, teacher: e.target.value})} className={`w-full p-2.5 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} placeholder="e.g. Prof. Smith" />
                </div>
              </div>

              <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium mt-6 transition-colors">
                {editingId ? 'Save Changes' : 'Add Class'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
