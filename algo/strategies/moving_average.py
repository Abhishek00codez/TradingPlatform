import yfinance as yf
import pandas as pd

def get_signal(symbol: str):
    df = yf.download(symbol, period='3mo', interval='1d')
    df.columns = df.columns.get_level_values(0)
    
    df['MA20'] = df['Close'].rolling(window=20).mean()
    df['MA50'] = df['Close'].rolling(window=50).mean()
    
    last = df.iloc[-1]
    
    ma20 = round(float(last['MA20']), 2)
    ma50 = round(float(last['MA50']), 2)
    
    if ma20 > ma50:
        signal = 'BUY'
    elif ma20 < ma50:
        signal = 'SELL'
    else:
        signal = 'HOLD'
    
    return {
        'symbol': symbol,
        'signal': signal,
        'ma20': ma20,
        'ma50': ma50,
    }