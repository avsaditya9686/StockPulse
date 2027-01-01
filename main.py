
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
import pandas as pd

app = FastAPI(
    title="StockPulse API",
    description="Stock market analytics dashboard",
    version="1.0.0"
)

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "StockPulse API running",
        "status": "success"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/stock/{ticker}")
def get_stock(ticker: str, period: str = "1mo"):

    ticker = ticker.strip().upper()

    if not ticker or len(ticker) > 20:
        raise HTTPException(
            status_code=400,
            detail="Invalid stock ticker"
        )

    # Supported historical data ranges
    allowed_periods = ["5d", "1mo", "3mo", "6mo", "1y", "max"]

    if period not in allowed_periods:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid period. Choose from: {allowed_periods}"
        )

    try:
        data = yf.Ticker(ticker).history(period=period)

        if data.empty:
            raise HTTPException(
                status_code=404,
                detail="Stock data not available"
            )

        # Convert DataFrame into JSON-safe records
        df = data.reset_index()
        df = df.astype(object).where(pd.notna(df), None)

        date_column = df.columns[0]
        df[date_column] = df[date_column].astype(str)

        return {
            "ticker": ticker,
            "period": period,
            "prices": df.to_dict(orient="records")
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve market data"
        )
