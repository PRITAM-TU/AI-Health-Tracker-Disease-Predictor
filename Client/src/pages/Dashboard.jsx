import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useHealth } from '../context/HealthContext'
import { Activity, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react'

const Dashboard = () => {
  const { stats, predictions } = useHealth()

  const recentHighRisk = predictions.filter(p => p.riskLevel === 'high').slice(0, 3)

  const StatCard = ({ icon: Icon, label, value, trend, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <p className={`text-sm ${color} mt-1`}>
              {trend}
            </p>
          )}
        </div>
        <div className="p-3 bg-blue-50 rounded-full">
          <Icon className="h-6 w-6 text-blue-600" />
        </div>
      </div>
    </motion.div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to Your Health Dashboard
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Monitor your health, predict risks, and take proactive steps towards better wellness.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={Activity}
          label="Total Predictions"
          value={stats.totalPredictions || 0}
          trend="+12% from last month"
          color="text-green-600"
        />
        <StatCard
          icon={TrendingUp}
          label="High Risk Cases"
          value={stats.highRiskCases || 0}
          trend="Monitor regularly"
          color="text-red-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Low Risk Cases"
          value={stats.lowRiskCases || 0}
          trend="Good progress"
          color="text-green-600"
        />
        <StatCard
          icon={AlertTriangle}
          label="Accuracy Rate"
          value="94.2%"
          trend="Highly reliable"
          color="text-blue-600"
        />
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
      >
        {/* Health Check Card */}
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl shadow-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Quick Health Check</h2>
          <p className="text-primary-100 mb-6">
            Get instant insights about your health status with our AI-powered assessment.
          </p>
          <Link
            to="/predict"
            className="inline-flex items-center px-6 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Start Health Check
            <Activity className="ml-2 h-5 w-5" />
          </Link>
        </div>

        {/* Recent High Risks */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Recent High Risk Alerts
          </h3>
          {recentHighRisk.length > 0 ? (
            <div className="space-y-3">
              {recentHighRisk.map((prediction, index) => (
                <motion.div
                  key={prediction._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-red-800">
                      {prediction.disease}
                    </p>
                    <p className="text-sm text-red-600">
                      {(prediction.confidence * 100).toFixed(1)}% confidence
                    </p>
                  </div>
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              No high risk alerts. Great job maintaining your health!
            </p>
          )}
        </div>
      </motion.div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {[
          {
            title: "AI-Powered Predictions",
            description: "Advanced machine learning algorithms analyze your health data",
            icon: "🤖"
          },
          {
            title: "Real-time Monitoring",
            description: "Track your health metrics and get instant insights",
            icon: "📊"
          },
          {
            title: "Personalized Recommendations",
            description: "Get tailored advice based on your health profile",
            icon: "💡"
          }
        ].map((feature, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 text-center"
          >
            <div className="text-3xl mb-4">{feature.icon}</div>
            <h3 className="font-semibold text-gray-800 mb-2">{feature.title}</h3>
            <p className="text-gray-600 text-sm">{feature.description}</p>
          </div>
        ))}
      </motion.div>
    </div>
  )
}

export default Dashboard