
import pandas as pd
from sklearn.preprocessing import LabelEncoder
from pathlib import Path

# Find project root directory
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Load dataset
dataset_path = PROJECT_ROOT / "ml" / "datasets" / "laptop_data.csv"
df = pd.read_csv(dataset_path)

print("Original Dataset:")
print(df.head())

# Create a copy
processed_df = df.copy()

# Convert text columns into numerical values
categorical_columns = ["brand", "processor", "condition"]

encoders = {}

for column in categorical_columns:
    encoder = LabelEncoder()
    processed_df[column] = encoder.fit_transform(processed_df[column])
    encoders[column] = encoder

# Save processed dataset
output_path = PROJECT_ROOT / "ml" / "datasets" / "processed_laptop_data.csv"
processed_df.to_csv(output_path, index=False)

print("\nProcessed Dataset:")
print(processed_df.head())

print("\nDataset Shape:", processed_df.shape)
print("\nPreprocessing completed successfully!")
print("Saved to:", output_path)
