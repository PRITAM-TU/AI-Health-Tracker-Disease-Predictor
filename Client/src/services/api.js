import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api'

export const healthAPI = {
  predictDisease: async (healthData) => {
    const response = await axios.post(`${API_BASE_URL}/predict`, healthData)
    return response
  },

  getPredictions: async () => {
    const response = await axios.get(`${API_BASE_URL}/predictions`)
    return response
  },

  getStats: async () => {
    const response = await axios.get(`${API_BASE_URL}/stats`)
    return response
  },

  deletePrediction: async (id) => {
    const response = await axios.delete(`${API_BASE_URL}/predictions/${id}`)
    return response
  }
}