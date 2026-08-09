"""Incident priority scoring."""

PRIORITY_WEIGHTS = {
    "critical": 1.0,
    "high": 0.8,
    "medium": 0.5,
    "low": 0.2,
}


def score_incident(department: str, urgency: str, ticket_count: int) -> dict:
    """Compute a score_total and components for an incident.

    Returns dict with score_total in 0..100 and score_components breakdown.
    """
    urgency_component = PRIORITY_WEIGHTS.get(urgency, 0.5) * 40  # 0..40
    frequency_component = min(ticket_count / 5, 1.0) * 30  # 0..30
    dept_component = _dept_base(department) * 30  # 0..30

    score_total = round(urgency_component + frequency_component + dept_component, 2)

    return {
        "score_total": score_total,
        "score_components": {
            "urgency": round(urgency_component, 2),
            "frequency": round(frequency_component, 2),
            "department": round(dept_component, 2),
        },
    }


def _dept_base(dept: str) -> float:
    """Base severity weight per department (0..1)."""
    weights = {
        "water": 0.9,
        "electricity": 0.9,
        "traffic": 0.8,
        "sanitation": 0.7,
        "garbage": 0.6,
        "roads": 0.7,
        "other": 0.4,
    }
    return weights.get(dept.lower().strip(), 0.4)
