from sqlalchemy.orm import Session
from app.database.models import User, Receipt, Item
from sqlalchemy.exc import IntegrityError
from app.database.crud import user_exists
from sqlalchemy import func
from sqlalchemy.sql import extract

def get_budget_suggestions(db: Session, user_id: int):
    if not user_exists(db, user_id):
        return None

    # Get total spending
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
            "suggestions": []
        }

    # Get category breakdown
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

    suggestions = []

    for category, cat_total in categories:
        cat_total = float(cat_total)
        percentage = (cat_total / total) * 100

        essential_categories = ["grocery", "vegetables", "milk"]

        if (percentage > 25 and cat_total > 300 and category.lower() not in essential_categories):
            suggestions.append({
                "category": category,
                "current_spending": cat_total,
                "suggested_limit": round(cat_total * 0.75, 2),
                "percentage_of_total": round(percentage, 2),
                "reason": "High discretionary spending"
            })

    return {
        "user_id": user_id,
        "total_spending": total,
        "suggestions": suggestions
    }



