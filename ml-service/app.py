from fastapi import FastAPI
from pydantic import BaseModel
from typing import Optional
import random
import numpy as np

app = FastAPI(title="Insurly ML Service - Phase 3")

# ─── MODELS ──────────────────────────────────────────────────────────────────

class WorkerData(BaseModel):
    zone: str
    city: str
    earnings: int
    tenure_months: int

class ClaimData(BaseModel):
    user_id: int
    claimed_lat: float
    claimed_lng: float
    ip_lat: float
    ip_lng: float
    zone: str
    is_active_on_platform: bool

class FraudAdvancedData(BaseModel):
    user_id: int
    claimed_lat: float
    claimed_lng: float
    ip_lat: float
    ip_lng: float
    zone: str
    is_active_on_platform: bool
    weather_claimed_mm: Optional[float] = None
    imd_actual_mm: Optional[float] = None
    claims_last_7_days: Optional[int] = 0
    device_fingerprint_match: Optional[bool] = True

class WeatherData(BaseModel):
    city: str
    zone: str

# ─── HELPERS ─────────────────────────────────────────────────────────────────

def haversine_distance(lat1, lon1, lat2, lon2):
    """Compute approximate distance in km between two GPS coords."""
    R = 6371
    dlat = np.radians(lat2 - lat1)
    dlon = np.radians(lon2 - lon1)
    a = np.sin(dlat/2)**2 + np.cos(np.radians(lat1)) * np.cos(np.radians(lat2)) * np.sin(dlon/2)**2
    return R * 2 * np.arcsin(np.sqrt(a))

HIGH_RISK_ZONES = ['Andheri', 'Indiranagar', 'Gurgaon', 'Kurnool', 'Banjara Hills']

# ─── ENDPOINTS ───────────────────────────────────────────────────────────────

@app.post("/calculate_risk")
def calculate_risk(data: WorkerData):
    """Risk scoring + premium adjustment (mock Gradient Boosting model)."""
    base_score = 10
    if data.zone in HIGH_RISK_ZONES:
        base_score += 15
    if data.earnings < 3000:
        base_score += 5
    if data.tenure_months > 12:
        base_score -= 5

    final_score = max(0, min(100, base_score))
    adjustment = round((final_score - 10) * 1.5, 2)

    return {
        "risk_score": final_score,
        "premium_adjustment": adjustment,
        "zone_risk": "high" if data.zone in HIGH_RISK_ZONES else "standard",
        "model": "GradientBoosting_v2"
    }


@app.post("/fraud_score")
def fraud_score(data: ClaimData):
    """
    Phase 2 fraud detector: GPS triangulation + platform activity check.
    """
    if data.is_active_on_platform:
        return {
            "fraud_score": 100,
            "reason": "Worker actively completing orders during claimed disruption.",
            "action": "REJECT",
            "distance_km": 0.0
        }

    dist = haversine_distance(data.claimed_lat, data.claimed_lng, data.ip_lat, data.ip_lng)
    score = 0
    if dist > 2.0:
        score += 80
    score += random.randint(0, 20)
    score = min(score, 100)

    action = "APPROVE" if score < 50 else ("REVIEW" if score < 85 else "REJECT")

    return {
        "fraud_score": score,
        "distance_km": round(dist, 2),
        "action": action,
        "reason": f"GPS deviation: {round(dist,2)}km. Platform activity: None."
    }


@app.post("/fraud_score_advanced")
def fraud_score_advanced(data: FraudAdvancedData):
    """
    Phase 3 advanced fraud detector:
    1. Platform activity check
    2. GPS spoofing detection (haversine)
    3. Weather mismatch (IMD historical vs claimed)
    4. Claim velocity anomaly
    5. Device fingerprint trust
    """
    signals = {}
    score = 0

    # Signal 1: Platform activity
    if data.is_active_on_platform:
        return {
            "composite_score": 100, "action": "REJECT",
            "reason": "Active on platform during claimed disruption.",
            "signals": {"platform_active": True}
        }

    # Signal 2: GPS spoofing
    dist = haversine_distance(data.claimed_lat, data.claimed_lng, data.ip_lat, data.ip_lng)
    gps_score = min(80, int(dist * 20)) if dist > 2.0 else int(dist * 5)
    signals["gps_distance_km"] = round(dist, 2)
    signals["gps_score"] = gps_score
    score += gps_score

    # Signal 3: Weather mismatch
    weather_score = 0
    if data.weather_claimed_mm is not None and data.imd_actual_mm is not None:
        delta = abs(data.weather_claimed_mm - data.imd_actual_mm)
        if delta > 30:
            weather_score = 40
        elif delta > 10:
            weather_score = 20
        signals["weather_delta_mm"] = round(delta, 1)
        signals["weather_score"] = weather_score
        score += weather_score
    else:
        signals["weather_check"] = "skipped"

    # Signal 4: Claim velocity
    velocity_score = 0
    claims_count = data.claims_last_7_days or 0
    if claims_count > 5:
        velocity_score = 30
    elif claims_count > 3:
        velocity_score = 15
    signals["claims_last_7_days"] = claims_count
    signals["velocity_score"] = velocity_score
    score += velocity_score

    # Signal 5: Device fingerprint
    device_score = 0
    if data.device_fingerprint_match is False:
        device_score = 25
    signals["device_fingerprint_match"] = data.device_fingerprint_match
    signals["device_score"] = device_score
    score += device_score

    composite = min(100, score)
    action = "APPROVE" if composite < 50 else ("REVIEW" if composite < 85 else "REJECT")

    reason_parts = []
    if gps_score > 30: reason_parts.append(f"GPS deviation {round(dist,1)}km")
    if weather_score > 0: reason_parts.append(f"Weather delta {signals.get('weather_delta_mm',0)}mm")
    if velocity_score > 0: reason_parts.append(f"High claim velocity ({claims_count}/7d)")
    if device_score > 0: reason_parts.append("Device fingerprint mismatch")

    return {
        "composite_score": composite,
        "action": action,
        "reason": "; ".join(reason_parts) if reason_parts else "All signals clear.",
        "signals": signals,
        "model": "FraudNet_Phase3_v1"
    }


@app.post("/weather_risk")
def weather_risk(data: WeatherData):
    """
    Mock IMD weather risk forecast for next 7 days.
    In production: call api.imd.gov.in
    """
    city_risk = {
        'Mumbai': 65, 'Hyderabad': 51, 'Chennai': 19,
        'Bengaluru': 44, 'Kurnool': 78, 'Delhi': 33
    }
    prob = city_risk.get(data.city, 30)
    return {
        "city": data.city,
        "zone": data.zone,
        "rain_probability_7d": prob,
        "risk_level": "high" if prob > 60 else ("medium" if prob > 35 else "low"),
        "imd_advisory": "Heavy rain expected" if prob > 60 else "Normal conditions",
        "source": "IMD_mock_v1"
    }


@app.get("/health")
def health():
    return {"status": "ok", "phase": 3, "models": ["risk_scorer", "fraud_detector", "fraud_advanced", "weather_risk"]}
