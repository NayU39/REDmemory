import { useState } from 'react';
import {
  ChevronRight,
  FolderPlus,
  Lock,
  Menu,
  Plus,
  Scan,
  Search,
  Settings,
  Share2,
} from 'lucide-react';

interface ProfilePageProps {
  onOpenCollections: () => void;
  onOpenAlbumDetail: () => void;
  onOpenAsk: () => void;
}

type FavoriteTab = 'notes' | 'albums' | 'comments';

const favoriteTabs: Array<{ id: FavoriteTab; label: string; count: string }> = [
  { id: 'notes', label: '笔记', count: '75' },
  { id: 'albums', label: '专辑', count: '1' },
  { id: 'comments', label: '评论', count: '2' },
];

const profileNotes = [
  { id: 'note-1', height: 168, title: '标题占位符', lines: 5 },
  { id: 'note-2', height: 236, title: '标题占位符', lines: 3 },
  { id: 'note-3', height: 210, title: '标题占位符', lines: 4 },
  { id: 'note-4', height: 176, title: '标题占位符', lines: 3 },
];

const albumPreview = [
  { title: '标题占位符', tone: 'tall' },
  { title: '标题占位符', tone: 'short' },
  { title: '标题占位符', tone: 'image' },
  { title: '标题占位符', tone: 'image' },
] as const;

function ProfileNotesGrid() {
  const leftColumn = profileNotes.filter((_, index) => index % 2 === 0);
  const rightColumn = profileNotes.filter((_, index) => index % 2 === 1);

  return (
    <section className="xhs-profile-notes" aria-label="个人笔记">
      <div className="xhs-profile-notes__column">
        {leftColumn.map((note) => (
          <article key={note.id} className="xhs-profile-note-card">
            <div className="xhs-profile-note-card__media" style={{ height: `${note.height}px` }} />
            <div className="xhs-profile-note-card__body">
              <h3>{note.title}</h3>
              <div className="xhs-profile-note-card__text">
                {Array.from({ length: note.lines }).map((_, index) => (
                  <span
                    key={`${note.id}-line-${index}`}
                    style={{ width: `${index === note.lines - 1 ? 58 : 100}%` }}
                  />
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="xhs-profile-notes__column">
        {rightColumn.map((note) => (
          <article key={note.id} className="xhs-profile-note-card">
            <div className="xhs-profile-note-card__media" style={{ height: `${note.height}px` }} />
            <div className="xhs-profile-note-card__body">
              <h3>{note.title}</h3>
              <div className="xhs-profile-note-card__text">
                {Array.from({ length: note.lines }).map((_, index) => (
                  <span
                    key={`${note.id}-line-${index}`}
                    style={{ width: `${index === note.lines - 1 ? 54 : 100}%` }}
                  />
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProfileAlbums({ onOpenAlbumDetail }: Pick<ProfilePageProps, 'onOpenAlbumDetail'>) {
  return (
    <>
      <button type="button" className="xhs-profile-create-album">
        <span className="xhs-profile-create-album__icon">
          <FolderPlus size={24} strokeWidth={1.8} />
        </span>
        <span className="xhs-profile-create-album__label">创建新专辑</span>
        <ChevronRight size={28} strokeWidth={1.9} />
      </button>

      <button type="button" className="xhs-profile-album-card" onClick={onOpenAlbumDetail}>
        <header className="xhs-profile-album-card__header">
          <h2>tips</h2>
          <p>笔记 · 2</p>
        </header>

        <div className="xhs-profile-album-card__grid">
          {albumPreview.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className={`xhs-profile-album-preview xhs-profile-album-preview--${item.tone}`}
            >
              <div className="xhs-profile-album-preview__media" aria-hidden="true" />
              <p>{item.title}</p>
            </article>
          ))}
        </div>
      </button>
    </>
  );
}

export function ProfilePage({
  onOpenCollections: _onOpenCollections,
  onOpenAlbumDetail,
  onOpenAsk,
}: ProfilePageProps) {
  const [activeFavoriteTab, setActiveFavoriteTab] = useState<FavoriteTab>('notes');

  return (
    <div className="page page--xhs-profile">
      <section className="xhs-profile-hero">
        <header className="xhs-profile-topbar">
          <button type="button" className="xhs-profile-icon-button" aria-label="菜单">
            <Menu size={34} strokeWidth={1.8} />
          </button>

          <div className="xhs-profile-topbar__actions">
            <button type="button" className="xhs-profile-icon-button" aria-label="扫码">
              <Scan size={30} strokeWidth={1.8} />
            </button>
            <button type="button" className="xhs-profile-icon-button" aria-label="分享">
              <Share2 size={30} strokeWidth={1.8} />
            </button>
          </div>
        </header>

        <section className="xhs-profile-user">
          <div className="xhs-profile-user__avatar-wrap">
            <div className="xhs-profile-user__avatar" aria-hidden="true" />
            <button type="button" className="xhs-profile-user__add" aria-label="添加朋友">
              <Plus size={20} strokeWidth={3} />
            </button>
          </div>

          <div className="xhs-profile-user__meta">
            <div className="xhs-profile-user__name-row">
              <h1>小红薯 63EABD76</h1>
              <span className="xhs-profile-user__edit-mark" aria-hidden="true" />
            </div>
            <p className="xhs-profile-user__id">
              小红书号：6108338149
              <span className="xhs-profile-user__id-icon" aria-hidden="true" />
            </p>
          </div>
        </section>

        <p className="xhs-profile-user__bio">点击这里，填写简介</p>

        <div className="xhs-profile-user__tags">
          <span className="xhs-profile-tag xhs-profile-tag--gender">♀</span>
        </div>

        <section className="xhs-profile-stats">
          <div className="xhs-profile-stats__items">
            <div className="xhs-profile-stat">
              <strong>8</strong>
              <span>关注</span>
            </div>
            <div className="xhs-profile-stat">
              <strong>1</strong>
              <span>粉丝</span>
            </div>
            <div className="xhs-profile-stat">
              <strong>0</strong>
              <span>获赞与收藏</span>
            </div>
          </div>

          <div className="xhs-profile-stats__actions">
            <button type="button" className="xhs-profile-outline-button">
              编辑资料
            </button>
            <button
              type="button"
              className="xhs-profile-outline-button xhs-profile-outline-button--icon"
              aria-label="设置"
            >
              <Settings size={24} strokeWidth={2.1} />
            </button>
          </div>
        </section>

        <section className="xhs-profile-shortcuts" aria-label="个人快捷入口">
          <article className="xhs-profile-shortcut-card">
            <div className="xhs-profile-shortcut-card__icon xhs-profile-shortcut-card__icon--spark" />
            <div>
              <strong>创作灵感</strong>
              <span>学创作找灵感</span>
            </div>
          </article>
          <article className="xhs-profile-shortcut-card">
            <div className="xhs-profile-shortcut-card__icon xhs-profile-shortcut-card__icon--flag" />
            <div>
              <strong>RED 创作大赛</strong>
              <span>为新生代好作品…</span>
            </div>
          </article>
          <article className="xhs-profile-shortcut-card">
            <div className="xhs-profile-shortcut-card__icon xhs-profile-shortcut-card__icon--history" />
            <div>
              <strong>浏览记录</strong>
              <span>看过的笔记</span>
            </div>
          </article>
        </section>
      </section>

      <section className="xhs-profile-favorites">
        <div className="xhs-profile-favorites__sheet">
          <nav className="xhs-profile-favorites__primary" aria-label="收藏导航">
            <button type="button">笔记</button>
            <button type="button" className="is-active">
              <Lock size={16} strokeWidth={2.2} />
              <span>收藏</span>
            </button>
            <button type="button">
              <Lock size={16} strokeWidth={2.2} />
              <span>赞过</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginLeft: 'auto' }}>
              <button
                type="button"
                onClick={onOpenAsk}
                style={{
                  minHeight: '1.9rem',
                  padding: '0 0.7rem',
                  borderRadius: '9999px',
                  border: '1px solid #dbeafe',
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                }}
              >
                问一问
              </button>
              <button type="button" className="xhs-profile-favorites__search" aria-label="搜索收藏">
                <Search size={30} strokeWidth={2.1} />
              </button>
            </div>
          </nav>

          <nav className="xhs-profile-favorites__secondary" aria-label="收藏分类">
            {favoriteTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={tab.id === activeFavoriteTab ? 'is-active' : ''}
                onClick={() => setActiveFavoriteTab(tab.id)}
              >
                <span>{tab.label}</span>
                <strong>{tab.count}</strong>
              </button>
            ))}
          </nav>

          {activeFavoriteTab === 'notes' ? <ProfileNotesGrid /> : null}
          {activeFavoriteTab === 'albums' ? <ProfileAlbums onOpenAlbumDetail={onOpenAlbumDetail} /> : null}
        </div>
      </section>
    </div>
  );
}
