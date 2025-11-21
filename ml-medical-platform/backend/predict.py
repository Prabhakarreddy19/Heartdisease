#!/usr/bin/env python3
"""
Standalone Machine Learning Prediction Script
Heart Disease and Pneumonia Prediction using pre-trained models
"""

import pickle
import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder

class HealthPredictor:
    def __init__(self, model_path='model.pkl'):
        self.model_path = model_path
        self.model = None
        
    def load_model(self):
        """Load the pre-trained model from pickle file"""
        try:
            with open(self.model_path, 'rb') as file:
                self.model = pickle.load(file)
            print(f"Model loaded successfully from {self.model_path}")
        except FileNotFoundError:
            print(f"Model file {self.model_path} not found!")
            return False
        except Exception as e:
            print(f"Error loading model: {e}")
            return False
        return True
    
    def predict_pneumonia(self, age, cough, fever, shortness_breath, fatigue, chest_pain, health_conditions):
        """
        Predict pneumonia based on symptoms
        
        Parameters:
        - age: Patient age
        - cough: 1 for Yes, 0 for No
        - fever: 1 for Yes, 0 for No
        - shortness_breath: 1 for Yes, 0 for No
        - fatigue: 1 for Yes, 0 for No
        - chest_pain: 1 for Yes, 0 for No
        - health_conditions: Encoded health conditions (0-6)
        """
        if self.model is None:
            if not self.load_model():
                return None
        
        try:
            features = np.array([[age, cough, fever, shortness_breath, fatigue, chest_pain, health_conditions]])
            prediction = self.model.predict(features)
            probability = self.model.predict_proba(features)[0]
            
            result = {
                'prediction': 'Pneumonia Positive' if prediction[0] == 1 else 'Pneumonia Negative',
                'confidence': f"{max(probability):.2%}",
                'risk_score': prediction[0]
            }
            return result
        except Exception as e:
            print(f"Error making prediction: {e}")
            return None
    
    def batch_predict(self, data_file):
        """Make predictions on a batch of data from CSV file"""
        try:
            df = pd.read_csv(data_file)
            predictions = []
            
            for index, row in df.iterrows():
                result = self.predict_pneumonia(
                    row['Age'], row['Cough'], row['Fever'], 
                    row['Shortness of Breath'], row['Fatigue'],
                    row['Chest Pain'], row['Underlying Health Conditions']
                )
                predictions.append(result)
            
            return predictions
        except Exception as e:
            print(f"Error in batch prediction: {e}")
            return None

def main():
    predictor = HealthPredictor()
    
    print("=== Health Prediction System ===")
    print("1. Single Prediction")
    print("2. Batch Prediction from CSV")
    print("3. Example Prediction")
    
    choice = input("Enter your choice (1-3): ")
    
    if choice == '1':
        print("\nEnter patient symptoms (0 for No, 1 for Yes):")
        age = int(input("Age: "))
        cough = int(input("Cough (0/1): "))
        fever = int(input("Fever (0/1): "))
        shortness_breath = int(input("Shortness of Breath (0/1): "))
        fatigue = int(input("Fatigue (0/1): "))
        chest_pain = int(input("Chest Pain (0/1): "))
        health_conditions = int(input("Underlying Health Conditions (0-6): "))
        
        result = predictor.predict_pneumonia(age, cough, fever, shortness_breath, 
                                           fatigue, chest_pain, health_conditions)
        if result:
            print(f"\nPrediction: {result['prediction']}")
            print(f"Confidence: {result['confidence']}")
    
    elif choice == '2':
        file_path = input("Enter CSV file path: ")
        results = predictor.batch_predict(file_path)
        if results:
            for i, result in enumerate(results):
                print(f"Patient {i+1}: {result['prediction']} (Confidence: {result['confidence']})")
    
    elif choice == '3':
        # Example prediction
        print("\nExample: 29-year-old with no symptoms")
        result = predictor.predict_pneumonia(29, 0, 0, 0, 0, 0, 6)
        if result:
            print(f"Prediction: {result['prediction']}")
            print(f"Confidence: {result['confidence']}")
    
    else:
        print("Invalid choice!")

if __name__ == "__main__":
    main()
