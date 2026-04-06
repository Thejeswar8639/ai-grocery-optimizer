import random
from datetime import date
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.database.models import User, Receipt, Item


def seed():
    db: Session = SessionLocal()

    categories = [
        "Milk",
        "Vegetables",
        "Grocery",
        "Snacks",
        "Beverages",
        "Personal Care",
        "Cleaning",
        "Meat",
        "Fruits"
    ]

    for user_id in range(11, 16):

        # Create user
        user = User(email=f"user{user_id}@test.com")
        db.add(user)
        db.commit()
        db.refresh(user)

        months_to_generate = random.randint(3, 6)

        for month_index in range(months_to_generate):

            receipt = Receipt(
                user_id=user.id,
                date=date(2025, month_index + 1, random.randint(1, 28))
            )

            db.add(receipt)
            db.commit()
            db.refresh(receipt)

            items_count = random.randint(5, 10)

            for _ in range(items_count):
                category = random.choice(categories)

                # Realistic price ranges
                if category in ["Milk"]:
                    price = random.randint(40, 70)
                elif category in ["Vegetables", "Fruits"]:
                    price = random.randint(50, 200)
                elif category in ["Grocery"]:
                    price = random.randint(200, 600)
                elif category in ["Snacks", "Beverages"]:
                    price = random.randint(30, 300)
                else:
                    price = random.randint(100, 500)

                item = Item(
                    receipt_id=receipt.id,
                    item_name=f"{category}_item",
                    category=category,
                    price=price
                )

                db.add(item)

            db.commit()

    db.close()
    print("Seed data inserted successfully.")


if __name__ == "__main__":
    seed()