#!/usr/bin/env python3
"""
FastAPI Backend for Medical ML Platform
Heart Disease and Pneumonia Prediction API
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from pathlib import Path
import pandas as pd
import numpy as np
import pickle
import os
import sys
import logging
from datetime import datetime
import uvicorn
from pdf_generator import MedicalReportGenerator

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(
    title="Medical ML Platform API",
    description="FastAPI backend for heart disease and pneumonia prediction",
    version="1.0.0"
)

# CORS middleware for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for request/response
class PneumoniaPredictionRequest(BaseModel):
    age: int = Field(..., ge=0, le=120)
    cough: str  # "Yes" or "No"
    fever: str
    shortness_of_breath: str
    fatigue: str
    chest_pain: str
    underlying_health_conditions: str

class HeartDiseasePredictionRequest(BaseModel):
    age: int = Field(..., ge=0, le=120)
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
    pneumonia: Dict[str, Any]
    heart_disease: Dict[str, Any]
    encoders: Dict[str, Any]
    heart_disease_encoders: Dict[str, Any]

class PDFGenerationRequest(BaseModel):
    prediction_id: str
    report_type: str = "patient"
    include_charts: bool = True
    include_recommendations: bool = True
    include_history: bool = False
    custom_notes: str = ""
    patient_data: Dict[str, Any]

# Global model storage
models: Dict[str, Any] = {
    "pneumonia": None,
    "heart_disease": None,
    "label_encoders": None,
    "heart_disease_encoders": None,
}

def find_model_file(filename: str) -> Optional[Path]:
    """Search multiple candidate locations for model pkl files"""
    candidates = [
        BASE_DIR / "pkl" / filename,
        BASE_DIR / filename,
        Path.cwd() / "backend" / "pkl" / filename,
        Path.cwd() / "pkl" / filename,
        Path.cwd() / filename,
    ]
    for c in candidates:
        if c.is_file():
            return c
    return None

def load_models() -> bool:
    """Load ML models on startup or after retraining"""
    global models
    loaded_all = True

    try:
        # 1. Load pneumonia prediction model
        pneumonia_path = find_model_file("model.pkl")
        if pneumonia_path:
            with open(pneumonia_path, "rb") as f:
                models["pneumonia"] = pickle.load(f)
            logger.info(f"Pneumonia model loaded successfully from {pneumonia_path}")
        else:
            logger.warning("Pneumonia model file (model.pkl) not found")
            models["pneumonia"] = None
            loaded_all = False

        # 2. Load heart disease prediction model
        hd_path = find_model_file("heart_disease_model.pkl")
        if hd_path:
            with open(hd_path, "rb") as f:
                models["heart_disease"] = pickle.load(f)
            logger.info(f"Heart disease model loaded successfully from {hd_path}")
        else:
            logger.warning("Heart disease model file (heart_disease_model.pkl) not found")
            models["heart_disease"] = None
            loaded_all = False

        # 3. Load label encoders for pneumonia
        le_path = find_model_file("label_encoders.pkl")
        if le_path:
            with open(le_path, "rb") as f:
                models["label_encoders"] = pickle.load(f)
            logger.info(f"Label encoders loaded successfully from {le_path}")
        else:
            logger.warning("Label encoders file (label_encoders.pkl) not found")
            models["label_encoders"] = None
            loaded_all = False

        # 4. Load label encoders for heart disease
        hd_le_path = find_model_file("heart_disease_label_encoders.pkl")
        if hd_le_path:
            with open(hd_le_path, "rb") as f:
                models["heart_disease_encoders"] = pickle.load(f)
            logger.info(f"Heart disease label encoders loaded successfully from {hd_le_path}")
        else:
            logger.warning("Heart disease label encoders file (heart_disease_label_encoders.pkl) not found")
            models["heart_disease_encoders"] = None
            loaded_all = False

        logger.info(f"Model status: Pneumonia={models['pneumonia'] is not None}, "
                    f"Heart Disease={models['heart_disease'] is not None}, "
                    f"Pneumonia Encoders={models['label_encoders'] is not None}, "
                    f"Heart Disease Encoders={models['heart_disease_encoders'] is not None}")
        return loaded_all

    except Exception as e:
        logger.error(f"Error loading models: {e}")
        return False

def encode_categorical_features(data: dict, feature_mappings: dict) -> dict:
    """Encode categorical features for ML prediction"""
    encoded_data = data.copy()
    for feature, value in data.items():
        if feature in feature_mappings:
            if isinstance(value, str):
                encoded_data[feature] = feature_mappings[feature].get(value.strip().lower(), 0)
    return encoded_data

@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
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

@app.post("/api/predict/pneumonia", response_model=PredictionResponse)
async def predict_pneumonia(request: PneumoniaPredictionRequest):
    """Predict pneumonia based on symptoms"""
    try:
        if models["pneumonia"] is None:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Pneumonia ML model is currently not loaded. Please retrain or verify model files."
            )

        feature_mappings = {
            "cough": {"yes": 1, "no": 0, "1": 1, "0": 0},
            "fever": {"yes": 1, "no": 0, "1": 1, "0": 0},
            "shortness_of_breath": {"yes": 1, "no": 0, "1": 1, "0": 0},
            "fatigue": {"yes": 1, "no": 0, "1": 1, "0": 0},
            "chest_pain": {"yes": 1, "no": 0, "1": 1, "0": 0},
            "underlying_health_conditions": {
                "asthma": 0, "copd": 1, "cancer": 2, "diabetes": 3,
                "heart disease": 4, "hypertension": 5, "none": 6, "other": 6, "nan": 6
            }
        }

        features_dict = {
            "age": request.age,
            "cough": request.cough,
            "fever": request.fever,
            "shortness_of_breath": request.shortness_of_breath,
            "fatigue": request.fatigue,
            "chest_pain": request.chest_pain,
            "underlying_health_conditions": request.underlying_health_conditions
        }

        encoded_features = encode_categorical_features(features_dict, feature_mappings)

        feature_array = np.array([[
            encoded_features["age"],
            encoded_features["cough"],
            encoded_features["fever"],
            encoded_features["shortness_of_breath"],
            encoded_features["fatigue"],
            encoded_features["chest_pain"],
            encoded_features["underlying_health_conditions"]
        ]])

        prediction = int(models["pneumonia"].predict(feature_array)[0])
        probabilities = models["pneumonia"].predict_proba(feature_array)[0]
        confidence = float(max(probabilities))

        risk_level = "High" if prediction == 1 and confidence > 0.7 else "Medium" if prediction == 1 else "Low"

        recommendations = []
        if prediction == 1:
            recommendations.extend([
                "Consult with a healthcare professional immediately",
                "Monitor symptoms closely (temperature and oxygen saturation)",
                "Consider chest X-ray examination and clinical evaluation"
            ])
        else:
            recommendations.extend([
                "Continue monitoring symptoms",
                "Maintain good hygiene practices and rest",
                "Consult a doctor if symptoms worsen or persist"
            ])

        return PredictionResponse(
            prediction="Pneumonia Positive" if prediction == 1 else "Pneumonia Negative",
            confidence=round(confidence, 4),
            risk_level=risk_level,
            recommendations=recommendations,
            timestamp=datetime.now().isoformat()
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in pneumonia prediction: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction processing error: {str(e)}"
        )

@app.post("/api/predict/heart-disease", response_model=PredictionResponse)
async def predict_heart_disease(request: HeartDiseasePredictionRequest):
    """Predict heart disease risk from clinical metrics"""
    try:
        if models["heart_disease"] is None:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Heart disease ML model is currently not loaded. Please retrain or verify model files."
            )

        feature_mappings = {
            "sex": {"m": 1, "f": 0, "male": 1, "female": 0},
            "chest_pain_type": {"asy": 0, "ata": 1, "nap": 2, "ta": 3},
            "resting_ecg": {"normal": 1, "st": 2, "lvh": 0},
            "exercise_angina": {"yes": 1, "no": 0, "y": 1, "n": 0},
            "st_slope": {"up": 2, "flat": 1, "down": 0}
        }

        features_dict = {
            "age": request.age,
            "sex": request.sex.lower().strip(),
            "chest_pain_type": request.chest_pain_type.lower().strip(),
            "resting_bp": request.resting_bp,
            "resting_ecg": request.resting_ecg.lower().strip(),
            "max_hr": request.max_hr,
            "exercise_angina": request.exercise_angina.lower().strip(),
            "oldpeak": request.oldpeak,
            "st_slope": request.st_slope.lower().strip()
        }

        encoded_features = encode_categorical_features(features_dict, feature_mappings)

        # Feature order matching training data:
        # [Age_In_Days, Sex, ChestPainType, RestingBP, RestingECG, MaxHR, ExerciseAngina, Oldpeak, ST_Slope, slp, caa, thall]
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
            1,  # slp - standard baseline
            0,  # caa - standard baseline
            2   # thall - standard baseline
        ]])

        prediction = int(models["heart_disease"].predict(feature_array)[0])
        probabilities = models["heart_disease"].predict_proba(feature_array)[0]
        confidence = float(max(probabilities))

        risk_level = "High" if prediction == 1 and confidence > 0.7 else "Medium" if prediction == 1 else "Low"

        recommendations = []
        if prediction == 1:
            recommendations.extend([
                "Schedule immediate cardiology consultation",
                "Consider stress testing and echocardiogram evaluation",
                "Monitor blood pressure and heart rate regularly",
                "Adopt cardiovascular lifestyle and dietary modifications"
            ])
        else:
            recommendations.extend([
                "Continue routine preventive care checkups",
                "Maintain heart-healthy diet and regular exercise",
                "Monitor cardiovascular risk factors periodically"
            ])

        return PredictionResponse(
            prediction="Heart Disease Risk Detected" if prediction == 1 else "Low Heart Disease Risk",
            confidence=round(confidence, 4),
            risk_level=risk_level,
            recommendations=recommendations,
            timestamp=datetime.now().isoformat()
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in heart disease prediction: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction processing error: {str(e)}"
        )

@app.post("/api/generate-pdf")
async def generate_pdf_report(request: PDFGenerationRequest):
    """Generate professional PDF medical report"""
    try:
        generator = MedicalReportGenerator()

        patient_data = {
            "id": request.patient_data.get("id", request.prediction_id),
            "patient_name": request.patient_data.get("patientName", request.patient_data.get("patient_name", "Patient")),
            "type": request.patient_data.get("type", "Clinical Assessment"),
            "risk_level": request.patient_data.get("riskLevel", request.patient_data.get("risk_level", "Unknown")),
            "probability": float(request.patient_data.get("probability", 0.0)),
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

        patient_name_slug = "".join(c for c in patient_data["patient_name"] if c.isalnum() or c in ("-", "_")).rstrip()
        cond_slug = "".join(c for c in patient_data["type"] if c.isalnum() or c in ("-", "_")).rstrip()
        filename = f"{patient_name_slug}_{cond_slug}_Report.pdf"

        pdf_buffer.seek(0)
        return StreamingResponse(
            iter([pdf_buffer.getvalue()]),
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )

    except Exception as e:
        logger.error(f"Error generating PDF: {e}")
        raise HTTPException(status_code=500, detail=f"PDF generation error: {str(e)}")

@app.get("/api/models/status", response_model=ModelStatus)
async def get_model_status():
    """Get status of loaded models"""
    return ModelStatus(
        pneumonia={
            "loaded": models["pneumonia"] is not None,
            "path": str(find_model_file("model.pkl") or "pkl/model.pkl")
        },
        heart_disease={
            "loaded": models["heart_disease"] is not None,
            "path": str(find_model_file("heart_disease_model.pkl") or "pkl/heart_disease_model.pkl")
        },
        encoders={
            "loaded": models["label_encoders"] is not None,
            "path": str(find_model_file("label_encoders.pkl") or "pkl/label_encoders.pkl")
        },
        heart_disease_encoders={
            "loaded": models.get("heart_disease_encoders") is not None,
            "path": str(find_model_file("heart_disease_label_encoders.pkl") or "pkl/heart_disease_label_encoders.pkl")
        }
    )

@app.post("/api/models/retrain")
async def retrain_models(background_tasks: BackgroundTasks):
    """Trigger background model retraining safely"""
    def retrain_task():
        import subprocess
        retrain_script_p = BASE_DIR / "retrain_model.py"
        retrain_script_hd = BASE_DIR / "retrain_heart_disease_model.py"

        try:
            logger.info("Starting Pneumonia model retraining...")
            res_p = subprocess.run(
                [sys.executable, str(retrain_script_p)],
                capture_output=True,
                text=True,
                cwd=str(BASE_DIR)
            )
            if res_p.returncode == 0:
                logger.info(f"Pneumonia retraining succeeded: {res_p.stdout}")
            else:
                logger.error(f"Pneumonia retraining failed: {res_p.stderr}")

            logger.info("Starting Heart Disease model retraining...")
            res_hd = subprocess.run(
                [sys.executable, str(retrain_script_hd)],
                capture_output=True,
                text=True,
                cwd=str(BASE_DIR)
            )
            if res_hd.returncode == 0:
                logger.info(f"Heart disease retraining succeeded: {res_hd.stdout}")
            else:
                logger.error(f"Heart disease retraining failed: {res_hd.stderr}")

            # Reload models only if models were updated
            load_models()
        except Exception as e:
            logger.error(f"Retraining subprocess exception: {e}")

    background_tasks.add_task(retrain_task)
    return {"message": "Model retraining job scheduled in the background"}

@app.get("/api/data/sample")
async def get_sample_data():
    """Get sample benchmark data for quick testing"""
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
        test_data = {
            "id": "PRED001",
            "patient_name": "Demo Patient",
            "type": "Heart Disease",
            "risk_level": "High",
            "probability": 0.87,
            "date": datetime.now().isoformat(),
            "symptoms": ["Chest Pain (ASY)", "Resting BP 140 mmHg", "ST Depression 1.2"],
            "recommendations": [
                "Schedule cardiology consultation",
                "Consider stress testing and echocardiogram",
                "Monitor blood pressure daily"
            ]
        }
        options = {
            "include_charts": True,
            "include_recommendations": True,
            "include_history": False,
            "custom_notes": "Demonstration clinical report."
        }
        pdf_buffer = generator.generate_patient_report(test_data, options)
        pdf_buffer.seek(0)
        return StreamingResponse(
            iter([pdf_buffer.getvalue()]),
            media_type="application/pdf",
            headers={"Content-Disposition": 'attachment; filename="Test_Heart_Disease_Report.pdf"'}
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
        pdf_buffer.seek(0)
        return StreamingResponse(
            iter([pdf_buffer.getvalue()]),
            media_type="application/pdf",
            headers={"Content-Disposition": 'attachment; filename="Analytics_Report.pdf"'}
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
