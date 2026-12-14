
from fastapi import FastAPI
from pydantic import BaseModel, Field
import joblib
import pandas as pd
import shap

from pathlib import Path


# ==========================================
# APPLICATION SETUP
# ==========================================

app = FastAPI(title="SmartResale AI Prediction API")

ROOT = Path(__file__).resolve().parents[1]

PRICE_MODEL_PATH = ROOT / "models" / "laptop_price_model.pkl"
FRAUD_MODEL_PATH = ROOT / "models" / "laptop_fraud_model.pkl"


# Load trained models
price_model = joblib.load(PRICE_MODEL_PATH)
fraud_model = joblib.load(FRAUD_MODEL_PATH)


# ==========================================
# LAPTOP INPUT VALIDATION
# ==========================================

class Laptop(BaseModel):
    brand: str
    processor: str
    ram_gb: int = Field(gt=0)
    storage_gb: int = Field(gt=0)
    age_years: float = Field(ge=0)
    condition: str
    original_price: float = Field(gt=0)


class FraudLaptop(Laptop):
    asking_price: float = Field(gt=0)


# ==========================================
# HOME ENDPOINT
# ==========================================

@app.get("/")
def home():
    return {
        "message": "SmartResale AI API is running!"
    }


# ==========================================
# COMMON INPUT PREPARATION
# ==========================================

def prepare_input(laptop: Laptop):
    return pd.DataFrame([laptop.model_dump()])


# ==========================================
# 1. AI PRICE PREDICTION
# ==========================================

@app.post("/predict")
def predict_price(laptop: Laptop):

    data = prepare_input(laptop)

    prediction = price_model.predict(data)[0]

    return {
        "predicted_resale_price": round(float(prediction), 2),
        "currency": "INR"
    }


# ==========================================
# 2. EXPLAINABLE AI USING SHAP
# ==========================================

@app.post("/explain")
def explain_prediction(laptop: Laptop):

    data = prepare_input(laptop)

    preprocessor = price_model.named_steps["preprocessor"]
    regressor = price_model.named_steps["regressor"]

    transformed_data = preprocessor.transform(data)

    feature_names = preprocessor.get_feature_names_out()

    transformed_df = pd.DataFrame(
        transformed_data,
        columns=feature_names
    )

    explainer = shap.TreeExplainer(regressor)

    shap_values = explainer(transformed_df)

    prediction = price_model.predict(data)[0]

    contributions = []

    for name, value in zip(
        feature_names,
        shap_values.values[0]
    ):

        contributions.append({
            "feature": str(name),
            "impact": round(float(value), 2),
            "effect": (
                "increases price"
                if value > 0
                else "decreases price"
            )
        })

    contributions.sort(
        key=lambda item: abs(item["impact"]),
        reverse=True
    )

    return {
        "predicted_resale_price": round(float(prediction), 2),
        "base_value": round(
            float(shap_values.base_values[0]), 2
        ),
        "currency": "INR",
        "explanations": contributions
    }


# ==========================================
# 3. FRAUD / ANOMALY DETECTION
# ==========================================

@app.post("/fraud-detect")
def detect_fraud(laptop: FraudLaptop):

    # Prepare laptop input
    data = pd.DataFrame([{
        "brand": laptop.brand,
        "processor": laptop.processor,
        "ram_gb": laptop.ram_gb,
        "storage_gb": laptop.storage_gb,
        "age_years": laptop.age_years,
        "condition": laptop.condition,
        "original_price": laptop.original_price,
        "asking_price": laptop.asking_price
    }])

    # Run Isolation Forest
    prediction = fraud_model.predict(data)[0]

    # Get anomaly score
    anomaly_score = fraud_model.decision_function(data)[0]

    # Classify result
    if prediction == -1:
        status = "POTENTIALLY SUSPICIOUS"
        message = (
            "This laptop listing contains unusual "
            "patterns and should be reviewed."
        )
    else:
        status = "NORMAL"
        message = (
            "No unusual pattern was detected "
            "by the anomaly detection model."
        )

    return {
        "status": status,
        "is_suspicious": bool(prediction == -1),
        "anomaly_score": round(float(anomaly_score), 4),
        "message": message,
        "warning": (
            "An anomaly flag is not proof of fraud. "
            "Verify the seller and laptop details independently."
        )
    }
