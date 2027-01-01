import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from ai.bootstrap_data import ensure_bootstrap_data

FESTIVAL_FILE = Path(__file__).resolve().parent.parent / "data" / "festival_calendar_in.json"


def _load_festivals() -> dict:
    if FESTIVAL_FILE.exists():
        return json.loads(FESTIVAL_FILE.read_text(encoding="utf-8"))
    return {}


def forecast_demand(days: int = 7) -> dict:
    df = ensure_bootstrap_data()
    festivals = _load_festivals()
    dish_means = df.groupby(["dish_name", "category"])["qty_sold"].mean().reset_index()

    today = datetime.now(timezone.utc).date()
    daily_totals = []
    tomorrow_prep = []

    for offset in range(1, days + 1):
        d = today + timedelta(days=offset)
        d_str = d.strftime("%Y-%m-%d")
        is_weekend = d.weekday() >= 4
        fest = festivals.get(d_str)
        mult = fest["multiplier"] if fest else (1.35 if is_weekend else 1.0)
        day_total = 0

        for _, row in dish_means.iterrows():
            pred = max(1, int(round(row["qty_sold"] * mult)))
            buffer_qty = max(1, int(round(pred * 0.12)))
            day_total += pred
            if offset == 1:
                tomorrow_prep.append(
                    {
                        "dish_name": row["dish_name"],
                        "category": row["category"],
                        "predicted_qty": pred,
                        "prep_buffer": buffer_qty,
                        "total_to_prep": pred + buffer_qty,
                        "boost_tag": fest["name"] if fest else ("Weekend" if is_weekend else "Weekday"),
                    }
                )

        daily_totals.append(
            {
                "date": d_str,
                "day": d.strftime("%a"),
                "predicted_total_qty": day_total,
                "boost_tag": fest["name"] if fest else ("Weekend" if is_weekend else "Normal"),
            }
        )

    return {
        "is_bootstrap": True,
        "days": days,
        "tomorrow_prep": tomorrow_prep,
        "daily_totals": daily_totals,
    }
