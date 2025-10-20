import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area } from 'recharts'

const HealthChart = ({ data, dataKey, name, color }) => {
    const getAnalyticsData = () => {
  const riskDistribution = { low: 0, medium: 0, high: 0 }
  const diseaseFrequency = {}
  const monthlyData = {}

  predictions.forEach(prediction => {
    riskDistribution[prediction.riskLevel]++
    diseaseFrequency[prediction.disease] = (diseaseFrequency[prediction.disease] || 0) + 1
    
    const date = new Date(prediction.timestamp)
    const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    
    if (!monthlyData[monthYear]) {
      monthlyData[monthYear] = { low: 0, medium: 0, high: 0, total: 0 }
    }
    monthlyData[monthYear][prediction.riskLevel]++
    monthlyData[monthYear].total++
  })

  return {
    riskDistribution,
    diseaseFrequency,
    monthlyData
  }
}
const value = {
  predictions,
  loading,
  stats,
  addPrediction,
  fetchPredictions,
  fetchStats,
  setLoading,
  getAnalyticsData // Add this line
}
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{name} Trend</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280"
              fontSize={12}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <defs>
              <linearGradient id={`color${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              fill={`url(#color${dataKey})`}
              strokeWidth={3}
            />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={3}
              dot={{ fill: color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: color }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default HealthChart