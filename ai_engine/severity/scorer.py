import httpx
from datetime import datetime

# Severity base scores per issue type
BASE_SEVERITY = {
    "Open Manhole":        9.5,
    "Waterlogging":        8.5,
    "Pothole":             7.5,
    "Damaged Road":        7.0,
    "Broken Streetlight":  6.0,
    "Garbage Dumping":     5.0,
    "Broken Footpath":     4.5,
    "Damaged Signboard":   3.5,
    "Graffiti":            2.0,
    "Broken Public Bench": 2.0,
}

# Issue types that get boosted by rain/weather
WEATHER_SENSITIVE = ["Pothole", "Waterlogging", "Damaged Road", "Open Manhole"]

# Issue types that are worse at night
NIGHT_SENSITIVE = ["Broken Streetlight", "Open Manhole", "Pothole"]


def calculate_severity(issue_type: str, lat: float, lng: float) -> dict:
    """
    Calculate severity score 1-10 based on multiple factors.
    Returns: { severity_score, danger_score, factors }
    """
    base = BASE_SEVERITY.get(issue_type, 5.0)
    factors = {}
    total_boost = 0.0

    # Factor 1: Time of day
    hour = datetime.utcnow().hour + 5  # IST offset
    is_night = hour < 6 or hour > 20
    if is_night and issue_type in NIGHT_SENSITIVE:
        boost = 1.0
        total_boost += boost
        factors["night_time"] = f"+{boost} (reported at night)"

    # Factor 2: Weather from OpenWeatherMap
    weather_boost = get_weather_boost(lat, lng, issue_type)
    if weather_boost > 0:
        total_boost += weather_boost
        factors["weather"] = f"+{weather_boost} (rain forecast)"

    # Factor 3: High traffic area (simplified — use proximity to known zones)
    if 12.95 <= lat <= 12.99 and 77.58 <= lng <= 77.62:
        boost = 0.5
        total_boost += boost
        factors["high_traffic_zone"] = f"+{boost} (central Bengaluru)"

    severity_score = min(base + total_boost, 10.0)
    danger_score = round(severity_score * 0.95 + (0.5 if total_boost > 1 else 0), 1)

    return {
        "severity_score": round(severity_score, 1),
        "danger_score": min(round(danger_score, 1), 10.0),
        "base_score": base,
        "boosts": total_boost,
        "factors": factors,
    }


def get_weather_boost(lat: float, lng: float, issue_type: str) -> float:
    """Get weather-based severity boost from OpenWeatherMap."""
    if issue_type not in WEATHER_SENSITIVE:
        return 0.0
    try:
        import os
        api_key = os.getenv("OPENWEATHER_API_KEY", "")
        if not api_key:
            return 0.0
        url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lng}&appid={api_key}&cnt=8"
        resp = httpx.get(url, timeout=5)
        data = resp.json()
        for item in data.get("list", []):
            weather_id = item.get("weather", [{}])[0].get("id", 0)
            # Rain codes: 200-531
            if 200 <= weather_id <= 531:
                if issue_type == "Waterlogging":
                    return 1.5
                return 1.0
        return 0.0
    except Exception as e:
        print(f"Weather API error: {e}")
        return 0.0


if __name__ == "__main__":
    result = calculate_severity("Pothole", 12.9716, 77.5946)
    print(f"Severity: {result['severity_score']}/10")
    print(f"Factors: {result['factors']}")