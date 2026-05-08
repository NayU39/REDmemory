import { FormEvent, useMemo, useState } from 'react';
import { BottomTabBar } from './components/BottomTabBar';
import { AlbumDetailPage } from './pages/AlbumDetailPage';
import { BoardPage } from './pages/BoardPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';

export type AppTab = 'home' | 'search' | 'collections' | 'profile';

function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [profileScreen, setProfileScreen] = useState<'overview' | 'album-detail'>('overview');
  const [searchScreen, setSearchScreen] = useState<'results' | 'board'>('results');
  const [boardOrigin, setBoardOrigin] = useState<'results' | 'profile' | 'album-detail'>('results');
  const [searchInput, setSearchInput] = useState('东京');
  const [activeKeyword, setActiveKeyword] = useState('东京');
  const isBoardScreen = activeTab === 'search' && searchScreen === 'board';

  const hasTokyoResults = useMemo(
    () => activeKeyword.trim().toLowerCase().includes('东京'),
    [activeKeyword],
  );

  const handleSearchSubmit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const nextKeyword = searchInput.trim();
    setActiveKeyword(nextKeyword || '东京');
    setSearchScreen('results');
    setActiveTab('search');
  };

  const openTokyoSearch = () => {
    setSearchInput('东京');
    setActiveKeyword('东京');
    setSearchScreen('results');
    setActiveTab('search');
  };

  const openBoardFromProfile = () => {
    setSearchInput('东京');
    setActiveKeyword('东京');
    setBoardOrigin('profile');
    setSearchScreen('board');
    setActiveTab('search');
  };

  const openBoardFromAlbumDetail = () => {
    setSearchInput('东京');
    setActiveKeyword('东京');
    setBoardOrigin('album-detail');
    setSearchScreen('board');
    setActiveTab('search');
  };

  const handleBoardBack = () => {
    if (boardOrigin === 'album-detail') {
      setActiveTab('profile');
      setProfileScreen('album-detail');
      setSearchScreen('results');
      return;
    }

    if (boardOrigin === 'profile') {
      setActiveTab('profile');
      setProfileScreen('overview');
      setSearchScreen('results');
      return;
    }

    setSearchScreen('results');
    setActiveTab('search');
  };

  return (
    <div className={`app-root${isBoardScreen ? ' app-root--workspace' : ''}`}>
      <div className={`phone-frame${isBoardScreen ? ' phone-frame--workspace' : ''}`}>
        <main className={`phone-screen${isBoardScreen ? ' phone-screen--workspace' : ''}`}>
          {activeTab === 'home' ? (
            <HomePage
              onOpenSearch={openTokyoSearch}
              onQuickSearch={(keyword) => {
                setSearchInput(keyword);
                setActiveKeyword(keyword);
                setSearchScreen('results');
                setActiveTab('search');
              }}
            />
          ) : null}

          {activeTab === 'search' ? (
            searchScreen === 'board' ? (
              <BoardPage onBack={handleBoardBack} />
            ) : (
              <SearchPage
                searchInput={searchInput}
                activeKeyword={activeKeyword}
                hasTokyoResults={hasTokyoResults}
                onBack={() => setActiveTab('home')}
                onOpenBoard={() => {
                  setBoardOrigin('results');
                  setSearchScreen('board');
                }}
                onSearchInputChange={setSearchInput}
                onSubmitSearch={handleSearchSubmit}
              />
            )
          ) : null}

          {activeTab === 'collections' ? <CollectionsPage /> : null}
          {activeTab === 'profile'
            ? profileScreen === 'overview'
              ? (
                <ProfilePage
                  onOpenCollections={() => setActiveTab('collections')}
                  onOpenAlbumDetail={() => setProfileScreen('album-detail')}
                  onOpenAsk={openBoardFromProfile}
                />
              )
              : (
                <AlbumDetailPage
                  onBack={() => setProfileScreen('overview')}
                  onOpenAsk={openBoardFromAlbumDetail}
                />
              )
            : null}
        </main>

        {activeTab !== 'search' && !(activeTab === 'profile' && profileScreen === 'album-detail') ? (
          <BottomTabBar activeTab={activeTab} onChange={setActiveTab} />
        ) : null}
      </div>
    </div>
  );
}

export default App;
