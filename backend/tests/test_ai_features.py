from fastapi.testclient import TestClient
import main
from ai.anomaly_scorer import score_order_anomaly
from ai.demand_forecaster import forecast_demand

client = TestClient(main.app)


def test_ai_menu_chat_rule_fallback():
    r = client.post(
        "/api/ai/menu-chat",
        json={"message": "less spicy veg under 300", "language": "en", "diet_mode": "VEG"},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["mode"] in ("llm", "rule_fallback")
    assert isinstance(data["suggested_dishes"], list)


def test_ai_thali_builder():
    r = client.post(
        "/api/ai/thali-builder",
        json={"headcount": 2, "diet_mode": "VEG", "spice_level": "MEDIUM", "target_budget": 800},
    )
    assert r.status_code == 200
    data = r.json()
    assert len(data["items"]) > 0
    assert data["estimated_total"] > 0


def test_ai_pairings_and_allergy():
    r = client.get("/api/ai/pairings?items=1&diet_mode=VEG")
    assert r.status_code == 200
    assert "pairings" in r.json()

    r2 = client.post(
        "/api/ai/allergy-check",
        json={"restrictions": ["dairy"], "free_text": "no peanut", "item_ids": []},
    )
    assert r2.status_code == 200
    assert "dairy" in r2.json()["restrictions"]


def test_ai_eta_awaiting_waiter():
    r = client.get("/api/ai/eta/table/4")
    assert r.status_code == 200
    assert "eta_status" in r.json()


def test_demand_forecast_and_anomaly_scorer():
    f = forecast_demand(7)
    assert len(f["daily_totals"]) == 7
    assert len(f["tomorrow_prep"]) > 0

    anom = score_order_anomaly(
        [{"name": "Mango Lassi", "qty": 15, "price": 300}],
        seconds_since_last_batch=30,
        gps_distance_meters=70,
    )
    assert anom["needs_waiter_verification"] is True
    assert anom["anomaly_score"] >= 55
