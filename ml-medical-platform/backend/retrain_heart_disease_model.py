#!/usr/bin/env python3
"""
Train Heart Disease Prediction Model
"""

import pandas as pd
import pickle
import numpy as np
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

def train_heart_disease_model():
    print("Loading heart disease data...")
    
    try:
        # Load the labeled data which contains heart disease information
        df = pd.read_csv("labeled_data.csv")
        print(f"Heart disease dataset loaded successfully. Shape: {df.shape}")
        print("Columns:", df.columns.tolist())
    except FileNotFoundError:
        print("Error: labeled_data.csv not found!")
        return False
    
    print("Preprocessing heart disease data...")
    
    # Create a copy to avoid modifying original data
    df_processed = df.copy()
    
    # Encode categorical variables for heart disease prediction
    label_encoders_hd = {}
    categorical_columns = ['Sex', 'ChestPainType', 'RestingECG', 'ExerciseAngina', 'ST_Slope']
    
    for col in categorical_columns:
        if col in df_processed.columns:
            le = LabelEncoder()
            df_processed[col] = le.fit_transform(df_processed[col])
            label_encoders_hd[col] = le
            print(f"Encoded {col}: {dict(zip(le.classes_, le.transform(le.classes_)))}")
    
    # Define features for heart disease prediction
    feature_columns = ['Age_In_Days', 'Sex', 'ChestPainType', 'RestingBP', 'RestingECG', 
                      'MaxHR', 'ExerciseAngina', 'Oldpeak', 'ST_Slope', 'slp', 'caa', 'thall']
    
    # Check which columns actually exist
    available_features = [col for col in feature_columns if col in df_processed.columns]
    print(f"Available features: {available_features}")
    
    X = df_processed[available_features]
    y = df_processed['HeartDisease']
    
    print(f"Features: {available_features}")
    print(f"Feature matrix shape: {X.shape}")
    print(f"Target distribution: {y.value_counts().to_dict()}")
    
    # Split the data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    print("Training heart disease model...")
    
    # Train Random Forest model for heart disease
    rf_model_hd = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_model_hd.fit(X_train, y_train)
    
    # Evaluate the model
    y_pred = rf_model_hd.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\nHeart Disease Model Performance:")
    print(f"Accuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save the heart disease model
    print("Saving heart disease model...")
    with open("heart_disease_model.pkl", "wb") as file:
        pickle.dump(rf_model_hd, file)
    
    # Save heart disease label encoders
    with open("heart_disease_label_encoders.pkl", "wb") as file:
        pickle.dump(label_encoders_hd, file)
    
    print("Heart disease model saved successfully as 'heart_disease_model.pkl'")
    print("Heart disease label encoders saved as 'heart_disease_label_encoders.pkl'")
    
    # Test the saved model
    print("\nTesting saved heart disease model...")
    with open("heart_disease_model.pkl", "rb") as file:
        loaded_model = pickle.load(file)
    
    # Make a test prediction - example patient data
    test_features = [[40, 1, 0, 140, 0, 172, 0, 0.0, 0, 1, 0, 1]]  # Example patient
    test_prediction = loaded_model.predict(test_features)
    test_proba = loaded_model.predict_proba(test_features)
    
    print(f"Test prediction: {test_prediction[0]} (0=No Heart Disease, 1=Heart Disease)")
    print(f"Prediction probabilities: {test_proba[0]}")
    
    return True

if __name__ == "__main__":
    print("=== Heart Disease Model Training Script ===")
    success = train_heart_disease_model()
    
    if success:
        print("\n✓ Heart disease model trained successfully!")
        print("You can now use this model for heart disease predictions.")
    else:
        print("\n✗ Heart disease model training failed!")
