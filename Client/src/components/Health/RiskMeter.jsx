import React from 'react'
import { motion } from 'framer-motion'

const RiskMeter = ({ riskLevel, confidence, disease }) => {
  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return 'text-health-green'
      case 'medium': return 'text-health-yellow'
      case 'high': return 'text-health-red'
      default: return 'text-gray-500'
    }
  }

  const getRiskPercentage = (level) => {
    switch (level) {
      case 'low': return 25
      case 'medium': return 60
      case 'high': return 85
      default: return 0
    }
  }

  const percentage = getRiskPercentage(riskLevel)

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Risk Assessment</h3>
      
      <div className="relative">
        {/* Meter Background */}
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              riskLevel === 'low' ? 'bg-health-green' :
              riskLevel === 'medium' ? 'bg-health-yellow' : 'bg-health-red'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        
        {/* Risk Labels */}
        <div className="flex justify-between mt-2 text-sm text-gray-600">
          <span>Low</span>
          <span>Medium</span>
          <span>High</span>
        </div>

        {/* Current Risk Indicator */}
        <motion.div
          className={`absolute top-0 h-6 w-0.5 ${
            riskLevel === 'low' ? 'bg-health-green' :
            riskLevel === 'medium' ? 'bg-health-yellow' : 'bg-health-red'
          }`}
          style={{ left: `${percentage}%` }}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>

      {/* Risk Info */}
      <div className="mt-6 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className={`text-2xl font-bold ${getRiskColor(riskLevel)} mb-2`}
        >
          {riskLevel.toUpperCase()} RISK
        </motion.div>
        <p className="text-gray-600">Potential: {disease}</p>
        <p className="text-sm text-gray-500 mt-2">
          Confidence: {(confidence * 100).toFixed(1)}%
        </p>
      </div>

      {/* Recommendation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200"
      >
        <p className="text-sm text-blue-800">
          {riskLevel === 'low' 
            ? 'Continue maintaining healthy habits and regular checkups.'
            : riskLevel === 'medium'
            ? 'Consider consulting a healthcare professional for further evaluation.'
            : 'Please consult a healthcare professional as soon as possible.'
          }
        </p>
      </motion.div>
    </div>
  )
}

export default RiskMeter