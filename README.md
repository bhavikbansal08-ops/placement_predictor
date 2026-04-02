# Placement Predictor Full-Stack Application

**Live Demo**: [Visit Placement Predictor](https://placement-predictor-eosin.vercel.app/)  
*(Note: As the backend is hosted on Render's free tier, the very first prediction might take 30-50 seconds while the backend server spins up from sleep. Subsequent requests will be almost instant!)*

A modern Machine Learning powered full-stack web application designed to predict a student's placement likelihood and expected salary package.

This application accepts an array of academic, core skills, soft skills, and extracurricular metrics and evaluates them using two powerful Gradient Boosting models (Classification & Regression) built with scikit-learn.

## Architecture

- **Backend**: Python FastAPI serving two scikit-learn Gradient Boosting models. Currently deployed on **Render**.
- **Frontend**: React (Vite) + Tailwind CSS v4, featuring a sleek, modern UI with micro-animations and robust component separation. Currently deployed on **Vercel**.
- **Machine Learning**: `scikit-learn`, `pandas`, `numpy` preprocessing and training against a synthetic dataset.

## Folder Structure

```text
placement_predictor/
│
├── frontend/                     # React + Vite Application
│   ├── src/                      # UI Components & Assets
│   ├── vercel.json               # Production API Reverse-Proxy config
│   ├── package.json
│   └── vite.config.ts            # Local Development Reverse-Proxy config
│
├── backend/                      # FastAPI Backend
│   ├── main.py                   # API Server & Routes
│   └── __init__.py
│
├── model/                        # ML Pipeline
│   ├── train_model.py            # Model training script
│   └── saved_models/             # Generated .pkl models and metadata
│
├── dataset/                      # Data Sources
│   └── student_placement_synthetic.csv
│
├── render.yaml                   # Model & Backend Server hosting blueprint
└── requirements.txt              # Python Dependencies
```

## Local Development (For Contributors)

If you'd like to test the machine learning application locally, you can easily spin up the environment:

### Step 1: Install Python Dependencies & Train Model
```bash
# In the root project directory:
pip install -r requirements.txt
python model/train_model.py
```
> **Note**: This will generate the `saved_models/` directory, which the backend needs to run.

### Step 2: Start the FastAPI Backend
```bash
uvicorn backend.main:app --reload --port 8000
```
The FastAPI backend will now be running on `http://127.0.0.1:8000`.

### Step 3: Install JS Dependencies & Start the React Frontend
```bash
# In a new terminal window:
cd frontend
npm install --legacy-peer-deps
npm run dev
```
The React frontend will be accessible at `http://localhost:5173`.
