from sqlalchemy.orm import Session
from app.database.models import User, Receipt, Item
from sqlalchemy.exc import IntegrityError
from app.database.crud import user_exists,get_user_monthly_spending
from sqlalchemy import func
from sqlalchemy.sql import extract
from .forecasting_services import get_forecast_deviation
from .anamoly_services import get_user_anomaly_report,get_category_anomaly_report
import logging

logger = logging.getLogger(__name__)


def get_user_risk_dashboard(db: Session, user_id: int):
    if not user_exists(db, user_id):
        return None

    # --- Financial Score ---
    financial = get_financial_score(db, user_id)
    financial_level = financial["risk_level"]

    financial_map = {
        "Low": 0,
        "Moderate": 1,
        "High": 2,
        "Critical": 3
    }

    financial_risk = financial_map.get(financial_level, 0)

    # --- Forecast Deviation ---
    deviation = get_forecast_deviation(db, user_id)
    deviation_level = deviation.get("severity", "Normal")

    deviation_map = {
        "Normal": 0,
        "Warning": 1,
        "Severe": 2
    }

    deviation_risk = deviation_map.get(deviation_level, 0)

    # --- Monthly Anomaly ---
    monthly_anomaly = get_user_anomaly_report(db, user_id)
    monthly_flag = 1 if monthly_anomaly.get("anomalies") else 0

    # --- Category Anomaly ---
    category_anomaly = get_category_anomaly_report(db, user_id)
    category_flag = 1 if category_anomaly.get("category_anomalies") else 0

    total_risk_score = (
        financial_risk
        + deviation_risk
        + monthly_flag
        + category_flag
    )

    if total_risk_score <= 1:
        consolidated = "Low"
    elif total_risk_score <= 3:
        consolidated = "Moderate"
    elif total_risk_score <= 5:
        consolidated = "High"
    else:
        consolidated = "Critical"

    if consolidated in ["High", "Critical"]:
        logger.warning(
            f"High risk detected for user {user_id} - Risk Level: {consolidated}"
        )
    
    return {
        "user_id": user_id,
        "financial_risk_level": financial_level,
        "forecast_deviation_level": deviation_level,
        "monthly_anomaly_detected": bool(monthly_flag),
        "category_anomaly_detected": bool(category_flag),
        "consolidated_risk_level": consolidated,
        "internal_risk_score": total_risk_score
    }


def get_financial_score(db: Session, user_id: int):
    if not user_exists(db, user_id):
        return None

    # Total spending
    total = (
        db.query(func.sum(Item.price))
        .join(Receipt, Receipt.id == Item.receipt_id)
        .filter(Receipt.user_id == user_id)
        .scalar()
    )

    total = float(total) if total else 0

    if total == 0:
        return {
            "user_id": user_id,
            "financial_health_score": 100,
            "risk_level": "Low",
            "metrics": {}
        }

    # Category totals
    categories = (
        db.query(
            Item.category,
            func.sum(Item.price).label("total")
        )
        .join(Receipt, Receipt.id == Item.receipt_id)
        .filter(Receipt.user_id == user_id)
        .group_by(Item.category)
        .all()
    )

    # Largest category %
    largest_percentage = 0
    discretionary_total = 0

    essential_categories = ["grocery", "vegetables", "milk"]

    for category, cat_total in categories:
        cat_total = float(cat_total)
        percentage = (cat_total / total) * 100

        if percentage > largest_percentage:
            largest_percentage = percentage

        if category.lower() not in essential_categories:
            discretionary_total += cat_total

    category_balance_score = max(0, 100 - largest_percentage)

    discretionary_percentage = (discretionary_total / total) * 100
    discretionary_risk_score = max(0, 100 - discretionary_percentage)

    # Monthly stability
    monthly = get_user_monthly_spending(db, user_id)["monthly_spending"]

    if len(monthly) <= 1:
        stability_score = 80
    else:
        values = [m["total"] for m in monthly]
        max_val = max(values)
        min_val = min(values)
        if max_val == 0:
            stability_score = 100
        else:
            diff_percent = ((max_val - min_val) / max_val) * 100
            stability_score = max(0, 100 - diff_percent)

    final_score = round(
        (0.4 * category_balance_score) +
        (0.4 * discretionary_risk_score) +
        (0.2 * stability_score)
    )

    if final_score >= 85:
        risk = "Low"
    elif final_score >= 65:
        risk = "Moderate"
    elif final_score >= 45:
        risk = "High"
    else:
        risk = "Critical"

    return {
        "user_id": user_id,
        "financial_health_score": final_score,
        "risk_level": risk,
        "metrics": {
            "category_balance_score": round(category_balance_score, 2),
            "discretionary_risk_score": round(discretionary_risk_score, 2),
            "spending_stability_score": round(stability_score, 2)
        }
    }
