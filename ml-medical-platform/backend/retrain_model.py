#!/usr/bin/env python3
"""
Retrain Pneumonia Machine Learning Model
Robust, safe training pipeline for Pneumonia prediction
"""

import os
import sys
import pickle
import shutil
from pathlib import Path
import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

def retrain_model() -> bool:
    print("=== Pneumonia Model Training Pipeline ===")
    
    # 1. Resolve paths using Pathlib
    backend_dir = Path(__file__).resolve().parent
    dataset_candidates = [
        backend_dir / "Datasets" / "pneumonia.csv",
        backend_dir / "pneumonia.csv",
        Path.cwd() / "backend" / "Datasets" / "pneumonia.csv",
        Path.cwd() / "Datasets" / "pneumonia.csv",
    ]
    
    dataset_path = None
    for p in dataset_candidates:
        if p.is_file():
            dataset_path = p
            break
            
    if dataset_path is None:
        print("[ERROR] pneumonia.csv not found in any standard path.", file=sys.stderr)
        return False
        
    print(f"Loading pneumonia dataset from: {dataset_path}")
    try:
        df = pd.read_csv(dataset_path)
    except Exception as e:
        print(f"[ERROR] Failed to read dataset CSV: {e}", file=sys.stderr)
        return False
        
    if df.empty or len(df) < 10:
        print(f"[ERROR] Dataset is empty or has too few rows ({len(df)} rows).", file=sys.stderr)
        return False

    # 2. Validate required columns
    required_cols = ['Age', 'Cough', 'Fever', 'Shortness of Breath', 'Fatigue', 'Chest Pain', 'Underlying Health Conditions', 'Pneumonia']
    missing_cols = [c for c in required_cols if c not in df.columns]
    if missing_cols:
        print(f"[ERROR] Missing required columns: {missing_cols}", file=sys.stderr)
        return False
        
    print(f"Dataset loaded successfully. Rows: {len(df)}, Columns: {len(df.columns)}")
    
    # 3. Preprocess data
    df_processed = df.copy()
    label_encoders = {}
    categorical_columns = ['Cough', 'Fever', 'Shortness of Breath', 'Fatigue', 'Chest Pain', 'Underlying Health Conditions', 'Pneumonia']
    
    for col in categorical_columns:
        if col in df_processed.columns:
            le = LabelEncoder()
            # Handle null values if any
            df_processed[col] = df_processed[col].astype(str)
            df_processed[col] = le.fit_transform(df_processed[col])
            label_encoders[col] = le
            classes_map = {str(cls): int(idx) for idx, cls in enumerate(le.classes_)}
            print(f"Encoded {col}: {classes_map}")
    
    feature_columns = ['Age', 'Cough', 'Fever', 'Shortness of Breath', 'Fatigue', 'Chest Pain', 'Underlying Health Conditions']
    X = df_processed[feature_columns]
    y = df_processed['Pneumonia']
    
    print(f"Features: {feature_columns}")
    print(f"Target distribution: {dict(y.value_counts())}")
    
    # 4. Train/test split and Model Training
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print("Training RandomForest model...")
    rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_model.fit(X_train, y_train)
    
    # 5. Evaluate Performance
    y_pred = rf_model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\nModel Evaluation Accuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    if accuracy < 0.60:
        print("[ERROR] Trained model accuracy is unacceptably low (< 60%). Aborting save to protect production.", file=sys.stderr)
        return False
        
    # 6. Model Safety: Atomic Save into pkl/ directory
    pkl_dir = backend_dir / "pkl"
    pkl_dir.mkdir(parents=True, exist_ok=True)
    
    target_model_path = pkl_dir / "model.pkl"
    target_encoder_path = pkl_dir / "label_encoders.pkl"
    
    tmp_model_path = pkl_dir / "model.pkl.tmp"
    tmp_encoder_path = pkl_dir / "label_encoders.pkl.tmp"
    
    try:
        with open(tmp_model_path, "wb") as f:
            pickle.dump(rf_model, f)
            
        with open(tmp_encoder_path, "wb") as f:
            pickle.dump(label_encoders, f)
            
        # Verify tmp files can be unpickled cleanly
        with open(tmp_model_path, "rb") as f:
            test_loaded_model = pickle.load(f)
            
        with open(tmp_encoder_path, "rb") as f:
            test_loaded_encoders = pickle.load(f)
            
        # Atomic replace
        shutil.move(str(tmp_model_path), str(target_model_path))
        shutil.move(str(tmp_encoder_path), str(target_encoder_path))
        
        print(f"[SUCCESS] Pneumonia model saved safely to {target_model_path}")
        print(f"[SUCCESS] Label encoders saved safely to {target_encoder_path}")
        return True
        
    except Exception as e:
        print(f"[ERROR] Failed to save models safely: {e}", file=sys.stderr)
        if tmp_model_path.exists():
            tmp_model_path.unlink()
        if tmp_encoder_path.exists():
            tmp_encoder_path.unlink()
        return False

if __name__ == "__main__":
    success = retrain_model()
    sys.exit(0 if success else 1)
