import { mockInsights } from '../data/mock-data';

interface SearchWakeCardProps {
  activeKeyword: string;
  hasTokyoResults: boolean;
  onOpenBoard: () => void;
}

export function SearchWakeCard({ activeKeyword, hasTokyoResults, onOpenBoard }: SearchWakeCardProps) {
  if (!hasTokyoResults) {
    return null;
  }

  return (
    <section className="xhs-search-wake-card" aria-label={`${activeKeyword} AI 唤醒卡片`}>
      <div className="xhs-search-wake-card__content">
        <div className="xhs-search-wake-card__eyebrow">
          <span className="xhs-search-wake-card__bookmark" aria-hidden="true" />
          <span>来自你的收藏</span>
        </div>

        <h2>
          <span>你过去收藏的东京内容，</span>
          <span>可能正好用得上</span>
        </h2>

        <p>
          {mockInsights.relatedSavedCount} 篇相关内容，最近 {mockInsights.concentratedSavedPeriod}
          收藏明显升温
        </p>
      </div>

      <div className="xhs-search-wake-card__aside">
        <div className="xhs-search-wake-card__stack" aria-hidden="true">
          <span className="xhs-search-wake-card__stack-card xhs-search-wake-card__stack-card--front" />
          <span className="xhs-search-wake-card__stack-card xhs-search-wake-card__stack-card--middle" />
          <span className="xhs-search-wake-card__stack-card xhs-search-wake-card__stack-card--back" />
        </div>

        <button type="button" className="xhs-search-wake-card__cta" onClick={onOpenBoard}>
          查看内容
        </button>
      </div>
    </section>
  );
}
