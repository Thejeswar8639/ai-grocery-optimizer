from pydantic import BaseModel


class UserTotalResponse(BaseModel):
    user_id: int
    total_spending: float

class FinancialMetrics(BaseModel):
    category_balance_score: float
    discretionary_risk_score: float
    spending_stability_score: float


class FinancialScoreResponse(BaseModel):
    user_id: int
    financial_health_score: int
    risk_level: str
    metrics: FinancialMetrics


from typing import List


class BudgetSuggestionItem(BaseModel):
    category: str
    current_spending: float
    suggested_limit: float
    percentage_of_total: float
    reason: str


class BudgetSuggestionResponse(BaseModel):
    user_id: int
    total_spending: float
    suggestions: List[BudgetSuggestionItem]


class MonthlySpendingItem(BaseModel):
    month: str
    total: float


class MonthlySpendingResponse(BaseModel):
    user_id: int
    monthly_spending: List[MonthlySpendingItem]


class SpendingForecastResponse(BaseModel):
    user_id: int
    predicted_next_month_spending: float | None
    trend: str | None
    data_points_used: int | None


class MonthlyAnomalyItem(BaseModel):
    month: str
    total_spending: float
    z_score: float
    severity: str


class MonthlyAnomalyResponse(BaseModel):
    user_id: int
    mean_spending: float
    standard_deviation: float
    anomalies: List[MonthlyAnomalyItem]


class CategoryAnomalyItem(BaseModel):
    category: str
    month: str
    category_spending: float
    z_score: float
    severity: str


class CategoryAnomalyResponse(BaseModel):
    user_id: int
    category_anomalies: list[CategoryAnomalyItem]


class ForecastDeviationResponse(BaseModel):
    user_id: int
    month_evaluated: str
    predicted_spending: float
    actual_spending: float
    deviation_percentage: float
    severity: str


class RiskDashboardResponse(BaseModel):
    user_id: int
    financial_risk_level: str
    forecast_deviation_level: str
    monthly_anomaly_detected: bool
    category_anomaly_detected: bool
    consolidated_risk_level: str
    internal_risk_score: int


class ErrorDetail(BaseModel):
    code: int
    message: str


class ErrorResponse(BaseModel):
    status: str = "error"
    error: ErrorDetail

class CategoryItem(BaseModel):
    category: str
    total: float

class CategoryBreakdownResponse(BaseModel):
    user_id: int
    categories: List[CategoryItem]