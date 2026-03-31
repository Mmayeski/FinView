export interface Portfolio {
  id: string;
  name: string;
}

export interface Position {
  id: string;
  portfolio_id: string;
  symbol: string;
  shares: number;
  cost_basis: number;
}

export interface DailyPrice {
  symbol: string;
  price_date: string;
  open_price: number | null;
  close_price: number;
  prev_close: number | null;
  daily_change_pct: number | null;
}

export interface NewsArticle {
  id: string;
  headline: string;
  source: string;
  url: string;
  summary: string | null;
  image_url: string | null;
  published_at: string;
  related_symbols: string[] | null;
}

export interface ForwardOutlook {
  outlook_date: string;
  content: string;
  generated_at: string;
}

// Computed types for the heat map
export interface HeatMapItem {
  symbol: string;
  shares: number;
  cost_basis: number;
  close_price: number;
  daily_change_pct: number;
  market_value: number;
  weight: number; // fraction of total portfolio
}

export interface TreeMapRect {
  x: number;
  y: number;
  w: number;
  h: number;
  data: HeatMapItem;
}
