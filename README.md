# Placement Predictor Full-Stack Application

A modern Machine Learning powered full-stack web application designed to predict a student's placement likelihood and expected salary package.

This application accepts an array of academic, core skills, soft skills, and extracurricular metrics and evaluates them using two powerful Gradient Boosting models (Classification & Regression) built with scikit-learn.

## Architecture

- **Backend**: Python FastAPI serving two scikit-learn Gradient Boosting models.
- **Frontend**: React (Vite) + Tailwind CSS v4, featuring a sleek, modern UI with micro-animations and robust component separation.
- **Machine Learning**: `scikit-learn`, `pandas`, `numpy` preprocessing and training against a synthetic dataset.

## Folder Structure

```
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
├── requirements.txt              # Python Dependencies
└── README.md                     # You are here!
```

## Running the Application Locally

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

### Step 3: Install JS Dependencies & Start the React Frontend
```bash
# In the frontend/ directory:
cd frontend
npm install --legacy-peer-deps
npm run dev
```

---

## Deploying to the Internet (Free)

We have configured `render.yaml` and `vercel.json` so you can easily deploy this website to the internet for free. Both platforms use GitHub to automatically build and host your code.

### 1. Push Your Code to GitHub
Open a terminal in the root folder (`placement_predictor`) and run:
```bash
git init
git add .
git commit -m "Initial commit for Deployment"
```
Then create a new repository on [GitHub.com](https://github.com), and run the push commands it gives you.

### 2. Deploy Backend on Render
1. Create a free account on [Render](https://render.com/).
2. Click **New** -> **Blueprint**.
3. Connect your GitHub repository.
4. Render will read the `render.yaml` file and automatically install Python, the `requirements.txt`, and host your server 24/7!
5. *IMPORTANT:* Once it is built, grab your Render URL (it looks like `https://placement-predictor-api.onrender.com`).

### 3. Deploy Frontend on Vercel
1. Create a free account on [Vercel](https://vercel.com).
2. Click **Add New Project** and connect your GitHub repo.
3. Make sure the "Framework Preset" is set to `Vite`.
4. Make sure the "Root Directory" is set to `frontend`.
5. *IMPORTANT:* Before you click deploy, ensure you update line 5 inside `frontend/vercel.json` to point your `destination` to your actual Render URL you got from step 2!
6. Click **Deploy**. Vercel will build your React application and give you a public URL (like `https://placement-predictor.vercel.app`).
