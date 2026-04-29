import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import { auth } from './firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';

import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Timetable from './pages/Timetable';
import Attendance from './pages/Attendance';

function App() {
  const { user, setUser } = useStore();

  useEffect(() => {
    // Check Firebase Auth if configured
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
          setUser({ email: currentUser.email, uid: currentUser.uid });
        } else {
          // If local user exists, keep it (offline mode), otherwise null
          if (!user) setUser(null); 
        }
      });
      return () => unsubscribe();
    }
  }, [auth, setUser, user]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        
        {/* Protected Routes */}
        <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="attendance" element={<Attendance />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
