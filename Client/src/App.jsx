import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { HealthProvider } from './context/HealthContext'
import Navbar from './components/Layout/Navbar'
import Dashboard from './pages/Dashboard'
import HealthForm from './pages/HealthForm'
import History from './pages/History'
import Analytics from './pages/Analytics'
import './index.css'
function App() {
  return (
    <HealthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/predict" element={<HealthForm />} />
            <Route path="/history" element={<History />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </div>
      </Router>
    </HealthProvider>
  )
}

export default App