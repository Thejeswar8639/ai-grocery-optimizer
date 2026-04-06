from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from datetime import date
from pydantic import BaseModel
from app.schemas.responses import UserTotalResponse,MonthlySpendingResponse,CategoryBreakdownResponse
from app.database.db import SessionLocal
from app.database import crud
from app.core.dependencies import get_current_user
from app.services.ocr_services import extract_receipt_data
import datetime
from app.services.tesserect_services import extract_text_from_receipt
from app.services.parsing_services import parse_receipt_text
from app.services.ocr_services import extract_receipt_data

router = APIRouter()


class UserCreate(BaseModel):
    email: str
    password: str


class ReceiptCreate(BaseModel):
    user_id: int
    receipt_date: date


class ItemCreate(BaseModel):
    receipt_id: int
    item_name: str
    category: str
    price: float



def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()



@router.post("/create-user")
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    return crud.create_user(db, user.email,user.password)


@router.post("/create-receipt")
def create_receipt(receipt: ReceiptCreate, db: Session = Depends(get_db)):
    return crud.create_receipt(db, receipt.user_id, receipt.receipt_date)


@router.post("/add-item")
def add_item(item: ItemCreate, db: Session = Depends(get_db)):
    return crud.create_item(
        db,
        item.receipt_id,
        item.item_name,
        item.category,
        item.price
    )
@router.get("/user-total", response_model=UserTotalResponse)
def user_total(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return crud.get_user_total_spending(db, current_user.id)

@router.get("/user-category-breakdown", response_model=CategoryBreakdownResponse)
def user_category_breakdown(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return crud.get_user_category_breakdown(db, current_user.id)

@router.get("/user-monthly-spending", response_model=MonthlySpendingResponse)
def user_monthly_spending(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return crud.get_user_monthly_spending(db, current_user.id)

@router.post("/upload-receipt")
async def upload_receipt(
    file: UploadFile = File(...),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        content = await file.read()

        # STEP 1 — Try Tesseract OCR
        text = extract_text_from_receipt(content)

        # STEP 2 — Parse items from text
        parsed_items = parse_receipt_text(text)

        # STEP 3 — Decide OCR source
        if len(parsed_items) >= 2:
            extracted_data = {
                "date": str(datetime.date.today()),
                "items": parsed_items
            }
        else:
            # Fallback to Gemini OCR
            extracted_data = extract_receipt_data(content)

        if "error" in extracted_data and extracted_data["error"]:
            raise HTTPException(
                status_code=500,
                detail=f"OCR Failed: {extracted_data['error']}"
            )

        # Parse date safely
        receipt_date_str = extracted_data.get("date")

        if not receipt_date_str:
            receipt_date_str = str(datetime.date.today())

        try:
            parsed_date = datetime.datetime.strptime(
                receipt_date_str, "%Y-%m-%d"
            ).date()
        except ValueError:
            parsed_date = datetime.date.today()

        # Create receipt
        receipt = crud.create_receipt(db, current_user.id, parsed_date)

        # Save items
        items = extracted_data.get("items", [])
        saved_items = []

        for item in items:

            try:
                price = float(item.get("price", 0.0))
            except (ValueError, TypeError):
                price = 0.0

            db_item = crud.create_item(
                db,
                receipt.id,
                item.get("item_name", "Unknown"),
                item.get("category", "Other"),
                price
            )

            saved_items.append(db_item)

        return {
            "status": "success",
            "message": "Receipt processed successfully",
            "receipt_id": receipt.id,
            "date": str(parsed_date),
            "items_count": len(saved_items),
            "extracted_items": items
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))