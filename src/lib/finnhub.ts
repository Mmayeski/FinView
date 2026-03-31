const BASE_URL = 'https://finnhub.io/api/v1';

function getApiKey(): string {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) throw new Error('Missing FINNHUB_API_KEY');
  return key;
}

export interface FinnhubQuote {
  c: number;  // current price
  d: number;  // change
  dp: number; // percent change
  h: number;  // high
  l: number;  // low
  o: number;  // open
  pc: number; // previous close
  t: number;  // timestamp
}

export async function fetchQuote(symbol: string): Promise<FinnhubQuote> {
  const res = await fetch(
    `${BASE_URL}/quote?symbol=${encodeURIComponent(symbol)}&token=${getApiKey()}`
  );
  if (!res.ok) throw new Error(`Finnhub quote error for ${symbol}: ${res.status}`);
  return res.json();
}

export interface FinnhubNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export async function fetchMarketNews(): Promise<FinnhubNews[]> {
  const res = await fetch(
    `${BASE_URL}/news?category=general&token=${getApiKey()}`
  );
  if (!res.ok) throw new Error(`Finnhub news error: ${res.status}`);
  return res.json();
}
