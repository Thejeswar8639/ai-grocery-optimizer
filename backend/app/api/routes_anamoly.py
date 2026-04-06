from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from pydantic import BaseModel
from app.schemas.responses import MonthlyAnomalyResponse,CategoryAnomalyResponse
from app.database.db import SessionLocal
from app.database import crud
from app.services.anamoly_services import get_user_anomaly_report,get_category_anomaly_report
from app.core.dependencies import get_current_user

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/user-anomaly-report", response_model=MonthlyAnomalyResponse)
def user_anomaly_report(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_user_anomaly_report(db, current_user.id)


@router.get("/user-category-anomaly", response_model=CategoryAnomalyResponse)
def user_category_anomaly(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_category_anomaly_report(db, current_user.id)

