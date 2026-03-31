import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerClient } from '@/lib/supabase/server';
import { fetchQuote, fetchMarketNews } from '@/lib/finnhub';
import { generateOutlook } from '@/lib/claude';
import { HeatMapItem } from '@/lib/types';
import { DEFAULT_PORTFOLIO_ID } from '@/config/portfolio';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerClient();
  const today = new Date().toISOString().split('T')[0];

  try {
    // 1. Get all portfolio symbols
    const { data: positions } = await supabase
      .from('portfolio_positions')
      .select('symbol, shares, cost_basis')
      .eq('portfolio_id', DEFAULT_PORTFOLIO_ID);

    if (!positions || positions.length === 0) {
      return NextResponse.json({ error: 'No positions found' }, { status: 404 });
    }

    // 2. Fetch quotes from Finnhub for each symbol
    const priceRows = [];
    for (const pos of positions) {
      try {
        const quote = await fetchQuote(pos.symbol);
        if (quote.c > 0) {
          priceRows.push({
            symbol: pos.symbol,
            price_date: today,
            open_price: quote.o,
            close_price: quote.c,
            prev_close: quote.pc,
            daily_change_pct: quote.dp,
          });
        }
      } catch (err) {
        console.error(`Failed to fetch quote for ${pos.symbol}:`, err);
      }
    }

    // 3. Upsert daily prices
    if (priceRows.length > 0) {
      const { error: priceError } = await supabase
        .from('daily_prices')
        .upsert(priceRows, { onConflict: 'symbol,price_date' });

      if (priceError) {
        console.error('Failed to upsert prices:', priceError);
      }
    }

    // 4. Fetch market news
    try {
      const newsItems = await fetchMarketNews();
      const newsRows = newsItems.slice(0, 10).map((item) => ({
        headline: item.headline,
        source: item.source,
        url: item.url,
        summary: item.summary,
        image_url: item.image || null,
        published_at: new Date(item.datetime * 1000).toISOString(),
        related_symbols: item.related ? item.related.split(',').filter(Boolean) : [],
      }));

      if (newsRows.length > 0) {
        await supabase.from('news_articles').upsert(newsRows, { onConflict: 'url' });
      }
    } catch (err) {
      console.error('Failed to fetch news:', err);
    }

    // 5. Generate AI outlook
    try {
      const priceMap = new Map(priceRows.map((p) => [p.symbol, p]));
      let totalValue = 0;

      const heatMapItems: HeatMapItem[] = positions.map((pos) => {
        const price = priceMap.get(pos.symbol);
        const closePrice = price?.close_price ?? pos.cost_basis;
        const marketValue = pos.shares * closePrice;
        totalValue += marketValue;
        return {
          symbol: pos.symbol,
          shares: pos.shares,
          cost_basis: pos.cost_basis,
          close_price: closePrice,
          daily_change_pct: price?.daily_change_pct ?? 0,
          market_value: marketValue,
          weight: 0,
        };
      });

      for (const item of heatMapItems) {
        item.weight = totalValue > 0 ? item.market_value / totalValue : 0;
      }

      // Get news for context
      const { data: recentNews } = await supabase
        .from('news_articles')
        .select('headline, source')
        .order('published_at', { ascending: false })
        .limit(8);

      const outlookContent = await generateOutlook(
        heatMapItems,
        (recentNews ?? []).map((n, i) => ({
          id: String(i),
          headline: n.headline,
          source: n.source,
          url: '',
          summary: null,
          image_url: null,
          published_at: new Date().toISOString(),
          related_symbols: null,
        }))
      );

      await supabase.from('forward_outlook').upsert(
        {
          outlook_date: today,
          content: outlookContent,
          model_used: 'claude-haiku-4-5',
        },
        { onConflict: 'outlook_date' }
      );
    } catch (err) {
      console.error('Failed to generate outlook:', err);
    }

    // 6. Revalidate the home page
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      date: today,
      symbolsUpdated: priceRows.length,
    });
  } catch (err) {
    console.error('Cron error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
