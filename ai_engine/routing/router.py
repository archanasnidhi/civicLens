# routing/router.py
# Maps issue type → correct government department

ROUTING_RULES = {
    "Pothole":             {"dept": "PWD — Public Works Department",      "icon": "🏗️", "dept_key": "PWD"},
    "Damaged Road":        {"dept": "PWD — Public Works Department",      "icon": "🏗️", "dept_key": "PWD"},
    "Broken Footpath":     {"dept": "PWD — Public Works Department",      "icon": "🏗️", "dept_key": "PWD"},
    "Broken Streetlight":  {"dept": "BESCOM — Electricity Board",         "icon": "⚡", "dept_key": "BESCOM"},
    "Electrical Hazard":   {"dept": "BESCOM — Electricity Board",         "icon": "⚡", "dept_key": "BESCOM"},
    "Garbage Dumping":     {"dept": "BBMP Sanitation Department",         "icon": "🗑️", "dept_key": "BBMP"},
    "Open Drain":          {"dept": "BBMP Sanitation Department",         "icon": "🗑️", "dept_key": "BBMP"},
    "Waterlogging":        {"dept": "Storm Water Drain Department",       "icon": "🌊", "dept_key": "SWD"},
    "Open Manhole":        {"dept": "BBMP Sanitation Department",         "icon": "⚠️", "dept_key": "BBMP"},
    "Damaged Signboard":   {"dept": "Traffic Police Department",          "icon": "🚦", "dept_key": "Traffic"},
    "Graffiti":            {"dept": "BBMP Beautification Cell",           "icon": "🎨", "dept_key": "BBMP"},
    "Broken Public Bench": {"dept": "BBMP Parks Department",              "icon": "🌳", "dept_key": "BBMP"},
}

DEFAULT_ROUTE = {"dept": "PWD — Public Works Department", "icon": "🏗️", "dept_key": "PWD"}

def route_issue(issue_type: str) -> dict:
    """
    Given a classified issue type, return the correct department.
    """
    return ROUTING_RULES.get(issue_type, DEFAULT_ROUTE)

def get_deadline_hours(severity_score: float) -> int:
    if severity_score >= 8:
        return 48
    elif severity_score >= 5:
        return 168   # 7 days
    else:
        return 720   # 30 days

def get_priority_label(severity_score: float) -> str:
    if severity_score >= 8:
        return "CRITICAL"
    elif severity_score >= 5:
        return "HIGH"
    return "LOW"