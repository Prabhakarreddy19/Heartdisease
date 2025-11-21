#!/usr/bin/env python3
"""
Machine Learning Models for Medical Prediction
Handles heart disease and pneumonia prediction using statistical models
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import joblib
import requests
import json
from datetime import datetime

class HeartDiseasePredictor:
    def __init__(self):
        self.model = RandomForestClassifier(
            n_estimators=100,
            random_state=42,
            max_depth=10,
            min_samples_split=5
        )
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.is_trained = False
        
    def load_data(self, url):
        """Load heart disease data from CSV URL"""
        try:
            response = requests.get(url)
            response.raise_for_status()
            
            # Save to temporary file and read with pandas
            with open('/tmp/heart_data.csv', 'wb') as f:
                f.write(response.content)
            
            df = pd.read_csv('/tmp/heart_data.csv')
            print(f"Loaded heart disease dataset: {df.shape}")
            print(f"Columns: {list(df.columns)}")
            return df
        except Exception as e:
            print(f"Error loading data: {e}")
            return None
    
    def preprocess_data(self, df):
        """Preprocess the heart disease data"""
        # Handle missing values
        df = df.dropna()
        
        # Encode categorical variables
        categorical_columns = ['Sex', 'ChestPainType', 'RestingECG', 'ExerciseAngina', 'ST_Slope']
        
        for col in categorical_columns:
            if col in df.columns:
                if col not in self.label_encoders:
                    self.label_encoders[col] = LabelEncoder()
                    df[col] = self.label_encoders[col].fit_transform(df[col])
                else:
                    df[col] = self.label_encoders[col].transform(df[col])
        
        # Select features for prediction
        feature_columns = ['Age_In_Days', 'Sex', 'ChestPainType', 'RestingBP', 
                          'RestingECG', 'MaxHR', 'ExerciseAngina', 'Oldpeak', 'ST_Slope']
        
        # Use available columns
        available_features = [col for col in feature_columns if col in df.columns]
        
        X = df[available_features]
        y = df['HeartDisease'] if 'HeartDisease' in df.columns else df['Results']
        
        return X, y
    
    def train(self, X, y):
        """Train the heart disease prediction model"""
        # Split the data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model
        self.model.fit(X_train_scaled, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test_scaled)
        accuracy = accuracy_score(y_test, y_pred)
        
        print(f"Heart Disease Model Accuracy: {accuracy:.3f}")
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))
        
        self.is_trained = True
        return accuracy
    
    def predict(self, patient_data):
        """Make prediction for a single patient"""
        if not self.is_trained:
            raise ValueError("Model must be trained before making predictions")
        
        # Convert to DataFrame
        df = pd.DataFrame([patient_data])
        
        # Preprocess
        for col, encoder in self.label_encoders.items():
            if col in df.columns:
                df[col] = encoder.transform(df[col])
        
        # Scale
        X_scaled = self.scaler.transform(df)
        
        # Predict
        prediction = self.model.predict(X_scaled)[0]
        probability = self.model.predict_proba(X_scaled)[0]
        
        return {
            'prediction': int(prediction),
            'probability': float(max(probability)),
            'risk_score': float(probability[1]) if len(probability) > 1 else float(probability[0])
        }

class PneumoniaPredictor:
    def __init__(self):
        self.model = GradientBoostingClassifier(
            n_estimators=100,
            random_state=42,
            max_depth=6,
            learning_rate=0.1
        )
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.is_trained = False
    
    def load_data(self, url):
        """Load pneumonia data from CSV URL"""
        try:
            response = requests.get(url)
            response.raise_for_status()
            
            with open('/tmp/pneumonia_data.csv', 'wb') as f:
                f.write(response.content)
            
            df = pd.read_csv('/tmp/pneumonia_data.csv')
            print(f"Loaded pneumonia dataset: {df.shape}")
            print(f"Columns: {list(df.columns)}")
            return df
        except Exception as e:
            print(f"Error loading data: {e}")
            return None
    
    def preprocess_data(self, df):
        """Preprocess the pneumonia data"""
        df = df.dropna()
        
        # Encode categorical variables
        categorical_columns = ['Cough', 'Fever', 'Shortness of Breath', 'Fatigue', 
                             'Chest Pain', 'Underlying Health Conditions', 'Pneumonia']
        
        for col in categorical_columns:
            if col in df.columns:
                if col not in self.label_encoders:
                    self.label_encoders[col] = LabelEncoder()
                    df[col] = self.label_encoders[col].fit_transform(df[col])
                else:
                    df[col] = self.label_encoders[col].transform(df[col])
        
        # Select features
        feature_columns = ['Age', 'Cough', 'Fever', 'Shortness of Breath', 
                          'Fatigue', 'Chest Pain', 'Underlying Health Conditions']
        
        available_features = [col for col in feature_columns if col in df.columns]
        
        X = df[available_features]
        y = df['Pneumonia']
        
        return X, y
    
    def train(self, X, y):
        """Train the pneumonia prediction model"""
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        self.model.fit(X_train_scaled, y_train)
        
        y_pred = self.model.predict(X_test_scaled)
        accuracy = accuracy_score(y_test, y_pred)
        
        print(f"Pneumonia Model Accuracy: {accuracy:.3f}")
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred))
        
        self.is_trained = True
        return accuracy
    
    def predict(self, patient_data):
        """Make prediction for a single patient"""
        if not self.is_trained:
            raise ValueError("Model must be trained before making predictions")
        
        df = pd.DataFrame([patient_data])
        
        for col, encoder in self.label_encoders.items():
            if col in df.columns:
                df[col] = encoder.transform(df[col])
        
        X_scaled = self.scaler.transform(df)
        
        prediction = self.model.predict(X_scaled)[0]
        probability = self.model.predict_proba(X_scaled)[0]
        
        return {
            'prediction': int(prediction),
            'probability': float(max(probability)),
            'risk_score': float(probability[1]) if len(probability) > 1 else float(probability[0])
        }

def main():
    """Main function to train and save models"""
    print("Starting ML model training...")
    
    # URLs for the datasets
    heart_disease_url = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/labeled_data-W432f0JvqHQ31uzRfAClIawbnzuWxo.csv"
    pneumonia_url = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pneumonia-Bfn5dgYvHz2ditOdC4a0tactOlQUEa.csv"
    
    # Train Heart Disease Model
    print("\n=== Training Heart Disease Model ===")
    hd_predictor = HeartDiseasePredictor()
    hd_data = hd_predictor.load_data(heart_disease_url)
    
    if hd_data is not None:
        X_hd, y_hd = hd_predictor.preprocess_data(hd_data)
        hd_accuracy = hd_predictor.train(X_hd, y_hd)
        
        # Save model
        joblib.dump(hd_predictor, '/tmp/heart_disease_model.pkl')
        print("Heart disease model saved successfully!")
    
    # Train Pneumonia Model
    print("\n=== Training Pneumonia Model ===")
    pn_predictor = PneumoniaPredictor()
    pn_data = pn_predictor.load_data(pneumonia_url)
    
    if pn_data is not None:
        X_pn, y_pn = pn_predictor.preprocess_data(pn_data)
        pn_accuracy = pn_predictor.train(X_pn, y_pn)
        
        # Save model
        joblib.dump(pn_predictor, '/tmp/pneumonia_model.pkl')
        print("Pneumonia model saved successfully!")
    
    print("\nModel training completed!")
    
    # Test predictions
    print("\n=== Testing Predictions ===")
    
    if hd_data is not None:
        test_patient_hd = {
            'Age_In_Days': 65,
            'Sex': 'M',
            'ChestPainType': 'ASY',
            'RestingBP': 145,
            'RestingECG': 'Normal',
            'MaxHR': 125,
            'ExerciseAngina': 'Y',
            'Oldpeak': 2.6,
            'ST_Slope': 'Down'
        }
        
        try:
            hd_result = hd_predictor.predict(test_patient_hd)
            print(f"Heart Disease Prediction: {hd_result}")
        except Exception as e:
            print(f"Heart disease prediction error: {e}")
    
    if pn_data is not None:
        test_patient_pn = {
            'Age': 58,
            'Cough': 'Yes',
            'Fever': 'Yes',
            'Shortness of Breath': 'Yes',
            'Fatigue': 'Yes',
            'Chest Pain': 'Yes',
            'Underlying Health Conditions': 'Heart Disease'
        }
        
        try:
            pn_result = pn_predictor.predict(test_patient_pn)
            print(f"Pneumonia Prediction: {pn_result}")
        except Exception as e:
            print(f"Pneumonia prediction error: {e}")

if __name__ == "__main__":
    main()
