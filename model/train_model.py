"""
Model Training Script for Placement Predictor
Trains two models:
  1. Gradient Boosting Classifier for placement prediction
  2. Gradient Boosting Regressor for salary prediction (trained only on placed students)
"""

import os
import json
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, mean_absolute_error, mean_squared_error, r2_score
)
import joblib

# ──────────────────────────────────────────────
# Paths
# ──────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)
DATASET_PATH = os.path.join(PROJECT_DIR, "dataset", "student_placement_synthetic.csv")
MODEL_DIR = os.path.join(BASE_DIR, "saved_models")
os.makedirs(MODEL_DIR, exist_ok=True)

# ──────────────────────────────────────────────
# 1. Load & Prepare Data
# ──────────────────────────────────────────────
print("[*] Loading dataset ...")
df = pd.read_csv(DATASET_PATH)
print(f"   Shape: {df.shape}")
print(f"   Columns: {list(df.columns)}")

# Feature columns
FEATURE_COLS = [
    "branch", "college_tier", "cgpa", "backlogs",
    "coding_skills", "dsa_score", "aptitude_score",
    "communication_skills", "ml_knowledge", "system_design",
    "internships", "projects_count", "certifications",
    "hackathons", "open_source_contributions", "extracurriculars",
]
TARGET_PLACEMENT = "placement_status"
TARGET_SALARY = "salary_package_lpa"

# ──────────────────────────────────────────────
# 2. Encode Categorical Variables
# ──────────────────────────────────────────────
print("\n[*] Encoding categorical variables ...")

# Branch encoding
branch_encoder = LabelEncoder()
df["branch_encoded"] = branch_encoder.fit_transform(df["branch"])
branch_classes = list(branch_encoder.classes_)
print(f"   Branches: {branch_classes}")

# College tier encoding
tier_encoder = LabelEncoder()
df["college_tier_encoded"] = tier_encoder.fit_transform(df["college_tier"])
tier_classes = list(tier_encoder.classes_)
print(f"   Tiers: {tier_classes}")

# Build numeric feature list
NUMERIC_FEATURES = [
    "branch_encoded", "college_tier_encoded", "cgpa", "backlogs",
    "coding_skills", "dsa_score", "aptitude_score",
    "communication_skills", "ml_knowledge", "system_design",
    "internships", "projects_count", "certifications",
    "hackathons", "open_source_contributions", "extracurriculars",
]

# ──────────────────────────────────────────────
# 3. Scale Numerical Features
# ──────────────────────────────────────────────
print("\n[*] Scaling features ...")
scaler = StandardScaler()
X_all = df[NUMERIC_FEATURES].values
scaler.fit(X_all)
X_scaled = scaler.transform(X_all)

# ──────────────────────────────────────────────
# 4. Train Placement Classifier
# ──────────────────────────────────────────────
print("\n[*] Training Placement Classifier (Gradient Boosting) ...")

y_placement = df[TARGET_PLACEMENT].values
X_train_p, X_test_p, y_train_p, y_test_p = train_test_split(
    X_scaled, y_placement, test_size=0.2, random_state=42, stratify=y_placement
)

placement_model = GradientBoostingClassifier(
    n_estimators=200,
    learning_rate=0.1,
    max_depth=5,
    min_samples_split=10,
    min_samples_leaf=5,
    subsample=0.8,
    random_state=42,
)
placement_model.fit(X_train_p, y_train_p)

# Evaluate
y_pred_p = placement_model.predict(X_test_p)
y_proba_p = placement_model.predict_proba(X_test_p)[:, 1]

placement_metrics = {
    "accuracy": round(accuracy_score(y_test_p, y_pred_p), 4),
    "precision": round(precision_score(y_test_p, y_pred_p), 4),
    "recall": round(recall_score(y_test_p, y_pred_p), 4),
    "f1_score": round(f1_score(y_test_p, y_pred_p), 4),
    "roc_auc": round(roc_auc_score(y_test_p, y_proba_p), 4),
}
print(f"   Metrics: {placement_metrics}")

# ──────────────────────────────────────────────
# 5. Train Salary Regressor (placed students only)
# ──────────────────────────────────────────────
print("\n[*] Training Salary Regressor (Gradient Boosting) ...")

placed_mask = df[TARGET_PLACEMENT] == 1
df_placed = df[placed_mask].copy()
df_placed[TARGET_SALARY] = pd.to_numeric(df_placed[TARGET_SALARY], errors="coerce")
df_placed = df_placed.dropna(subset=[TARGET_SALARY])
print(f"   Placed students: {len(df_placed)}")

X_salary = scaler.transform(df_placed[NUMERIC_FEATURES].values)
y_salary = df_placed[TARGET_SALARY].values

X_train_s, X_test_s, y_train_s, y_test_s = train_test_split(
    X_salary, y_salary, test_size=0.2, random_state=42
)

salary_model = GradientBoostingRegressor(
    n_estimators=200,
    learning_rate=0.1,
    max_depth=5,
    min_samples_split=10,
    min_samples_leaf=5,
    subsample=0.8,
    random_state=42,
)
salary_model.fit(X_train_s, y_train_s)

# Evaluate
y_pred_s = salary_model.predict(X_test_s)
salary_metrics = {
    "mae": round(mean_absolute_error(y_test_s, y_pred_s), 4),
    "rmse": round(np.sqrt(mean_squared_error(y_test_s, y_pred_s)), 4),
    "r2_score": round(r2_score(y_test_s, y_pred_s), 4),
}
print(f"   Metrics: {salary_metrics}")

# ──────────────────────────────────────────────
# 6. Save Everything
# ──────────────────────────────────────────────
print("\n[*] Saving models and encoders ...")

joblib.dump(placement_model, os.path.join(MODEL_DIR, "placement_model.pkl"))
joblib.dump(salary_model, os.path.join(MODEL_DIR, "salary_model.pkl"))
joblib.dump(scaler, os.path.join(MODEL_DIR, "scaler.pkl"))
joblib.dump(branch_encoder, os.path.join(MODEL_DIR, "branch_encoder.pkl"))
joblib.dump(tier_encoder, os.path.join(MODEL_DIR, "tier_encoder.pkl"))

# Save metadata for the frontend / API
metadata = {
    "branch_classes": branch_classes,
    "tier_classes": tier_classes,
    "feature_order": NUMERIC_FEATURES,
    "placement_metrics": placement_metrics,
    "salary_metrics": salary_metrics,
}
with open(os.path.join(MODEL_DIR, "model_metadata.json"), "w") as f:
    json.dump(metadata, f, indent=2)

print("\n[OK] Training complete!")
print(f"   Models saved to: {MODEL_DIR}")
print(f"\n   Placement Accuracy : {placement_metrics['accuracy']}")
print(f"   Salary R² Score    : {salary_metrics['r2_score']}")
