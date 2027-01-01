# StockPulse

A React dashboard for exploring historical stock prices from a FastAPI and yfinance backend.

## Setup

Use Python 3.12 in a virtual environment.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Search a ticker to see its price history. The browser requests one month by default. The endpoint also supports five days, three or six months, one year and the maximum available range.

## Run locally

Start the API in the repository root.

```bash
python test_api.py
uvicorn main:app --reload
```

In a second terminal with Node.js 24 installed, start the interface.

```bash
cd frontend
npm ci
npm run dev
```

Visit http://localhost:5173 or try http://localhost:8000/stock/AAPL?period=1mo directly.

## Files and checks

- `main.py` validates symbols and time ranges, then converts price history into JSON.
- `frontend/src/App.jsx` handles search, chart rendering, loading and error states.
- `test_api.py` checks symbol normalisation, the default range, rejected periods and missing data with a simulated quote source.

The API checks and `npm run build` passed. Live requests depend on Yahoo Finance availability and rate limits. Prices are historical and may be delayed.

## More projects

[TenderPilot DE](https://github.com/avsaditya9686/Tenderpilot) · [Enterprise RAG Assistant](https://github.com/avsaditya9686/Enterprise-RAG-Assistant) · [LLM Chatbot with Session Memory](https://github.com/avsaditya9686/n8n-LLM-Chatbot) · [Telecom Customer Churn Prediction](https://github.com/avsaditya9686/Customer-Churn-Prediction) · [Earthquake and Tsunami Analysis](https://github.com/avsaditya9686/Earthquake-Tsunami-Analysis)
