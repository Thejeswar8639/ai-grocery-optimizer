from sqlalchemy.orm import Session
from .models import User, Receipt, Item
from sqlalchemy.exc import IntegrityError
from app.core.security import hash_password

def create_user(db: Session, email: str, password: str):
    hashed_pw = hash_password(password)

    user = User(
        email=email,
        hashed_password=hashed_pw,
        role="user"
    )

    db.add(user)
    try:
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        return {"error": "Email already exists"}


def create_receipt(db: Session, user_id: int, date):
    receipt = Receipt(user_id=user_id, date=date)
    db.add(receipt)
    db.commit()
    db.refresh(receipt)
    return receipt


def create_item(db: Session, receipt_id: int, item_name: str, category: str, price: float):
    item = Item(
        receipt_id=receipt_id,
        item_name=item_name,
        category=category,
        price=price
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

from sqlalchemy import func
from .models import Receipt, Item


def get_user_total_spending(db: Session, user_id: int):
    total = (
        db.query(func.sum(Item.price))
        .join(Receipt, Receipt.id == Item.receipt_id)
        .filter(Receipt.user_id == user_id)
        .scalar()
    )

    return {
        "user_id": user_id,
        "total_spending": float(total) if total else 0
    }

from sqlalchemy import func
from .models import Receipt, Item


def get_user_category_breakdown(db: Session, user_id: int):
    results = (
        db.query(
            Item.category,
            func.sum(Item.price).label("total")
        )
        .join(Receipt, Receipt.id == Item.receipt_id)
        .filter(Receipt.user_id == user_id)
        .group_by(Item.category)
        .all()
    )

    return {
        "user_id": user_id,
        "categories": [
            {"category": r[0], "total": float(r[1])}
            for r in results
        ]
    }

from sqlalchemy import func
from sqlalchemy.sql import extract
from .models import Receipt, Item


def get_user_monthly_spending(db: Session, user_id: int):
    results = (
        db.query(
            extract("year", Receipt.date).label("year"),
            extract("month", Receipt.date).label("month"),
            func.sum(Item.price).label("total")
        )
        .join(Receipt, Receipt.id == Item.receipt_id)
        .filter(Receipt.user_id == user_id)
        .group_by("year", "month")
        .order_by("year", "month")
        .all()
    )

    return {
        "user_id": user_id,
        "monthly_spending": [
            {
                "month": f"{int(r.year)}-{int(r.month):02d}",
                "total": float(r.total)
            }
            for r in results
        ]
    }

def user_exists(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first() is not None

