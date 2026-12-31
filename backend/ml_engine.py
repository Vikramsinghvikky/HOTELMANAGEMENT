import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import LinearRegression


class SmartDineMLEngine:
    def __init__(self):
        # 1. Fit IsolationForest on synthetic normal restaurant order patterns
        # Features: [total_qty, unique_items, seconds_since_last_batch, gps_distance_meters]
        rng = np.random.default_rng(42)
        normal_orders = np.column_stack([
            rng.integers(1, 10, size=200),       # total_qty: 1-9 items
            rng.integers(1, 7, size=200),        # unique_items: 1-6
            rng.integers(120, 1800, size=200),   # seconds_since_last_batch: 2-30 mins
            rng.uniform(0, 60, size=200),        # gps_distance_meters: 0-60m
        ])
        self.anomaly_model = IsolationForest(contamination=0.05, random_state=42)
        self.anomaly_model.fit(normal_orders)

        # 2. Fit LinearRegression for Kitchen Wait-Time Predictor
        # Features: [active_station_orders, sum_base_prep_mins, hour_of_day]
        X_wait = np.array([
            [0, 10, 12],
            [2, 15, 13],
            [5, 25, 20],
            [8, 35, 21],
            [1, 8, 16],
            [4, 20, 19],
            [10, 40, 20],
            [3, 12, 14],
        ])
        y_wait = np.array([8, 12, 20, 28, 7, 16, 34, 11])
        self.wait_model = LinearRegression()
        self.wait_model.fit(X_wait, y_wait)

    def score_order(
        self,
        total_qty: int,
        unique_items: int,
        seconds_since_last_batch: float,
        gps_distance_meters: float,
    ) -> tuple[float, bool]:
        X = np.array([[total_qty, unique_items, seconds_since_last_batch, gps_distance_meters]])
        pred = self.anomaly_model.predict(X)[0]  # 1 = normal, -1 = anomaly
        raw_score = float(self.anomaly_model.decision_function(X)[0])
        # Convert decision_function into a 0.0 - 1.0 risk score (higher = riskier)
        risk_score = round(float(np.clip(0.5 - raw_score, 0.0, 1.0)), 3)
        is_flagged_prank = bool(pred == -1 or total_qty > 25 or gps_distance_meters > 150)
        return risk_score, is_flagged_prank

    def predict_wait_time(
        self,
        active_station_orders: int,
        sum_base_prep_mins: int,
        hour_of_day: int,
    ) -> int:
        X = np.array([[active_station_orders, sum_base_prep_mins, hour_of_day]])
        est = int(round(float(self.wait_model.predict(X)[0])))
        return max(5, min(est, 45))


ml_engine = SmartDineMLEngine()
