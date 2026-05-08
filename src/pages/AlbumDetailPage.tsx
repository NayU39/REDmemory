import { ChevronLeft, Share2 } from 'lucide-react';

interface AlbumDetailPageProps {
  onBack: () => void;
  onOpenAsk: () => void;
}

const albumCards = [
  {
    id: 'offer',
    height: 232,
    title: '标题占位符',
    lines: 4,
  },
  {
    id: 'prompt',
    height: 188,
    title: '标题占位符',
    lines: 3,
  },
  {
    id: 'draft',
    height: 210,
    title: '标题占位符',
    lines: 4,
  },
  {
    id: 'save',
    height: 168,
    title: '标题占位符',
    lines: 3,
  },
] as const;

export function AlbumDetailPage({ onBack, onOpenAsk }: AlbumDetailPageProps) {
  return (
    <div className="page page--album-detail">
      <header className="album-detail-topbar">
        <button type="button" className="album-detail-topbar__icon" aria-label="返回" onClick={onBack}>
          <ChevronLeft size={36} strokeWidth={2.2} />
        </button>
        <button type="button" className="album-detail-topbar__icon" aria-label="分享">
          <Share2 size={34} strokeWidth={2.1} />
        </button>
      </header>

      <section className="album-detail-summary">
        <div>
          <h1>tips</h1>
          <p>暂无简介</p>
          <button type="button" className="album-detail-summary__translate">
            翻译
          </button>
        </div>
        <div style={{ display: 'grid', gap: '0.5rem', justifyItems: 'end' }}>
          <button type="button" className="album-detail-summary__manage">
            管理
          </button>
          <button
            type="button"
            onClick={onOpenAsk}
            style={{
              minWidth: '92px',
              height: '42px',
              padding: '0 0.85rem',
              borderRadius: '9999px',
              border: '1px solid #dbeafe',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              fontSize: '0.92rem',
              fontWeight: 700,
            }}
          >
            问一问
          </button>
        </div>
      </section>

      <section className="album-detail-share">
        <div className="album-detail-share__left">
          <div className="album-detail-share__avatars" aria-hidden="true">
            <span className="album-detail-share__avatar album-detail-share__avatar--primary" />
            <span className="album-detail-share__avatar album-detail-share__avatar--plus">+</span>
          </div>
          <strong>邀请好友共享</strong>
        </div>
        <span className="album-detail-share__count">笔记 · 2</span>
      </section>

      <section className="album-detail-grid" aria-label="专辑笔记列表">
        {albumCards.map((card) => (
          <article key={card.id} className="xhs-profile-note-card">
            <div className="xhs-profile-note-card__media" style={{ height: `${card.height}px` }} />
            <div className="xhs-profile-note-card__body">
              <h3>{card.title}</h3>
              <div className="xhs-profile-note-card__text">
                {Array.from({ length: card.lines }).map((_, index) => (
                  <span
                    key={`${card.id}-line-${index}`}
                    style={{ width: `${index === card.lines - 1 ? 58 : 100}%` }}
                  />
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
