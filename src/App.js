/**
 * Main App Component with React Router
 */

import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import OTPPassword from './pages/OTPPassword'
import SignUp from './pages/SignUp'
import './styles/App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/otp-password" element={<OTPPassword />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/" element={<Navigate to="/forgot-password" />} />
          <Route path="*" element={<Navigate to="/forgot-password" />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
