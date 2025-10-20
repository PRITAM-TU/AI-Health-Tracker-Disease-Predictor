import React, { createContext, useContext, useState, useEffect } from 'react'
import { healthAPI } from '../services/api'

const HealthContext = createContext()

export const useHealth = () => {
  const context = useContext(HealthContext)
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider')
  }
  return context
}

export const HealthProvider = ({ children }) => {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({})

  const addPrediction = (prediction) => {
    setPredictions(prev => [prediction, ...prev])
  }

  const fetchPredictions = async () => {
    try {
      const response = await healthAPI.getPredictions()
      setPredictions(response.data)
    } catch (error) {
      console.error('Error fetching predictions:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await healthAPI.getStats()
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  useEffect(() => {
    fetchPredictions()
    fetchStats()
  }, [])

  const value = {
    predictions,
    loading,
    stats,
    addPrediction,
    fetchPredictions,
    fetchStats,
    setLoading
  }

  return (
    <HealthContext.Provider value={value}>
      {children}
    </HealthContext.Provider>
  )
}