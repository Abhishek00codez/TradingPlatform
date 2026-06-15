from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strategies.moving_average import get_signal

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get('/health')
def health():
    return { 'status': 'ok' }

@app.get('/signal/{symbol}')
def get_stock_signal(symbol: str):
    return get_signal(symbol)