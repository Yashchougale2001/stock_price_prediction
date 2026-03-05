import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta
from database.db_manager import DBManager
import ta

class DataFetcher:
    """Service for fetching stock data from Yahoo Finance"""
    
    def __init__(self, historical_years=5):
        self.historical_years = historical_years
    
    def fetch_historical_data(self, symbol, period=None):
        """
        Fetch historical stock data from Yahoo Finance
        
        Args:
            symbol: Stock ticker symbol
            period: Optional period string (e.g., '5y', '1y', '6mo')
        
        Returns:
            DataFrame with stock data
        """
        try:
            if period:
                ticker = yf.Ticker(symbol)
                df = ticker.history(period=period)
            else:
                end_date = datetime.now()
                start_date = end_date - timedelta(days=self.historical_years * 365)
                
                ticker = yf.Ticker(symbol)
                df = ticker.history(start=start_date, end=end_date)
            
            if df.empty:
                raise ValueError(f"No data found for symbol: {symbol}")
            
            # Clean the data
            df = self._clean_data(df)
            
            # Add technical indicators
            df = self._add_technical_indicators(df)
            
            return df
            
        except Exception as e:
            raise Exception(f"Error fetching data for {symbol}: {str(e)}")
    
    def fetch_realtime_data(self, symbol):
        """Fetch real-time stock data"""
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info
            
            return {
                'symbol': symbol,
                'current_price': info.get('currentPrice', info.get('regularMarketPrice')),
                'previous_close': info.get('previousClose'),
                'open': info.get('open', info.get('regularMarketOpen')),
                'day_high': info.get('dayHigh', info.get('regularMarketDayHigh')),
                'day_low': info.get('dayLow', info.get('regularMarketDayLow')),
                'volume': info.get('volume', info.get('regularMarketVolume')),
                'market_cap': info.get('marketCap'),
                'fifty_two_week_high': info.get('fiftyTwoWeekHigh'),
                'fifty_two_week_low': info.get('fiftyTwoWeekLow'),
                'name': info.get('shortName', info.get('longName', symbol)),
                'sector': info.get('sector'),
                'industry': info.get('industry')
            }
        except Exception as e:
            raise Exception(f"Error fetching real-time data for {symbol}: {str(e)}")
    
    def _clean_data(self, df):
        """Clean and preprocess the data"""
        # Remove any rows with NaN values
        df = df.dropna()
        
        # Ensure column names are consistent
        df.columns = ['Open', 'High', 'Low', 'Close', 'Volume', 'Dividends', 'Stock Splits']
        
        # Add Adj Close (same as Close for cleaned data)
        df['Adj Close'] = df['Close']
        
        # Remove dividends and stock splits columns
        df = df[['Open', 'High', 'Low', 'Close', 'Adj Close', 'Volume']]
        
        return df
    
    def _add_technical_indicators(self, df):
        """Add technical indicators to the dataframe"""
        # Moving Averages
        df['SMA_20'] = ta.trend.sma_indicator(df['Close'], window=20)
        df['SMA_50'] = ta.trend.sma_indicator(df['Close'], window=50)
        df['EMA_20'] = ta.trend.ema_indicator(df['Close'], window=20)
        
        # RSI
        df['RSI'] = ta.momentum.rsi(df['Close'], window=14)
        
        # MACD
        macd = ta.trend.MACD(df['Close'])
        df['MACD'] = macd.macd()
        df['MACD_Signal'] = macd.macd_signal()
        
        # Bollinger Bands
        bollinger = ta.volatility.BollingerBands(df['Close'])
        df['BB_High'] = bollinger.bollinger_hband()
        df['BB_Low'] = bollinger.bollinger_lband()
        df['BB_Mid'] = bollinger.bollinger_mavg()
        
        # Fill NaN values created by indicators
        df = df.fillna(method='bfill')
        
        return df
    
    def get_stock_info(self, symbol):
        """Get basic stock information"""
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info
            
            return {
                'symbol': symbol,
                'name': info.get('shortName', info.get('longName', symbol)),
                'sector': info.get('sector', 'N/A'),
                'industry': info.get('industry', 'N/A'),
                'market_cap': info.get('marketCap', 0),
                'pe_ratio': info.get('trailingPE', 0),
                'dividend_yield': info.get('dividendYield', 0),
                'fifty_two_week_high': info.get('fiftyTwoWeekHigh', 0),
                'fifty_two_week_low': info.get('fiftyTwoWeekLow', 0),
                'description': info.get('longBusinessSummary', '')
            }
        except Exception as e:
            return {'symbol': symbol, 'error': str(e)}
    
    def search_stocks(self, query):
        """Search for stocks by name or symbol"""
        # Common stock symbols for quick search
        common_stocks = [
            {'symbol': 'AAPL', 'name': 'Apple Inc.'},
            {'symbol': 'GOOGL', 'name': 'Alphabet Inc.'},
            {'symbol': 'MSFT', 'name': 'Microsoft Corporation'},
            {'symbol': 'AMZN', 'name': 'Amazon.com Inc.'},
            {'symbol': 'META', 'name': 'Meta Platforms Inc.'},
            {'symbol': 'TSLA', 'name': 'Tesla Inc.'},
            {'symbol': 'NVDA', 'name': 'NVIDIA Corporation'},
            {'symbol': 'JPM', 'name': 'JPMorgan Chase & Co.'},
            {'symbol': 'V', 'name': 'Visa Inc.'},
            {'symbol': 'JNJ', 'name': 'Johnson & Johnson'},
            {'symbol': 'WMT', 'name': 'Walmart Inc.'},
            {'symbol': 'PG', 'name': 'Procter & Gamble Co.'},
            {'symbol': 'MA', 'name': 'Mastercard Inc.'},
            {'symbol': 'UNH', 'name': 'UnitedHealth Group Inc.'},
            {'symbol': 'HD', 'name': 'The Home Depot Inc.'},
            {'symbol': 'DIS', 'name': 'The Walt Disney Company'},
            {'symbol': 'NFLX', 'name': 'Netflix Inc.'},
            {'symbol': 'PYPL', 'name': 'PayPal Holdings Inc.'},
            {'symbol': 'INTC', 'name': 'Intel Corporation'},
            {'symbol': 'AMD', 'name': 'Advanced Micro Devices Inc.'},
        ]
        
        query_lower = query.lower()
        results = [
            stock for stock in common_stocks
            if query_lower in stock['symbol'].lower() or 
               query_lower in stock['name'].lower()
        ]
        
        return results[:10]  # Return top 10 matches