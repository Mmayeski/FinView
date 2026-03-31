import { NewsArticle } from '@/lib/types';

interface NewsItemProps {
  article: NewsArticle;
}

export default function NewsItem({ article }: NewsItemProps) {
  const timeAgo = getRelativeTime(article.published_at);

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block group py-3 first:pt-0 last:pb-0"
    >
      <p className="font-body text-sketch-black group-hover:underline text-base leading-snug">
        {article.headline}
      </p>
      <div className="flex items-center gap-2 mt-1">
        <span className="font-body text-sketch-muted text-sm">
          {article.source}
        </span>
        <span className="text-sketch-muted/40">&middot;</span>
        <span className="font-body text-sketch-muted text-sm">
          {timeAgo}
        </span>
      </div>
    </a>
  );
}

function getRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHrs < 1) return 'Just now';
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}
