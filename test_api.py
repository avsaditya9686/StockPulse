"""Deterministic API tests. No live quotes or network access required."""
from unittest.mock import patch
import pandas as pd
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)
with patch("main.yf.Ticker") as ticker:
    result = pd.DataFrame({"Close": [123.5]}, index=pd.DatetimeIndex(["2026-01-02"], name="Date"))
    ticker.return_value.history.return_value = result
    response = client.get("/stock/aapl")
    assert response.status_code == 200
    assert response.json()["ticker"] == "AAPL"
    assert response.json()["prices"][0]["Close"] == 123.5
    ticker.return_value.history.assert_called_once_with(period="1mo")
    assert client.get("/stock/aapl?period=invalid").status_code == 400
    ticker.return_value.history.return_value = pd.DataFrame()
    assert client.get("/stock/aapl").status_code == 404
    print("Stock API checks passed")
