import { ChevronLeft, Heart, Share2 } from 'lucide-react';

interface AlbumDetailPageProps {
  onBack: () => void;
}

const albumCards = [
  {
    id: 'offer',
    accent: 'block-short',
    title: '标题占位符',
    excerpt: '内容占位符 内容占位符 内容占位符 内容占位符 内容占位符 内容占位符',
    footerTitle: '标题占位符',
    author: '用户占位符',
    likes: '378',
    avatar: '#d8d8d8',
  },
  {
    id: 'prompt',
    accent: 'block-tall',
    title: '标题占位符',
    excerpt: '内容占位符 内容占位符 内容占位符 内容占位符 内容占位符',
    footerTitle: '标题占位符',
    author: '用户占位符',
    likes: '500',
    avatar: '#d8d8d8',
  },
] as const;

export function AlbumDetailPage({ onBack }: AlbumDetailPageProps) {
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
        <button type="button" className="album-detail-summary__manage">
          管理
        </button>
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
          <article key={card.id} className="album-detail-card">
            <div className={`album-detail-card__hero album-detail-card__hero--${card.accent}`}>
              <div className="album-detail-card__placeholder-art" aria-hidden="true" />
            </div>

            <div className="album-detail-card__body">
              <h2>{card.title}</h2>
              <p>{card.excerpt}</p>
              <h3>{card.footerTitle}</h3>
              <div className="album-detail-card__meta">
                <div className="album-detail-card__author">
                  <span className="album-detail-card__avatar" style={{ background: card.avatar }} />
                  <span>{card.author}</span>
                </div>
                <div className="album-detail-card__likes">
                  <Heart size={19} strokeWidth={2} className="album-detail-card__heart" />
                  <span>{card.likes}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
