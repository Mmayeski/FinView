import Anthropic from '@anthropic-ai/sdk';
import { HeatMapItem, NewsArticle } from './types';

export async function generateOutlook(
  positions: HeatMapItem[],
  news: NewsArticle[]
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('Missing ANTHROPIC_API_KEY');

  const client = new Anthropic({ apiKey });

  const priceContext = positions
    .map(
      (p) =>
        `${p.symbol}: $${p.close_price.toFixed(2)} (${p.daily_change_pct >= 0 ? '+' : ''}${p.daily_change_pct.toFixed(2)}%)`
    )
    .join(', ');

  const newsContext = news
    .slice(0, 8)
    .map((n) => `- ${n.headline} (${n.source})`)
    .join('\n');

  const totalValue = positions.reduce((sum, p) => sum + p.market_value, 0);
  const weightedChange = positions.reduce(
    (sum, p) => sum + p.weight * p.daily_change_pct,
    0
  );

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 600,
    messages: [
      {
        role: 'user',
        content: `You are a concise financial analyst writing a daily portfolio outlook for a personal dashboard. Write 2-3 short paragraphs covering: (1) today's portfolio performance summary, (2) key market themes and catalysts, (3) specific things to watch in the next few days with actionable insights.

Portfolio total value: ~$${totalValue.toFixed(0)}
Weighted portfolio change today: ${weightedChange >= 0 ? '+' : ''}${weightedChange.toFixed(2)}%

Today's position movements:
${priceContext}

Key market news:
${newsContext}

Write in a clear, direct tone. No disclaimers. Focus on what matters.`,
      },
    ],
  });

  const block = message.content[0];
  if (block.type === 'text') return block.text;
  throw new Error('Unexpected Claude response format');
}
