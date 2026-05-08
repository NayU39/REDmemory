import { ChevronDown, Heart, MessageCircleMore, Search } from 'lucide-react';

interface HomePageProps {
  onOpenSearch: () => void;
  onQuickSearch: (keyword: string) => void;
}

const secondaryTabs = ['推荐', '视频', '直播', '短剧', '问答', '美食'];

const homeCards = [
  { id: 'left-1', height: 244, likes: '7686', author: '小哔学姐职...', avatar: '#6f8068' },
  { id: 'right-1', height: 358, likes: '2148', author: '独敬', avatar: '#d7d7d7' },
  { id: 'left-2', height: 306, likes: '3254', author: '灰盒记录', avatar: '#c9b6ad' },
  { id: 'right-2', height: 248, likes: '1645', author: 'tinyCube', avatar: '#b79174' },
  { id: 'right-3', height: 226, likes: '981', author: '咖啡散步', avatar: '#d8d2c4' },
];

function HomeReplicaCard({
  height,
  likes,
  author,
  avatar,
}: {
  height: number;
  likes: string;
  author: string;
  avatar: string;
}) {
  return (
    <article className="xhs-card">
      <div className="xhs-card__media" style={{ height: `${height}px` }}>
        <div className="xhs-card__media-block" />
      </div>
      <div className="xhs-card__body">
        <h3>标题占位符</h3>
        <div className="xhs-card__meta">
          <div className="xhs-card__author">
            <span className="xhs-card__avatar" style={{ background: avatar }} aria-hidden="true" />
            <span>{author}</span>
          </div>
          <div className="xhs-card__likes">
            <Heart size={18} strokeWidth={1.8} className="xhs-card__heart" aria-hidden="true" />
            <span>{likes}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function HomePage({ onOpenSearch, onQuickSearch }: HomePageProps) {
  return (
    <div className="page page--home page--xhs-home">
      <section className="xhs-primary-nav">
        <button type="button" className="xhs-outline-icon" aria-label="菜单">
          <MessageCircleMore size={30} strokeWidth={1.9} />
        </button>
        <div className="xhs-primary-nav__tabs">
          <button type="button">关注</button>
          <button type="button" className="is-active">
            发现
          </button>
          <button type="button">上海</button>
        </div>
        <button type="button" className="xhs-search-icon" aria-label="搜索" onClick={onOpenSearch}>
          <Search size={30} strokeWidth={1.9} />
        </button>
      </section>

      <section className="xhs-secondary-nav" aria-label="频道">
        {secondaryTabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            className={index === 0 ? 'is-active' : ''}
            onClick={() => (tab === '推荐' ? onQuickSearch('东京') : undefined)}
          >
            {tab}
          </button>
        ))}
        <button type="button" className="xhs-secondary-nav__more" aria-label="更多分类">
          <ChevronDown size={22} strokeWidth={1.9} />
        </button>
      </section>

      <section className="xhs-feed" aria-label="首页信息流">
        <div className="xhs-feed__column">
          <HomeReplicaCard {...homeCards[0]} />
          <HomeReplicaCard {...homeCards[2]} />
        </div>
        <div className="xhs-feed__column">
          <HomeReplicaCard {...homeCards[1]} />
          <HomeReplicaCard {...homeCards[3]} />
          <HomeReplicaCard {...homeCards[4]} />
        </div>
      </section>
    </div>
  );
}
