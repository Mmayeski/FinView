import { NewsArticle } from '@/lib/types';
import SketchCard from '@/components/ui/SketchCard';
import SectionHeader from '@/components/ui/SectionHeader';
import NewsItem from './NewsItem';

interface NewsFeedProps {
  articles: NewsArticle[];
}

export default function NewsFeed({ articles }: NewsFeedProps) {
  return (
    <SketchCard>
      <SectionHeader>Market News</SectionHeader>
      {articles.length > 0 ? (
        <div className="divide-y divide-dashed divide-sketch-black/15">
          {articles.map((article) => (
            <NewsItem key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <p className="font-body text-sketch-muted text-base italic">
          News will appear after the next market update.
        </p>
      )}
    </SketchCard>
  );
}
