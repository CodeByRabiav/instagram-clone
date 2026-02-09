import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';


import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import CreatePost from './pages/CreatePost';
import Messages from './pages/Messages';

import Explore from './pages/Explore'; 
import Navbar from './components/Navbar';
import './App.css';


const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function AppContent() {
  const { token } = useContext(AuthContext);

  return (
    <Router>
      <div className="App">
        {token && <Navbar />}

        <Routes>
  
          
         
          <Route path="/login" element={!token ? <Login /> : <Navigate to="/profile" />} />
          <Route path="/register" element={!token ? <Register /> : <Navigate to="/profile" />} />

         
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/profile/:userId" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
          
          
          <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />

          
          <Route path="*" element={<Navigate to={token ? "/profile" : "/login"} />} />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;