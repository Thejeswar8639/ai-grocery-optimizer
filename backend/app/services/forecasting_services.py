from sqlalchemy.orm import Session
from app.database.models import User, Receipt, Item
from sqlalchemy.exc import IntegrityError
from app.database.crud import user_exists,get_user_monthly_spending
from sqlalchemy import func
from sqlalchemy.sql import extract
import statistics

def get_spending_forecast(db: Session, user_id: int):
    if not user_exists(db, user_id):
        return None

    monthly_data = get_user_monthly_spending(db, user_id)["monthly_spending"]

    if len(monthly_data) < 2:
        return {
            "user_id": user_id,
            "message": "Not enough data to forecast",
            "predicted_next_month_spending": None
        }


    y = [m["total"] for m in monthly_data]
    n = len(y)

    x = list(range(1, n + 1))

    sum_x = sum(x)
    sum_y = sum(y)
    sum_xy = sum(x[i] * y[i] for i in range(n))
    sum_x2 = sum(xi * xi for xi in x)

    denominator = (n * sum_x2 - sum_x ** 2)

    if denominator == 0:
        return {
            "user_id": user_id,
            "message": "Cannot compute forecast",
            "predicted_next_month_spending": None
        }

    m = (n * sum_xy - sum_x * sum_y) / denominator
    c = (sum_y - m * sum_x) / n

    regression_prediction = m * (n + 1) + c

    last_month_value = y[-1]

    # Hybrid weighting
    if n < 4:
        # More smoothing for small data
        final_prediction = (0.4 * regression_prediction) + (0.6 * last_month_value)
    else:
        final_prediction = (0.6 * regression_prediction) + (0.4 * last_month_value)

    if m > 0:
        trend = "Increasing"
    elif m < 0:
        trend = "Decreasing"
    else:
        trend = "Stable"

    return {
        "user_id": user_id,
        "predicted_next_month_spending": round(final_prediction, 2),
        "trend": trend,
        "data_points_used": n
    }

def get_forecast_deviation(db: Session, user_id: int):
    if not user_exists(db, user_id):
        return None

    monthly_data = get_user_monthly_spending(db, user_id)["monthly_spending"]

    if len(monthly_data) < 3:
        return {
            "user_id": user_id,
            "month_evaluated": "",
            "predicted_spending": 0.0,
            "actual_spending": 0.0,
            "deviation_percentage": 0.0,
            "severity": "Insufficient Data"
        }
    totals = [m["total"] for m in monthly_data]
    months = [m["month"] for m in monthly_data]

    historical = totals[:-1]
    actual = totals[-1]
    target_month = months[-1]

    n = len(historical)
    x = list(range(1, n + 1))
    y = historical

    sum_x = sum(x)
    sum_y = sum(y)
    sum_xy = sum(x[i] * y[i] for i in range(n))
    sum_x2 = sum(xi * xi for xi in x)

    denominator = (n * sum_x2 - sum_x ** 2)

    if denominator == 0:
        return {
            "user_id": user_id,
            "month_evaluated": "",
            "predicted_spending": 0.0,
            "actual_spending": 0.0,
            "deviation_percentage": 0.0,
            "severity": "Computation Error"
        }

    # --- regression ---
    m = (n * sum_xy - sum_x * sum_y) / denominator
    c = (sum_y - m * sum_x) / n
    regression_prediction = m * (n + 1) + c

    # --- median smoothing ---
    median_value = statistics.median(historical)

    predicted = (0.5 * regression_prediction) + (0.5 * median_value)

    # --- clamp to ±50% of last month ---
    last_month_value = historical[-1]
    upper_limit = last_month_value * 1.5
    lower_limit = last_month_value * 0.5

    predicted = max(lower_limit, min(predicted, upper_limit))

    if predicted == 0:
        return {
            "user_id": user_id,
            "month_evaluated": "",
            "predicted_spending": 0.0,
            "actual_spending": 0.0,
            "deviation_percentage": 0.0,
            "severity": "Prediction is zero, cannot compute deviation"
           }

    deviation_percent = ((actual - predicted) / predicted) * 100

    if abs(deviation_percent) > 40:
        severity = "Severe"
    elif abs(deviation_percent) > 20:
        severity = "Warning"
    else:
        severity = "Normal"

    return {
        "user_id": user_id,
        "month_evaluated": target_month,
        "predicted_spending": round(predicted, 2),
        "actual_spending": actual,
        "deviation_percentage": round(deviation_percent, 2),
        "severity": severity
    }
