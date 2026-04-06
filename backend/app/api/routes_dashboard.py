from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.database.crud import user_exists

from app.services.recommendations_services import get_budget_suggestions
from app.services.risk_services import get_financial_score, get_user_risk_dashboard

from app.schemas.responses import FinancialScoreResponse, SpendingForecastResponse,RiskDashboardResponse
from app.core.dependencies import get_current_user

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()



@router.get("/user-financial-score", response_model=FinancialScoreResponse)
def user_financial_score(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not user_exists(db, current_user.id):
        raise HTTPException(status_code=404, detail="User not found")
    return get_financial_score(db, current_user.id)


@router.get("/user-risk-dashboard", response_model=RiskDashboardResponse)
def user_risk_dashboard(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not user_exists(db, current_user.id):
        raise HTTPException(status_code=404, detail="User not found")
    return get_user_risk_dashboard(db, current_user.id)