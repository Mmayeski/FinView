-- FinView Schema — Phase 1

-- Portfolio definitions
CREATE TABLE portfolios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Individual positions in a portfolio
CREATE TABLE portfolio_positions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  shares NUMERIC NOT NULL,
  cost_basis NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(portfolio_id, symbol)
);

-- Daily price snapshots (one row per symbol per trading day)
CREATE TABLE daily_prices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  symbol TEXT NOT NULL,
  price_date DATE NOT NULL,
  open_price NUMERIC,
  close_price NUMERIC NOT NULL,
  prev_close NUMERIC,
  daily_change_pct NUMERIC,
  fetched_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(symbol, price_date)
);

-- Cached news articles
CREATE TABLE news_articles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  headline TEXT NOT NULL,
  source TEXT,
  url TEXT NOT NULL,
  summary TEXT,
  image_url TEXT,
  published_at TIMESTAMPTZ,
  related_symbols TEXT[],
  fetched_at TIMESTAMPTZ DEFAULT now()
);

-- AI-generated forward outlook (one per day)
CREATE TABLE forward_outlook (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  outlook_date DATE NOT NULL UNIQUE,
  content TEXT NOT NULL,
  model_used TEXT DEFAULT 'claude-haiku',
  generated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_daily_prices_symbol_date ON daily_prices(symbol, price_date DESC);
CREATE INDEX idx_news_published ON news_articles(published_at DESC);
CREATE INDEX idx_positions_portfolio ON portfolio_positions(portfolio_id);

-- Seed default portfolio
INSERT INTO portfolios (id, name) VALUES
  ('00000000-0000-0000-0000-000000000001', 'My Portfolio');

-- Seed sample positions (diversified ~12 holdings)
INSERT INTO portfolio_positions (portfolio_id, symbol, shares, cost_basis) VALUES
  ('00000000-0000-0000-0000-000000000001', 'AAPL',  50,  178.50),
  ('00000000-0000-0000-0000-000000000001', 'MSFT',  30,  380.20),
  ('00000000-0000-0000-0000-000000000001', 'GOOGL', 20,  141.80),
  ('00000000-0000-0000-0000-000000000001', 'AMZN',  25,  178.25),
  ('00000000-0000-0000-0000-000000000001', 'NVDA',  40,  480.00),
  ('00000000-0000-0000-0000-000000000001', 'TSLA',  15,  248.50),
  ('00000000-0000-0000-0000-000000000001', 'META',  20,  390.10),
  ('00000000-0000-0000-0000-000000000001', 'JPM',   35,  195.40),
  ('00000000-0000-0000-0000-000000000001', 'V',     25,  275.60),
  ('00000000-0000-0000-0000-000000000001', 'UNH',   10,  525.30),
  ('00000000-0000-0000-0000-000000000001', 'JNJ',   30,  158.20),
  ('00000000-0000-0000-0000-000000000001', 'PG',    20,  165.80);
