#!/usr/bin/env python3
"""
Retrain the machine learning model with current scikit-learn version
"""

import pandas as pd
import pickle
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

def retrain_model():
    print("Loading data...")
    
    # Load the pneumonia dataset
    try:
        df = pd.read_csv("Datasets/pneumonia.csv")
        print(f"Dataset loaded successfully. Shape: {df.shape}")
    except FileNotFoundError:
        print("Error: pneumonia.csv not found!")
        return False
    
    print("Preprocessing data...")
    
    # Create a copy to avoid modifying original data
    df_processed = df.copy()
    
    # Encode categorical variables
    label_encoders = {}
    categorical_columns = ['Cough', 'Fever', 'Shortness of Breath', 'Fatigue', 'Chest Pain', 'Underlying Health Conditions', 'Pneumonia']
    
    for col in categorical_columns:
        if col in df_processed.columns:
            le = LabelEncoder()
            df_processed[col] = le.fit_transform(df_processed[col])
            label_encoders[col] = le
            print(f"Encoded {col}: {dict(zip(le.classes_, le.transform(le.classes_)))}")
    
    # Define features and target
    feature_columns = ['Age', 'Cough', 'Fever', 'Shortness of Breath', 'Fatigue', 'Chest Pain', 'Underlying Health Conditions']
    X = df_processed[feature_columns]
    y = df_processed['Pneumonia']
    
    print(f"Features: {feature_columns}")
    print(f"Feature matrix shape: {X.shape}")
    print(f"Target distribution: {y.value_counts().to_dict()}")
    
    # Split the data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    print("Training model...")
    
    # Train Random Forest model
    rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_model.fit(X_train, y_train)
    
    # Evaluate the model
    y_pred = rf_model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\nModel Performance:")
    print(f"Accuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save the model
    print("Saving model...")
    with open("model.pkl", "wb") as file:
        pickle.dump(rf_model, file)
    
    # Save label encoders for future use
    with open("label_encoders.pkl", "wb") as file:
        pickle.dump(label_encoders, file)
    
    print("Model saved successfully as 'model.pkl'")
    print("Label encoders saved as 'label_encoders.pkl'")
    
    # Test the saved model
    print("\nTesting saved model...")
    with open("model.pkl", "rb") as file:
        loaded_model = pickle.load(file)
    
    # Make a test prediction
    test_features = [[29, 0, 0, 0, 0, 0, 0]]  # Example: 29-year-old with no symptoms, no underlying conditions
    test_prediction = loaded_model.predict(test_features)
    test_proba = loaded_model.predict_proba(test_features)
    
    print(f"Test prediction: {test_prediction[0]} (0=No Pneumonia, 1=Pneumonia)")
    print(f"Prediction probabilities: {test_proba[0]}")
    
    return True

if __name__ == "__main__":
    print("=== Model Retraining Script ===")
    success = retrain_model()
    
    if success:
        print("\n✓ Model retrained successfully!")
        print("You can now use predict.py without version compatibility issues.")
    else:
        print("\n✗ Model retraining failed!")
