import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useHealth } from '../context/HealthContext'
import { healthAPI } from '../services/api'
import { 
  Calendar, 
  Filter, 
  Search, 
  Trash2, 
  Eye, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Download
} from 'lucide-react'

const History = () => {
  const { predictions, fetchPredictions } = useHealth()
  const [searchTerm, setSearchTerm] = useState('')
  const [riskFilter, setRiskFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [selectedPrediction, setSelectedPrediction] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return 'text-health-red bg-red-50 border-red-200'
      case 'medium': return 'text-health-yellow bg-yellow-50 border-yellow-200'
      case 'low': return 'text-health-green bg-green-50 border-green-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getRiskIcon = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return <AlertTriangle className="h-4 w-4" />
      case 'medium': return <Clock className="h-4 w-4" />
      case 'low': return <CheckCircle className="h-4 w-4" />
      default: return null
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredPredictions = predictions.filter(prediction => {
    const matchesSearch = prediction.disease.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prediction.riskLevel.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRisk = riskFilter === 'all' || prediction.riskLevel === riskFilter
    
    const matchesDate = dateFilter === 'all' || 
                       (dateFilter === 'today' && isToday(new Date(prediction.timestamp))) ||
                       (dateFilter === 'week' && isThisWeek(new Date(prediction.timestamp))) ||
                       (dateFilter === 'month' && isThisMonth(new Date(prediction.timestamp)))
    
    return matchesSearch && matchesRisk && matchesDate
  })

  const isToday = (date) => {
    const today = new Date()
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear()
  }

  const isThisWeek = (date) => {
    const today = new Date()
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
    return date >= startOfWeek
  }

  const isThisMonth = (date) => {
    const today = new Date()
    return date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear()
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (window.confirm('Are you sure you want to delete this prediction?')) {
      try {
        await healthAPI.deletePrediction(id)
        fetchPredictions()
      } catch (error) {
        console.error('Error deleting prediction:', error)
      }
    }
  }

  const handleViewDetails = (prediction) => {
    setSelectedPrediction(prediction)
    setIsDetailOpen(true)
  }

  const exportToCSV = () => {
    const headers = ['Date', 'Disease', 'Risk Level', 'Confidence', 'Age', 'Gender', 'Symptoms']
    const csvData = filteredPredictions.map(pred => [
      formatDate(pred.timestamp),
      pred.disease,
      pred.riskLevel,
      `${(pred.confidence * 100).toFixed(1)}%`,
      pred.age,
      pred.gender,
      pred.symptoms?.join(', ') || 'None'
    ])

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `health-predictions-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Prediction History</h1>
          <p className="text-gray-600">
            Review your past health assessments and predictions
          </p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={exportToCSV}
          className="flex items-center space-x-2 bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors mt-4 lg:mt-0"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </motion.button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search predictions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Risk Filter */}
          <div>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Risk Levels</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-center md:justify-end">
            <span className="text-sm text-gray-600">
              {filteredPredictions.length} prediction{filteredPredictions.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Predictions Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        <AnimatePresence>
          {filteredPredictions.map((prediction, index) => (
            <motion.div
              key={prediction._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 cursor-pointer"
              onClick={() => handleViewDetails(prediction)}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg mb-1">
                      {prediction.disease}
                    </h3>
                    <p className="text-sm text-gray-500 flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {formatDate(prediction.timestamp)}
                    </p>
                  </div>
                  <div className={`flex items-center space-x-1 px-3 py-1 rounded-full border ${getRiskColor(prediction.riskLevel)}`}>
                    {getRiskIcon(prediction.riskLevel)}
                    <span className="text-sm font-medium capitalize">
                      {prediction.riskLevel}
                    </span>
                  </div>
                </div>

                {/* Confidence Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Confidence</span>
                    <span>{(prediction.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        prediction.riskLevel === 'low' ? 'bg-health-green' :
                        prediction.riskLevel === 'medium' ? 'bg-health-yellow' : 'bg-health-red'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${prediction.confidence * 100}%` }}
                      transition={{ duration: 1, delay: index * 0.1 }}
                    />
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Age</p>
                    <p className="font-medium text-gray-900">{prediction.age}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Gender</p>
                    <p className="font-medium text-gray-900 capitalize">{prediction.gender}</p>
                  </div>
                </div>

                {/* Symptoms Preview */}
                {prediction.symptoms && prediction.symptoms.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-500 mb-2">Symptoms:</p>
                    <div className="flex flex-wrap gap-1">
                      {prediction.symptoms.slice(0, 3).map((symptom, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                        >
                          {symptom}
                        </span>
                      ))}
                      {prediction.symptoms.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{prediction.symptoms.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleViewDetails(prediction)
                    }}
                    className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                    <span className="text-sm font-medium">View Details</span>
                  </button>
                  
                  <button
                    onClick={(e) => handleDelete(prediction._id, e)}
                    className="flex items-center space-x-2 text-red-600 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="text-sm font-medium">Delete</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty State */}
      {filteredPredictions.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100">
            <Filter className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No predictions found
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              {predictions.length === 0 
                ? "You haven't made any health predictions yet. Start by doing a health check!"
                : "No predictions match your current filters. Try adjusting your search criteria."
              }
            </p>
          </div>
        </motion.div>
      )}

      {/* Prediction Detail Modal */}
      <AnimatePresence>
        {isDetailOpen && selectedPrediction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setIsDetailOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedPrediction.disease}
                    </h2>
                    <p className="text-gray-600 flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      {formatDate(selectedPrediction.timestamp)}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsDetailOpen(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <span className="text-2xl">×</span>
                  </button>
                </div>

                {/* Risk Level */}
                <div className={`flex items-center justify-between p-4 rounded-xl border-2 mb-6 ${
                  selectedPrediction.riskLevel === 'high' ? 'bg-red-50 border-red-200' :
                  selectedPrediction.riskLevel === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-green-50 border-green-200'
                }`}>
                  <div className="flex items-center space-x-3">
                    {getRiskIcon(selectedPrediction.riskLevel)}
                    <div>
                      <h3 className="font-semibold text-gray-900 capitalize">
                        {selectedPrediction.riskLevel} Risk
                      </h3>
                      <p className="text-sm text-gray-600">
                        Confidence: {(selectedPrediction.confidence * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Prediction Accuracy</p>
                    <p className="font-semibold text-gray-900">94.2%</p>
                  </div>
                </div>

                {/* Health Data */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Personal Information</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Age</span>
                        <span className="font-medium text-gray-900">{selectedPrediction.age}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Gender</span>
                        <span className="font-medium text-gray-900 capitalize">{selectedPrediction.gender}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Vital Signs</h3>
                    <div className="space-y-3">
                      {selectedPrediction.bloodPressure && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Blood Pressure</span>
                          <span className="font-medium text-gray-900">{selectedPrediction.bloodPressure} mmHg</span>
                        </div>
                      )}
                      {selectedPrediction.heartRate && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Heart Rate</span>
                          <span className="font-medium text-gray-900">{selectedPrediction.heartRate} bpm</span>
                        </div>
                      )}
                      {selectedPrediction.glucose && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Glucose Level</span>
                          <span className="font-medium text-gray-900">{selectedPrediction.glucose} mg/dL</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Symptoms */}
                {selectedPrediction.symptoms && selectedPrediction.symptoms.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Reported Symptoms</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedPrediction.symptoms.map((symptom, index) => (
                        <span
                          key={index}
                          className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium"
                        >
                          {symptom}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-2">Recommendations</h3>
                  <p className="text-blue-800 text-sm">
                    {selectedPrediction.riskLevel === 'high' 
                      ? 'Please consult a healthcare professional as soon as possible for further evaluation and treatment.'
                      : selectedPrediction.riskLevel === 'medium'
                      ? 'Consider scheduling a check-up with your healthcare provider and maintain healthy lifestyle habits.'
                      : 'Continue with regular health check-ups and maintain your current healthy lifestyle.'
                    }
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default History