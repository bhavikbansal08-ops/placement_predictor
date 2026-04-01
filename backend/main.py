"""
FastAPI Backend for Placement Predictor
Serves prediction endpoints using pre-trained ML models.
"""

import os
import json
import numpy as np
import joblib
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ──────────────────────────────────────────────
# Paths
# ──────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
MODEL_DIR = os.path.join(PROJECT_DIR, "model", "saved_models")

# ──────────────────────────────────────────────
# Load Models on Startup
# ──────────────────────────────────────────────
print("🚀 Loading ML models …")
placement_model = joblib.load(os.path.join(MODEL_DIR, "placement_model.pkl"))
salary_model = joblib.load(os.path.join(MODEL_DIR, "salary_model.pkl"))
scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.pkl"))
branch_encoder = joblib.load(os.path.join(MODEL_DIR, "branch_encoder.pkl"))
tier_encoder = joblib.load(os.path.join(MODEL_DIR, "tier_encoder.pkl"))

with open(os.path.join(MODEL_DIR, "model_metadata.json"), "r") as f:
    metadata = json.load(f)

print("✅ Models loaded successfully!")

# ──────────────────────────────────────────────
# FastAPI App
# ──────────────────────────────────────────────
app = FastAPI(
    title="Placement Predictor API",
    description="Predict student placement status and expected salary package.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────────────────────────────────
# Request / Response Schemas
# ──────────────────────────────────────────────
class StudentInput(BaseModel):
    branch: str = Field(..., description="Engineering branch")
    college_tier: str = Field(..., description="College tier (Tier-1 / Tier-2 / Tier-3)")
    cgpa: float = Field(..., ge=0, le=10, description="CGPA out of 10")
    backlogs: int = Field(..., ge=0, description="Number of backlogs")
    coding_skills: float = Field(..., ge=0, le=100, description="Coding skills score")
    dsa_score: float = Field(..., ge=0, le=100, description="DSA score")
    aptitude_score: float = Field(..., ge=0, le=100, description="Aptitude score")
    communication_skills: float = Field(..., ge=0, le=100, description="Communication skills")
    ml_knowledge: float = Field(..., ge=0, le=100, description="ML knowledge score")
    system_design: float = Field(..., ge=0, le=100, description="System design score")
    internships: int = Field(..., ge=0, description="Number of internships")
    projects_count: int = Field(..., ge=0, description="Number of projects")
    certifications: int = Field(..., ge=0, description="Number of certifications")
    hackathons: int = Field(..., ge=0, description="Number of hackathons")
    open_source_contributions: int = Field(..., ge=0, description="Open source contributions")
    extracurriculars: int = Field(..., ge=0, description="Extracurricular activities")


class PredictionResponse(BaseModel):
    placement_status: int
    placement_probability: float
    predicted_salary: float | None
    salary_range_low: float | None
    salary_range_high: float | None
    confidence: str
    message: str


# ──────────────────────────────────────────────
# Endpoints
# ──────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "Placement Predictor API is running.", "status": "ok"}


@app.get("/api/metadata")
def get_metadata():
    """Return model metadata including branch/tier options and metrics."""
    return metadata


@app.post("/api/predict", response_model=PredictionResponse)
def predict(student: StudentInput):
    """Predict placement status and expected salary."""
    try:
        # Encode categorical features
        try:
            branch_encoded = branch_encoder.transform([student.branch])[0]
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"Unknown branch '{student.branch}'. Valid: {list(branch_encoder.classes_)}",
            )

        try:
            tier_encoded = tier_encoder.transform([student.college_tier])[0]
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"Unknown tier '{student.college_tier}'. Valid: {list(tier_encoder.classes_)}",
            )

        # Build feature vector (same order as training)
        features = np.array([[
            branch_encoded,
            tier_encoded,
            student.cgpa,
            student.backlogs,
            student.coding_skills,
            student.dsa_score,
            student.aptitude_score,
            student.communication_skills,
            student.ml_knowledge,
            student.system_design,
            student.internships,
            student.projects_count,
            student.certifications,
            student.hackathons,
            student.open_source_contributions,
            student.extracurriculars,
        ]])

        # Scale
        features_scaled = scaler.transform(features)

        # Placement prediction
        placement_pred = int(placement_model.predict(features_scaled)[0])
        placement_proba = float(placement_model.predict_proba(features_scaled)[0][1])

        # Confidence label
        if placement_proba >= 0.8:
            confidence = "high"
        elif placement_proba >= 0.5:
            confidence = "medium"
        else:
            confidence = "low"

        # Salary prediction (only if placed)
        if placement_pred == 1:
            salary_pred = float(salary_model.predict(features_scaled)[0])
            salary_pred = max(salary_pred, 0)  # clamp to non-negative
            # Range: ± 15%
            salary_low = round(salary_pred * 0.85, 2)
            salary_high = round(salary_pred * 1.15, 2)
            salary_pred = round(salary_pred, 2)
            message = f"Congratulations! You are likely to be placed with an expected salary of ₹{salary_pred} LPA."
        else:
            salary_pred = None
            salary_low = None
            salary_high = None
            message = "Placement unlikely based on current profile. Focus on improving your skills!"

        return PredictionResponse(
            placement_status=placement_pred,
            placement_probability=round(placement_proba * 100, 1),
            predicted_salary=salary_pred,
            salary_range_low=salary_low,
            salary_range_high=salary_high,
            confidence=confidence,
            message=message,
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
