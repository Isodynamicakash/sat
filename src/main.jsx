/**
 * main.jsx
 * 
 * Entry point for your React app
 * Connects landing page → question browser using React Router
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import Landing from './pages/Landing'
import SATQuestionBrowser from './components/SATQuestionBrowser'

import './index.css'

function App() {
  return (
    <Router>
      <Routes>
        {/* Landing page - home */}
        <Route path="/" element={<Landing />} />
        
        {/* 100 free questions page */}
        <Route path="/questions" element={<SATQuestionBrowser onBack={() => window.location.href = '/'} />} />
      </Routes>
    </Router>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)