import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeatMap from '@/components/heat-map/HeatMap';
import ForwardOutlook from '@/components/forward-outlook/ForwardOutlook';
import NewsFeed from '@/components/news/NewsFeed';
import SectionHeader from '@/components/ui/SectionHeader';
import { createServerClient, hasSupabaseConfig } from '@/lib/supabase/server';
import { DEFAULT_PORTFOLIO_ID } from '@/config/portfolio';
import { HeatMapItem, NewsArticle, ForwardOutlook as OutlookType } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function getHeatMapData(): Promise<HeatMapItem[]> {
  if (!hasSupabaseConfig()) return [];
  const supabase = createServerClient();

  const { data: positions } = await supabase
    .from('portfolio_positions')
    .select('symbol, shares, cost_basis')
    .eq('portfolio_id', DEFAULT_PORTFOLIO_ID);

  if (!positions || positions.length === 0) return [];

  const today = new Date().toISOString().split('T')[0];

  const { data: prices } = await supabase
    .from('daily_prices')
    .select('symbol, close_price, daily_change_pct')
    .eq('price_date', today);

  // If no prices for today, try the most recent date
  let priceMap = new Map<string, { close_price: number; daily_change_pct: number }>();

  if (prices && prices.length > 0) {
    for (const p of prices) {
      priceMap.set(p.symbol, { close_price: p.close_price, daily_change_pct: p.daily_change_pct ?? 0 });
    }
  } else {
    // Fallback: get the latest prices available
    const symbols = positions.map((p) => p.symbol);
    for (const sym of symbols) {
      const { data: latest } = await supabase
        .from('daily_prices')
        .select('close_price, daily_change_pct')
        .eq('symbol', sym)
        .order('price_date', { ascending: false })
        .limit(1);
      if (latest && latest.length > 0) {
        priceMap.set(sym, {
          close_price: latest[0].close_price,
          daily_change_pct: latest[0].daily_change_pct ?? 0,
        });
      }
    }
  }

  const items: HeatMapItem[] = [];
  let totalValue = 0;

  for (const pos of positions) {
    const price = priceMap.get(pos.symbol);
    const closePrice = price?.close_price ?? pos.cost_basis;
    const marketValue = pos.shares * closePrice;
    totalValue += marketValue;

    items.push({
      symbol: pos.symbol,
      shares: pos.shares,
      cost_basis: pos.cost_basis,
      close_price: closePrice,
      daily_change_pct: price?.daily_change_pct ?? 0,
      market_value: marketValue,
      weight: 0, // computed below
    });
  }

  for (const item of items) {
    item.weight = totalValue > 0 ? item.market_value / totalValue : 0;
  }

  return items;
}

async function getOutlook(): Promise<OutlookType | null> {
  if (!hasSupabaseConfig()) return null;
  const supabase = createServerClient();
  const { data } = await supabase
    .from('forward_outlook')
    .select('outlook_date, content, generated_at')
    .order('outlook_date', { ascending: false })
    .limit(1);

  return data && data.length > 0 ? data[0] : null;
}

async function getNews(): Promise<NewsArticle[]> {
  if (!hasSupabaseConfig()) return [];
  const supabase = createServerClient();
  const { data } = await supabase
    .from('news_articles')
    .select('id, headline, source, url, summary, image_url, published_at, related_symbols')
    .order('published_at', { ascending: false })
    .limit(8);

  return data ?? [];
}

export default async function SummaryPage() {
  const [heatMapItems, outlook, news] = await Promise.all([
    getHeatMapData(),
    getOutlook(),
    getNews(),
  ]);

  return (
    <>
      <Header />

      <main className="space-y-8 pb-4">
        {/* Heat Map */}
        <section>
          <SectionHeader>Portfolio</SectionHeader>
          <HeatMap items={heatMapItems} />
        </section>

        {/* Outlook + News — side by side on desktop, stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section>
            <ForwardOutlook outlook={outlook} />
          </section>
          <section>
            <NewsFeed articles={news} />
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
