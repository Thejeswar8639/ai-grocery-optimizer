from sqlalchemy.orm import Session
from app.database.models import User, Receipt, Item
from sqlalchemy.exc import IntegrityError
from app.database.crud import user_exists,get_user_monthly_spending
from sqlalchemy import func
from sqlalchemy.sql import extract
import math,logging

logger = logging.getLogger(__name__)
ESSENTIAL_CATEGORIES = {
    "grocery",
    "vegetables",
    "milk",
    "fruits",
    "meat",
    "rent",
    "electricity",
    "water",
    "medicine"
}

def get_user_anomaly_report(db: Session, user_id: int):
    if not user_exists(db, user_id):
        return None

    monthly_data = get_user_monthly_spending(db, user_id)["monthly_spending"]

    if len(monthly_data) < 3:
        return {
            "user_id": user_id,
            "mean_spending": 0.0,
            "standard_deviation": 0.0,
            "anomalies": []
        }

    values = [m["total"] for m in monthly_data]
    months = [m["month"] for m in monthly_data]

    n = len(values)

    mean = sum(values) / n

    variance = sum((v - mean) ** 2 for v in values) / n
    std_dev = math.sqrt(variance)

    if std_dev == 0:
        return {
            "user_id": user_id,
            "mean_spending": round(mean, 2),
            "standard_deviation": 0.0,
            "anomalies": []
        }

    anomalies = []

    for i in range(n):
        z_score = (values[i] - mean) / std_dev

        if abs(z_score) > 2:
            severity = "High"
        elif abs(z_score) > 1.5:
            severity = "Moderate"
        else:
            continue

        anomalies.append({
            "month": months[i],
            "total_spending": values[i],
            "z_score": round(z_score, 2),
            "severity": severity
        })

    return {
        "user_id": user_id,
        "mean_spending": round(mean, 2),
        "standard_deviation": round(std_dev, 2),
        "anomalies": anomalies
    }

def get_category_anomaly_report(db: Session, user_id: int):
    if not user_exists(db, user_id):
        return None

    from collections import defaultdict
    import math

    results = (
        db.query(
            Item.category,
            func.to_char(Receipt.date, "YYYY-MM").label("month"),
            func.sum(Item.price).label("total")
        )
        .join(Receipt, Receipt.id == Item.receipt_id)
        .filter(Receipt.user_id == user_id)
        .group_by(Item.category, "month")
        .order_by("month")
        .all()
    )

    if not results:
        return {
            "user_id": user_id,
            "message": "No data found",
            "anomalies": []
        }

    category_data = defaultdict(list)

    for category, month, total in results:
        category_data[category].append({
            "month": month,
            "total": float(total)
        })

    anomalies = []

    for category, entries in category_data.items():

        if len(entries) < 3:
            continue

        values = [e["total"] for e in entries]
        months = [e["month"] for e in entries]

        n = len(values)
        mean = sum(values) / n
        variance = sum((v - mean) ** 2 for v in values) / n
        std_dev = math.sqrt(variance)

        if std_dev == 0:
            continue

        for i in range(n):

            normalized_category = category.strip().lower()

            if normalized_category in ESSENTIAL_CATEGORIES:
                continue

            z_score = (values[i] - mean) / std_dev

            if abs(z_score) > 2:
                severity = "High"
            elif abs(z_score) > 1.5:
                severity = "Moderate"
            else:
                continue
            
            if severity=="High":
                logger.warning(
    f"High anomaly detected for user {user_id} in month {months[i]}"
)
            anomalies.append({
                "category": category,
                "month": months[i],
                "category_spending": values[i],
                "z_score": round(z_score, 2),
                "severity": severity
            })

    return {
        "user_id": user_id,
        "category_anomalies": anomalies
    }
