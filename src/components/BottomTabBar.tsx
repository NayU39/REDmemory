import { Plus } from 'lucide-react';
import { AppTab } from '../App';

interface BottomTabBarProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
}

const tabs: Array<{ id: AppTab; label: string; hint: string }> = [
  { id: 'home', label: '首页', hint: '' },
  { id: 'search', label: '市集', hint: '' },
  { id: 'collections', label: '消息', hint: '2' },
  { id: 'profile', label: '我', hint: '' },
];

export function BottomTabBar({ activeTab, onChange }: BottomTabBarProps) {
  return (
    <nav className="tab-bar" aria-label="底部导航">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            type="button"
            className={`tab-item${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(tab.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="tab-item__icon" aria-hidden="true">
              <span />
            </span>
            <span className="tab-item__label">{tab.label}</span>
            {tab.hint ? <span className="tab-item__hint">{tab.hint}</span> : null}
          </button>
        );
      })}
      <button type="button" className="tab-item tab-item--compose" aria-label="发布">
        <span className="tab-item__compose-plus" aria-hidden="true">
          <Plus size={30} strokeWidth={2.6} />
        </span>
      </button>
    </nav>
  );
}
