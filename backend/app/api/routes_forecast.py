from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from pydantic import BaseModel
from app.schemas.responses import SpendingForecastResponse,ForecastDeviationResponse
from app.database.db import SessionLocal
from app.database import crud
from app.services.forecasting_services import get_spending_forecast,get_forecast_deviation
from app.core.dependencies import get_current_user

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/user-spending-forecast", response_model=SpendingForecastResponse)
def user_spending_forecast(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_spending_forecast(db, current_user.id)

@router.get("/forecast-deviation", response_model=ForecastDeviationResponse)
def forecast_deviation(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_forecast_deviation(db, current_user.id)