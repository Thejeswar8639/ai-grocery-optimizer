from dotenv import load_dotenv
load_dotenv()

import logging
from fastapi import FastAPI,Request
from app.database.db import engine, Base
from app.api.routes_receipts import router as receipts_router
from app.api.routes_forecast import router as forecast_router
from app.api.routes_anamoly import router as anomaly_router
from app.api.routes_dashboard import router as dashboard_router
from app.api.routes_auth import router as auth_router
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.api.routes_admin import router as admin_router

Base.metadata.create_all(bind=engine)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(receipts_router)
app.include_router(forecast_router)
app.include_router(anomaly_router)
app.include_router(dashboard_router)
app.include_router(auth_router)
app.include_router(admin_router)


@app.get("/")
def root():
    return {"status": "API running"}

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "status": "error",
            "error": {
                "code": exc.status_code,
                "message": exc.detail
            }
        }
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "status": "error",
            "error": {
                "code": 422,
                "message": "Validation failed"
            }
        }
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "error": {
                "code": 500,
                "message": "Internal Server Error"
            }
        }
    )