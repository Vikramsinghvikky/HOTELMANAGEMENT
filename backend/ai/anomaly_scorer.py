from typing import List


def score_order_anomaly(
    items: List[dict],
    seconds_since_last_batch: float = 600.0,
    gps_distance_meters: float = 15.0,
) -> dict:
    total_qty = sum(int(i.get("qty", 1)) for i in items)
    total_value = sum(float(i.get("price", 0)) * int(i.get("qty", 1)) for i in items)
    max_single_qty = max((int(i.get("qty", 1)) for i in items), default=1)

    score = 0.0
    reasons = []

    if total_value > 3500:
        score += 35.0
        reasons.append(f"Order value ₹{int(total_value)} exceeds normal table average")
    if max_single_qty >= 8:
        score += 35.0
        reasons.append(f"High single-item quantity ({max_single_qty}×)")
    if total_qty >= 15:
        score += 20.0
        reasons.append(f"Large total item count ({total_qty} items)")
    if seconds_since_last_batch < 90:
        score += 25.0
        reasons.append(f"Rapid repeat submission ({int(seconds_since_last_batch)}s since last batch)")
    if gps_distance_meters > 65:
        score += 15.0
        reasons.append(f"Borderline GPS distance ({int(gps_distance_meters)}m)")

    score = min(100.0, round(score, 1))
    level = "HIGH" if score >= 55 else ("MEDIUM" if score >= 30 else "LOW")
    return {
        "anomaly_score": score,
        "anomaly_level": level,
        "reasons": reasons,
        "needs_waiter_verification": score >= 55,
    }
