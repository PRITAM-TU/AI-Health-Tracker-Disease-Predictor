import mongoose from 'mongoose'

const predictionSchema = new mongoose.Schema({
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female'],
    required: true
  },
  bloodPressure: Number,
  cholesterol: Number,
  heartRate: Number,
  glucose: Number,
  bmi: Number,
  symptoms: [String],
  disease: {
    type: String,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true
  },
  confidence: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
})

export default mongoose.model('Prediction', predictionSchema)