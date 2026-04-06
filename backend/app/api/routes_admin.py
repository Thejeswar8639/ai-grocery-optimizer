from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.dependencies import require_admin
from app.database.db import SessionLocal
from app.services.risk_services import get_user_risk_dashboard
from app.database.crud import User
from app.services.anamoly_services import get_user_anomaly_report
from app.database.crud import get_user_total_spending

router = APIRouter(prefix="/admin", tags=["Admin"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/test-admin")
def admin_test(current_user = Depends(require_admin)):
    return {"message": "Admin access granted"}


@router.get("/high-risk-users")
def get_high_risk_users(
    db: Session = Depends(get_db),
    current_user = Depends(require_admin)
):
    users = db.query(User).all()

    risky_users = []

    for user in users:
        dashboard = get_user_risk_dashboard(db, user.id)

        if dashboard["consolidated_risk_level"] in ["High", "Critical"]:
            risky_users.append({
                "user_id": user.id,
                "email": user.email,
                "risk_level": dashboard["consolidated_risk_level"]
            })

    return {"high_risk_users": risky_users}


@router.get("/system-risk-distribution")
def system_risk_distribution(
    db: Session = Depends(get_db),
    current_user = Depends(require_admin)
):
    users = db.query(User).all()

    distribution = {
        "Low": 0,
        "Moderate": 0,
        "High": 0,
        "Critical": 0
    }

    for user in users:
        dashboard = get_user_risk_dashboard(db, user.id)

        level = dashboard["consolidated_risk_level"]
        distribution[level] += 1

    return {"risk_distribution": distribution}


@router.get("/anomaly-users")
def users_with_anomalies(
    db: Session = Depends(get_db),
    current_user = Depends(require_admin)
):
    users = db.query(User).all()

    anomaly_users = []

    for user in users:
        anomaly = get_user_anomaly_report(db, user.id)

        if anomaly["anomalies"]:
            anomaly_users.append({
                "user_id": user.id,
                "email": user.email,
                "anomaly_count": len(anomaly["anomalies"])
            })

    return {"users_with_anomalies": anomaly_users}


@router.get("/platform-overview")
def platform_overview(
    db: Session = Depends(get_db),
    current_user = Depends(require_admin)
):
    users = db.query(User).all()

    total_users = len(users)
    high_risk = 0
    anomaly_users = 0
    total_spending = 0

    risk_levels = {
        "Low": 0,
        "Moderate": 0,
        "High": 0,
        "Critical": 0
    }

    for user in users:

        dashboard = get_user_risk_dashboard(db, user.id)

        risk_level = dashboard["consolidated_risk_level"]
        risk_levels[risk_level] += 1

        if risk_level in ["High", "Critical"]:
            high_risk += 1

        anomaly = get_user_anomaly_report(db, user.id)

        if anomaly["anomalies"]:
            anomaly_users += 1

        spending = get_user_total_spending(db, user.id)
        total_spending += spending["total_spending"]

    average_spending = total_spending / total_users if total_users else 0

    most_common_risk = max(risk_levels, key=risk_levels.get)

    return {
        "total_users": total_users,
        "high_risk_users": high_risk,
        "users_with_anomalies": anomaly_users,
        "average_user_spending": round(average_spending, 2),
        "most_common_risk_level": most_common_risk
    }