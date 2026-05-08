import { ChevronLeft, CircleX, Heart, SlidersHorizontal, Sparkles } from 'lucide-react';
import { FormEvent } from 'react';
import { SearchWakeCard } from '../components/SearchWakeCard';
import { mockNotes } from '../data/mock-data';

interface SearchPageProps {
  searchInput: string;
  activeKeyword: string;
  hasTokyoResults: boolean;
  onBack: () => void;
  onOpenBoard: () => void;
  onSearchInputChange: (value: string) => void;
  onSubmitSearch: (event?: FormEvent<HTMLFormElement>) => void;
}

const primaryTabs = ['全部', '用户', '商品', '图片', '地点', '问一问'];
const chips = ['综合', '最新', '5月实况', '今日现状', '实时天气', '旅游攻略'];
const cardHeights = [394, 394, 382, 382];

function formatLikeCount(value: number) {
  return `${value}`;
}

export function SearchPage({
  searchInput,
  activeKeyword,
  hasTokyoResults,
  onBack,
  onOpenBoard,
  onSearchInputChange,
  onSubmitSearch,
}: SearchPageProps) {
  const resultNotes = (hasTokyoResults
    ? mockNotes.filter((note) => note.isTokyoRelated)
    : mockNotes
  ).slice(0, 4);

  return (
    <div className="page page--search page--xhs-search">
      <form className="xhs-search-bar" onSubmit={onSubmitSearch}>
        <button type="button" className="xhs-back-button" aria-label="返回" onClick={onBack}>
          <ChevronLeft size={36} strokeWidth={2.4} />
        </button>

        <label className="xhs-search-box">
          <input
            value={searchInput}
            onChange={(event) => onSearchInputChange(event.target.value)}
            aria-label={`搜索${activeKeyword}`}
          />
          <span className="xhs-search-box__clear" aria-hidden="true">
            <CircleX size={20} strokeWidth={1.75} />
          </span>
          <button type="submit" className="xhs-search-box__submit">
            搜索
          </button>
        </label>
      </form>

      <section className="xhs-search-tabs" aria-label="结果分类">
        {primaryTabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            className={[
              index === 0 ? 'is-active' : '',
              tab === '地点' ? 'is-faded' : '',
              tab === '问一问' ? 'is-ask' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {tab === '全部' ? (
              <>
                <span>{tab}</span>
                <SlidersHorizontal
                  size={18}
                  strokeWidth={2}
                  className="xhs-search-tabs__filter"
                  aria-hidden="true"
                />
              </>
            ) : tab === '问一问' ? (
              <>
                <Sparkles
                  size={22}
                  strokeWidth={2}
                  className="xhs-search-tabs__ask-icon"
                  aria-hidden="true"
                />
                <span>{tab}</span>
              </>
            ) : (
              tab
            )}
          </button>
        ))}
      </section>

      <section className="xhs-search-chips" aria-label="结果筛选">
        {chips.map((chip, index) => (
          <button key={chip} type="button" className={index === 0 ? 'is-active' : ''}>
            {chip}
          </button>
        ))}
      </section>

      <SearchWakeCard
        activeKeyword={activeKeyword}
        hasTokyoResults={hasTokyoResults}
        onOpenBoard={onOpenBoard}
      />

      <section className="xhs-search-grid" aria-label={`${activeKeyword}搜索结果`}>
        {resultNotes.map((note, index) => (
          <article key={note.id} className="xhs-search-card">
            <div className="xhs-search-card__media" style={{ height: `${cardHeights[index]}px` }}>
              <div className="xhs-search-card__media-block" />
            </div>
            <div className="xhs-search-card__body">
              <h3>{note.title}</h3>
              <div className="xhs-search-card__meta">
                <div className="xhs-search-card__author">
                  <span
                    className="xhs-search-card__avatar"
                    style={{ background: note.authorAvatarColor }}
                    aria-hidden="true"
                  />
                  <div>
                    <strong>{note.author}</strong>
                    <span>{note.savedAt?.slice(5) || '04-28'}</span>
                  </div>
                </div>

                <div className="xhs-search-card__likes">
                  <Heart size={23} strokeWidth={1.8} className="xhs-search-card__heart" aria-hidden="true" />
                  <span>{formatLikeCount(note.likedCount)}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
