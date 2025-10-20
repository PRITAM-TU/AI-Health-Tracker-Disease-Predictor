from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
from sklearn.preprocessing import StandardScaler
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Mock model - In production, load your trained model
class HealthPredictor:
    def __init__(self):
        self.scaler = StandardScaler()
        # This would be your actual trained model
        # self.model = joblib.load('model.pkl')
        
    def preprocess_data(self, data):
        """Preprocess the input data"""
        try:
            # Convert to DataFrame
            df = pd.DataFrame([data])
            
            # Handle categorical variables
            df['gender'] = df['gender'].map({'male': 0, 'female': 1})
            
            # Fill missing values
            numeric_columns = ['age', 'bloodPressure', 'cholesterol', 'heartRate', 'glucose', 'bmi']
            for col in numeric_columns:
                if col in df.columns:
                    df[col] = pd.to_numeric(df[col], errors='coerce')
                    df[col].fillna(df[col].median() if not df[col].isnull().all() else 0, inplace=True)
            
            # Scale features (in real scenario, fit this on training data)
            features_to_scale = ['age', 'bloodPressure', 'cholesterol', 'heartRate', 'glucose']
            scaling_columns = [col for col in features_to_scale if col in df.columns]
            
            if scaling_columns:
                # In production, use pre-fitted scaler
                df[scaling_columns] = self.scaler.fit_transform(df[scaling_columns])
            
            return df
            
        except Exception as e:
            logger.error(f"Error in preprocessing: {str(e)}")
            raise e
    
    def predict_disease_risk(self, processed_data):
        """Predict disease risk based on health data"""
        try:
            # Mock prediction logic - Replace with actual model prediction
            age = processed_data['age'].iloc[0]
            bp = processed_data['bloodPressure'].iloc[0] if 'bloodPressure' in processed_data.columns else 120
            cholesterol = processed_data['cholesterol'].iloc[0] if 'cholesterol' in processed_data.columns else 200
            glucose = processed_data['glucose'].iloc[0] if 'glucose' in processed_data.columns else 100
            
            # Simple rule-based risk calculation (replace with ML model)
            risk_score = 0
            
            # Age factor
            if age > 50:
                risk_score += 0.3
            elif age > 30:
                risk_score += 0.1
            
            # Blood pressure factor
            if bp > 140:
                risk_score += 0.3
            elif bp > 120:
                risk_score += 0.1
            
            # Cholesterol factor
            if cholesterol > 240:
                risk_score += 0.3
            elif cholesterol > 200:
                risk_score += 0.1
            
            # Glucose factor
            if glucose > 126:
                risk_score += 0.3
            elif glucose > 100:
                risk_score += 0.1
            
            # Normalize risk score
            risk_score = min(risk_score, 1.0)
            
            # Determine risk level and disease
            if risk_score > 0.7:
                risk_level = 'high'
                disease = 'Cardiovascular Disease'
                confidence = risk_score
            elif risk_score > 0.4:
                risk_level = 'medium'
                disease = 'Pre-diabetes'
                confidence = risk_score
            else:
                risk_level = 'low'
                disease = 'No significant risk detected'
                confidence = 1 - risk_score
            
            return {
                'disease': disease,
                'riskLevel': risk_level,
                'confidence': float(confidence)
            }
            
        except Exception as e:
            logger.error(f"Error in prediction: {str(e)}")
            raise e

# Initialize predictor
predictor = HealthPredictor()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'service': 'ML Prediction Service'})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Get data from request
        data = request.get_json()
        logger.info(f"Received prediction request: {data}")
        
        # Preprocess data
        processed_data = predictor.preprocess_data(data)
        
        # Make prediction
        prediction = predictor.predict_disease_risk(processed_data)
        
        logger.info(f"Prediction result: {prediction}")
        
        return jsonify(prediction)
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        return jsonify({
            'error': 'Prediction failed',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000, debug=True)