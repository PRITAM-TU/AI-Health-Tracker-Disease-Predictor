import express from 'express'
import axios from 'axios'
import Prediction from '../models/Prediction.js'

const router = express.Router()

// ML Service URL
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000'

// Get all predictions
router.get('/predictions', async (req, res) => {
  try {
    const predictions = await Prediction.find().sort({ timestamp: -1 })
    res.json(predictions)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch predictions' })
  }
})

// Get prediction statistics
router.get('/stats', async (req, res) => {
  try {
    const totalPredictions = await Prediction.countDocuments()
    const highRiskCases = await Prediction.countDocuments({ riskLevel: 'high' })
    const lowRiskCases = await Prediction.countDocuments({ riskLevel: 'low' })
    
    res.json({
      totalPredictions,
      highRiskCases,
      lowRiskCases
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch statistics' })
  }
})

// Make prediction
router.post('/predict', async (req, res) => {
  try {
    const healthData = req.body

    // Call ML service
    const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict`, healthData)
    const predictionResult = mlResponse.data

    // Save to database
    const prediction = new Prediction({
      ...healthData,
      ...predictionResult
    })
    await prediction.save()

    res.json(prediction)
  } catch (error) {
    console.error('Prediction error:', error)
    res.status(500).json({ 
      error: 'Failed to make prediction',
      details: error.message 
    })
  }
})

// Delete prediction
router.delete('/predictions/:id', async (req, res) => {
  try {
    await Prediction.findByIdAndDelete(req.params.id)
    res.json({ message: 'Prediction deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete prediction' })
  }
})

export default router