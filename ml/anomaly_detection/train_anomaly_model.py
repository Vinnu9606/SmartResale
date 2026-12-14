
import pandas as pd
import joblib

from pathlib import Path

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.ensemble import IsolationForest


# Project paths
ROOT = Path(__file__).resolve().parents[2]

DATA_PATH = ROOT / "ml" / "datasets" / "laptop_data.csv"
MODEL_PATH = ROOT / "models" / "laptop_fraud_model.pkl"


# Load dataset
df = pd.read_csv(DATA_PATH)

# Features used for anomaly detection
X = df.drop(columns=["resale_price"])

# Use resale_price as the listing price feature
X["asking_price"] = df["resale_price"]

# Separate categorical and numerical columns
categorical = ["brand", "processor", "condition"]

numerical = [
    "ram_gb",
    "storage_gb",
    "age_years",
    "original_price",
    "asking_price"
]


# Preprocessing
preprocessor = ColumnTransformer([
    (
        "categorical",
        OneHotEncoder(handle_unknown="ignore"),
        categorical
    ),
    (
        "numerical",
        StandardScaler(),
        numerical
    )
])


# Isolation Forest model
model = Pipeline([
    ("preprocessor", preprocessor),

    ("detector", IsolationForest(
        n_estimators=200,
        contamination=0.1,
        random_state=42
    ))
])


# Train model
model.fit(X)


# Check training records
predictions = model.predict(X)

normal_count = int((predictions == 1).sum())
suspicious_count = int((predictions == -1).sum())


# Save model
MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

joblib.dump(model, MODEL_PATH)


print("\nFraud Detection Model Trained Successfully!")

print("Total records:", len(X))
print("Normal records:", normal_count)
print("Potentially suspicious records:", suspicious_count)

print("\nModel saved at:")
print(MODEL_PATH)
