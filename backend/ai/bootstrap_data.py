from datetime import datetime, timedelta
from pathlib import Path
import numpy as np
import pandas as pd

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"
BOOTSTRAP_CSV = Path(__file__).resolve().parent / "bootstrap_history.csv"


def ensure_bootstrap_data() -> pd.DataFrame:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    if BOOTSTRAP_CSV.exists():
        return pd.read_csv(BOOTSTRAP_CSV)

    rng = np.random.default_rng(42)
    rows = []
    start_date = datetime(2026, 10, 1)
    dishes = [
        ("Butter Chicken", "CURRIES", 280, 14),
        ("Paneer Tikka", "STARTERS", 240, 12),
        ("Dal Makhani", "DAL", 240, 10),
        ("Hyderabadi Chicken Biryani", "RICE & BIRYANI", 330, 16),
        ("Butter Garlic Naan", "TANDOOR & BREADS", 85, 6),
        ("Mango Lassi", "BEVERAGES", 140, 4),
        ("Matka Malai Kulfi", "ICE_CREAM", 145, 3),
        ("Warm Gulab Jamun", "DESSERTS", 130, 5),
    ]
    for day_offset in range(60):
        dt = start_date + timedelta(days=day_offset)
        is_weekend = dt.weekday() >= 4
        mult = 1.4 if is_weekend else 1.0
        for name, cat, price, prep in dishes:
            qty = max(2, int(rng.poisson(12 * mult)))
            rows.append(
                {
                    "date": dt.strftime("%Y-%m-%d"),
                    "day_of_week": dt.weekday(),
                    "is_weekend": int(is_weekend),
                    "dish_name": name,
                    "category": cat,
                    "qty_sold": qty,
                    "price": price,
                    "base_prep_mins": prep,
                    "actual_prep_mins": max(3, prep + int(rng.normal(2 if is_weekend else 0, 2))),
                    "is_synthetic": True,
                }
            )
    df = pd.DataFrame(rows)
    df.to_csv(BOOTSTRAP_CSV, index=False)
    return df
