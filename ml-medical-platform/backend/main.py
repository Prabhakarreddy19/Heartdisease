#!/usr/bin/env python3
"""
FastAPI Backend for Medical ML Platform
Heart Disease and Pneumonia Prediction API
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import pandas as pd
import numpy as np
import pickle
import os
import logging
from datetime import datetime
import uvicorn
from pdf_generator import MedicalReportGenerator

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Medical ML Platform API",
    description="FastAPI backend for heart disease and pneumonia prediction",
    version="1.0.0"
)

# CORS middleware for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for request/response
class PneumoniaPredictionRequest(BaseModel):
    age: int
    cough: str  # "Yes" or "No"
    fever: str
    shortness_of_breath: str
    fatigue: str
    chest_pain: str
    underlying_health_conditions: str

class HeartDiseasePredictionRequest(BaseModel):
    age: int
    sex: str  # "M" or "F"
    chest_pain_type: str
    resting_bp: int
    resting_ecg: str
    max_hr: int
    exercise_angina: str
    oldpeak: float
    st_slope: str

class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    risk_level: str
    recommendations: List[str]
    timestamp: str

class ModelStatus(BaseModel):
    model_loaded: bool
    model_path: str
    last_trained: Optional[str]
    accuracy: Optional[float]

class PDFGenerationRequest(BaseModel):
    prediction_id: str
    report_type: str
    include_charts: bool = True
    include_recommendations: bool = True
    include_history: bool = False
    custom_notes: str = ""
    patient_data: Dict[str, Any]

# Global model storage
models = {
    "pneumonia": None,
    "heart_disease": None,
    "label_encoders": None
}

def load_models():
    """Load ML models on startup"""
    global models
    
    try:
        # Load pneumonia prediction model
        if os.path.exists("pkl/model.pkl"):
            with open("pkl/model.pkl", "rb") as f:
                models["pneumonia"] = pickle.load(f)
            logger.info("Pneumonia model loaded successfully")
        else:
            logger.warning("Pneumonia model file (pkl/model.pkl) not found")
        
        # Load heart disease prediction model
        if os.path.exists("pkl/heart_disease_model.pkl"):
            with open("pkl/heart_disease_model.pkl", "rb") as f:
                models["heart_disease"] = pickle.load(f)
            logger.info("Heart disease model loaded successfully")
        else:
            logger.warning("Heart disease model file (pkl/heart_disease_model.pkl) not found")

        # Load label encoders for pneumonia
        if os.path.exists("pkl/label_encoders.pkl"):
            with open("pkl/label_encoders.pkl", "rb") as f:
                models["label_encoders"] = pickle.load(f)
            logger.info("Label encoders loaded successfully")
        else:
            logger.warning("Label encoders file (pkl/label_encoders.pkl) not found")

        # Load label encoders for heart disease
        if os.path.exists("pkl/heart_disease_label_encoders.pkl"):
            with open("pkl/heart_disease_label_encoders.pkl", "rb") as f:
                models["heart_disease_encoders"] = pickle.load(f)
            logger.info("Heart disease label encoders loaded successfully")
        else:
            logger.warning("Heart disease label encoders file (pkl/heart_disease_label_encoders.pkl) not found")

        logger.info(f"Models loaded - Pneumonia: {models['pneumonia'] is not None}, "
                   f"Heart Disease: {models['heart_disease'] is not None}, "
                   f"Pneumonia Encoders: {models['label_encoders'] is not None}, "
                   f"Heart Disease Encoders: {models.get('heart_disease_encoders') is not None}")
                   
    except Exception as e:
        logger.error(f"Error loading models: {e}")
        models["pneumonia"] = None
        models["heart_disease"] = None
        models["label_encoders"] = None
        models["heart_disease_encoders"] = None
    
def encode_categorical_features(data: dict, feature_mappings: dict) -> dict:
    """Encode categorical features for ML prediction"""
    encoded_data = data.copy()
    
    for feature, value in data.items():
        if feature in feature_mappings:
            if isinstance(value, str):
                encoded_data[feature] = feature_mappings[feature].get(value.lower(), 0)
    
    return encoded_data

@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
    os.makedirs("backend/models", exist_ok=True)
    load_models()

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "Medical ML Platform API",
        "status": "running",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "models": {
            "pneumonia": models["pneumonia"] is not None,
            "heart_disease": models["heart_disease"] is not None,
            "pneumonia_encoders": models["label_encoders"] is not None,
            "heart_disease_encoders": models.get("heart_disease_encoders") is not None
        },
        "timestamp": datetime.now().isoformat()
    }

@app.post("/api/generate-pdf")
async def generate_pdf_report(request: PDFGenerationRequest):
    """Generate PDF report from prediction data"""
    try:
        generator = MedicalReportGenerator()
        
        # Convert patient data for PDF generation
        patient_data = {
            "id": request.patient_data.get("id", request.prediction_id),
            "patient_name": request.patient_data.get("patientName", "Patient"),
            "type": request.patient_data.get("type", "Unknown"),
            "risk_level": request.patient_data.get("riskLevel", "Unknown"),
            "probability": request.patient_data.get("probability", 0.0),
            "date": request.patient_data.get("date", datetime.now().isoformat()),
            "symptoms": request.patient_data.get("symptoms", []),
            "recommendations": request.patient_data.get("recommendations", [])
        }
        
        options = {
            "include_charts": request.include_charts,
            "include_recommendations": request.include_recommendations,
            "include_history": request.include_history,
            "custom_notes": request.custom_notes
        }
        
        if request.report_type == "analytics":
            pdf_buffer = generator.generate_analytics_report()
        else:
            pdf_buffer = generator.generate_patient_report(patient_data, options)
        
        # Create filename
        patient_name = patient_data["patient_name"].replace(" ", "_")
        condition_type = patient_data["type"].replace(" ", "_")
        filename = f"{patient_name}_{condition_type}_Report.pdf"
        
        # Return PDF as streaming response
        pdf_buffer.seek(0)
        return StreamingResponse(
            iter([pdf_buffer.getvalue()]),
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        logger.error(f"Error generating PDF: {e}")
        raise HTTPException(status_code=500, detail=f"PDF generation error: {str(e)}")

@app.post("/api/predict/pneumonia", response_model=PredictionResponse)
async def predict_pneumonia(request: PneumoniaPredictionRequest):
    """Predict pneumonia based on symptoms"""
    try:
        if models["pneumonia"] is None:
            raise HTTPException(status_code=503, detail="Pneumonia model not loaded")
        
        # Feature mappings for categorical variables (based on retrained model)
        feature_mappings = {
            "cough": {"yes": 1, "no": 0},
            "fever": {"yes": 1, "no": 0},
            "shortness_of_breath": {"yes": 1, "no": 0},
            "fatigue": {"yes": 1, "no": 0},
            "chest_pain": {"yes": 1, "no": 0},
            "underlying_health_conditions": {
                "asthma": 0, "copd": 1, "cancer": 2, "diabetes": 3, 
                "heart disease": 4, "hypertension": 5, "none": 6, "other": 6
            }
        }
        
        # Prepare features
        features_dict = {
            "age": request.age,
            "cough": request.cough,
            "fever": request.fever,
            "shortness_of_breath": request.shortness_of_breath,
            "fatigue": request.fatigue,
            "chest_pain": request.chest_pain,
            "underlying_health_conditions": request.underlying_health_conditions
        }
        
        # Encode categorical features
        encoded_features = encode_categorical_features(features_dict, feature_mappings)
        
        # Create feature array
        feature_array = np.array([[
            encoded_features["age"],
            encoded_features["cough"],
            encoded_features["fever"],
            encoded_features["shortness_of_breath"],
            encoded_features["fatigue"],
            encoded_features["chest_pain"],
            encoded_features["underlying_health_conditions"]
        ]])
        
        # Make prediction
        prediction = models["pneumonia"].predict(feature_array)[0]
        probabilities = models["pneumonia"].predict_proba(feature_array)[0]
        confidence = float(max(probabilities))
        
        # Determine risk level and recommendations
        risk_level = "High" if prediction == 1 and confidence > 0.7 else "Medium" if prediction == 1 else "Low"
        
        recommendations = []
        if prediction == 1:
            recommendations.extend([
                "Consult with a healthcare professional immediately",
                "Monitor symptoms closely",
                "Consider chest X-ray examination"
            ])
        else:
            recommendations.extend([
                "Continue monitoring symptoms",
                "Maintain good hygiene practices",
                "Consult doctor if symptoms worsen"
            ])
        
        return PredictionResponse(
            prediction="Pneumonia Positive" if prediction == 1 else "Pneumonia Negative",
            confidence=confidence,
            risk_level=risk_level,
            recommendations=recommendations,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Error in pneumonia prediction: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/api/predict/heart-disease", response_model=PredictionResponse)
async def predict_heart_disease(request: HeartDiseasePredictionRequest):
    """Predict heart disease risk"""
    try:
        if models["heart_disease"] is None:
            raise HTTPException(status_code=503, detail="Heart disease model not loaded")
        
        # Feature mappings for heart disease (based on trained model)
        feature_mappings = {
            "sex": {"m": 1, "f": 0},
            "chest_pain_type": {"asy": 0, "ata": 1, "nap": 2, "ta": 3},
            "resting_ecg": {"normal": 1, "st": 2, "lvh": 0},
            "exercise_angina": {"yes": 1, "no": 0, "y": 1, "n": 0},
            "st_slope": {"up": 2, "flat": 1, "down": 0}
        }
        
        # Prepare features for heart disease prediction
        features_dict = {
            "age": request.age,
            "sex": request.sex.lower(),
            "chest_pain_type": request.chest_pain_type.lower(),
            "resting_bp": request.resting_bp,
            "resting_ecg": request.resting_ecg.lower(),
            "max_hr": request.max_hr,
            "exercise_angina": request.exercise_angina.lower(),
            "oldpeak": request.oldpeak,
            "st_slope": request.st_slope.lower()
        }
        
        # Encode categorical features
        encoded_features = encode_categorical_features(features_dict, feature_mappings)
        
        # Create feature array matching the training data structure
        # [Age, Sex, ChestPainType, RestingBP, RestingECG, MaxHR, ExerciseAngina, Oldpeak, ST_Slope, slp, caa, thall]
        feature_array = np.array([[
            encoded_features["age"],
            encoded_features["sex"],
            encoded_features["chest_pain_type"],
            encoded_features["resting_bp"],
            encoded_features["resting_ecg"],
            encoded_features["max_hr"],
            encoded_features["exercise_angina"],
            encoded_features["oldpeak"],
            encoded_features["st_slope"],
            1,  # slp - default value
            0,  # caa - default value  
            2   # thall - default value
        ]])
        
        # Make prediction
        prediction = models["heart_disease"].predict(feature_array)[0]
        probabilities = models["heart_disease"].predict_proba(feature_array)[0]
        confidence = float(max(probabilities))
        
        # Determine risk level and recommendations
        risk_level = "High" if prediction == 1 and confidence > 0.7 else "Medium" if prediction == 1 else "Low"
        
        recommendations = []
        if prediction == 1:
            recommendations.extend([
                "Schedule immediate cardiology consultation",
                "Consider stress testing and echocardiogram",
                "Monitor blood pressure regularly",
                "Adopt heart-healthy lifestyle changes"
            ])
        else:
            recommendations.extend([
                "Continue regular health checkups",
                "Maintain healthy diet and exercise",
                "Monitor cardiovascular risk factors"
            ])
        
        return PredictionResponse(
            prediction="Heart Disease Risk Detected" if prediction == 1 else "Low Heart Disease Risk",
            confidence=confidence,
            risk_level=risk_level,
            recommendations=recommendations,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Error in heart disease prediction: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.get("/api/models/status")
async def get_model_status():
    """Get status of loaded models"""
    return {
        "pneumonia": {
            "loaded": models["pneumonia"] is not None,
            "path": "backend/models/pneumonia_model.pkl"
        },
        "heart_disease": {
            "loaded": models["heart_disease"] is not None,
            "path": "backend/models/heart_disease_model.pkl"
        },
        "encoders": {
            "loaded": models["label_encoders"] is not None,
            "path": "backend/models/label_encoders.pkl"
        }
    }

@app.post("/api/models/retrain")
async def retrain_models(background_tasks: BackgroundTasks):
    """Trigger model retraining"""
    def retrain_task():
        try:
            # Import and run retraining script
            import subprocess
            result = subprocess.run(
                ["python", "backend/retrain_model.py"],
                capture_output=True,
                text=True
            )
            logger.info(f"Retraining completed: {result.stdout}")
            # Reload models after retraining
            load_models()
        except Exception as e:
            logger.error(f"Retraining failed: {e}")
    
    background_tasks.add_task(retrain_task)
    return {"message": "Model retraining started in background"}

@app.get("/api/data/sample")
async def get_sample_data():
    """Get sample data for testing"""
    return {
        "pneumonia_sample": {
            "age": 45,
            "cough": "Yes",
            "fever": "No",
            "shortness_of_breath": "Yes",
            "fatigue": "Yes",
            "chest_pain": "No",
            "underlying_health_conditions": "Diabetes"
        },
        "heart_disease_sample": {
            "age": 55,
            "sex": "M",
            "chest_pain_type": "ASY",
            "resting_bp": 140,
            "resting_ecg": "Normal",
            "max_hr": 150,
            "exercise_angina": "No",
            "oldpeak": 1.2,
            "st_slope": "Flat"
        }
    }

@app.get("/api/generate-pdf/test")
async def generate_test_pdf():
    """Generate a test PDF report for demonstration"""
    try:
        generator = MedicalReportGenerator()
        
        # Sample test data
        test_data = {
            "id": "PRED001",
            "patient_name": "John Doe",
            "type": "Heart Disease",
            "risk_level": "High",
            "probability": 0.87,
            "date": "2024-12-15T10:30:00Z",
            "symptoms": ["Chest Pain", "Shortness of Breath", "High Blood Pressure"],
            "recommendations": [
                "Schedule immediate cardiology consultation",
                "Consider stress testing and echocardiogram",
                "Monitor blood pressure regularly",
                "Adopt heart-healthy lifestyle changes"
            ]
        }
        
        options = {
            "include_charts": True,
            "include_recommendations": True,
            "include_history": False,
            "custom_notes": "Patient shows elevated risk factors. Follow-up recommended within 1 week."
        }
        
        pdf_buffer = generator.generate_patient_report(test_data, options)
        
        # Return PDF as streaming response
        pdf_buffer.seek(0)
        return StreamingResponse(
            iter([pdf_buffer.getvalue()]),
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=Test_Heart_Disease_Report.pdf"}
        )
        
    except Exception as e:
        logger.error(f"Error generating test PDF: {e}")
        raise HTTPException(status_code=500, detail=f"Test PDF generation error: {str(e)}")

@app.get("/api/generate-pdf/analytics")
async def generate_analytics_pdf():
    """Generate analytics PDF report"""
    try:
        generator = MedicalReportGenerator()
        pdf_buffer = generator.generate_analytics_report()
        
        # Return PDF as streaming response
        pdf_buffer.seek(0)
        return StreamingResponse(
            iter([pdf_buffer.getvalue()]),
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=Analytics_Report.pdf"}
        )
        
    except Exception as e:
        logger.error(f"Error generating analytics PDF: {e}")
        raise HTTPException(status_code=500, detail=f"Analytics PDF generation error: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
