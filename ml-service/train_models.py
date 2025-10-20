# ml-service/train_models.py
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import joblib
import os

def generate_training_data():
    """Generate comprehensive training data for multiple diseases"""
    np.random.seed(42)
    
    # Heart Disease Data (1000 samples)
    heart_data = []
    for i in range(1000):
        age = np.random.randint(20, 80)
        gender = np.random.randint(0, 2)
        bp = np.random.normal(120, 20)
        cholesterol = np.random.normal(200, 40)
        heart_rate = np.random.normal(75, 15)
        glucose = np.random.normal(100, 25)
        bmi = np.random.normal(25, 5)
        
        # Risk calculation for heart disease
        heart_disease_risk = (
            (age > 50) * 0.3 +
            (bp > 140) * 0.3 +
            (cholesterol > 240) * 0.3 +
            (glucose > 126) * 0.1 +
            (bmi > 30) * 0.2
        )
        has_heart_disease = 1 if heart_disease_risk > 0.5 else 0
        
        heart_data.append([age, gender, bp, cholesterol, heart_rate, glucose, bmi, has_heart_disease])
    
    # Diabetes Data (1000 samples)
    diabetes_data = []
    for i in range(1000):
        age = np.random.randint(20, 80)
        bmi = np.random.normal(25, 5)
        glucose = np.random.normal(100, 30)
        bp = np.random.normal(120, 15)
        
        # Risk calculation for diabetes
        diabetes_risk = (
            (age > 45) * 0.3 +
            (bmi > 30) * 0.3 +
            (glucose > 126) * 0.4
        )
        has_diabetes = 1 if diabetes_risk > 0.5 else 0
        
        diabetes_data.append([age, bmi, glucose, bp, has_diabetes])
    
    return np.array(heart_data), np.array(diabetes_data)

def train_and_save_models():
    """Train models and save them to disk"""
    print("Generating training data...")
    heart_data, diabetes_data = generate_training_data()
    
    # Create models directory
    os.makedirs('models', exist_ok=True)
    
    # Train Heart Disease Model
    print("Training Heart Disease Model...")
    X_heart = heart_data[:, :-1]
    y_heart = heart_data[:, -1]
    
    X_heart_train, X_heart_test, y_heart_train, y_heart_test = train_test_split(
        X_heart, y_heart, test_size=0.2, random_state=42
    )
    
    heart_model = RandomForestClassifier(n_estimators=100, random_state=42)
    heart_model.fit(X_heart_train, y_heart_train)
    heart_accuracy = heart_model.score(X_heart_test, y_heart_test)
    print(f"Heart disease model accuracy: {heart_accuracy:.2f}")
    
    # Train Diabetes Model
    print("Training Diabetes Model...")
    X_diabetes = diabetes_data[:, :-1]
    y_diabetes = diabetes_data[:, -1]
    
    X_diabetes_train, X_diabetes_test, y_diabetes_train, y_diabetes_test = train_test_split(
        X_diabetes, y_diabetes, test_size=0.2, random_state=42
    )
    
    diabetes_model = LogisticRegression(random_state=42)
    diabetes_model.fit(X_diabetes_train, y_diabetes_train)
    diabetes_accuracy = diabetes_model.score(X_diabetes_test, y_diabetes_test)
    print(f"Diabetes model accuracy: {diabetes_accuracy:.2f}")
    
    # Create and fit scaler
    scaler = StandardScaler()
    scaler.fit(X_heart)
    
    # Save models
    joblib.dump(heart_model, 'models/heart_disease_model.pkl')
    joblib.dump(diabetes_model, 'models/diabetes_model.pkl')
    joblib.dump(scaler, 'models/scaler.pkl')
    
    print("Models trained and saved successfully!")
    
    # Save training data to CSV (optional)
    heart_df = pd.DataFrame(heart_data, columns=['age', 'gender', 'bp', 'cholesterol', 'heart_rate', 'glucose', 'bmi', 'heart_disease'])
    diabetes_df = pd.DataFrame(diabetes_data, columns=['age', 'bmi', 'glucose', 'bp', 'diabetes'])
    
    heart_df.to_csv('training_data/heart_disease_data.csv', index=False)
    diabetes_df.to_csv('training_data/diabetes_data.csv', index=False)
    
    print("Training data saved to CSV files")

if __name__ == '__main__':
    train_and_save_models()