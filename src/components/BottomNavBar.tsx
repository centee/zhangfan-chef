import React from 'react';
import { BookOpen, Home, MessageCircleMore, ShoppingBasket, User } from 'lucide-react';
import type { TabKey } from '../types/kitchen';

interface BottomNavBarProps {
  activeTab: TabKey;
  onChangeTab: (tab: TabKey) => void;
}

const NAV_ITEMS: { key: TabKey; label: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { key: 'ingredients', label: '食材', Icon: ShoppingBasket },
  { key: 'recipes', label: '食谱', Icon: BookOpen },
  { key: 'home', label: '首页', Icon: Home },
  { key: 'community', label: '社区', Icon: MessageCircleMore },
  { key: 'profile', label: '我的', Icon: User },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, onChangeTab }) => {
  return (
    <nav
      aria-label="底部主导航"
      className="fixed bottom-0 left-0 right-0 z-30 h-[72px] bg-[#FAFAF6]/95 backdrop-blur-md border-t border-[#E8EFE3] grid grid-cols-5 items-center px-2"
    >
      {NAV_ITEMS.map(({ key, label, Icon }) => {
        const isActive = activeTab === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChangeTab(key)}
            className="flex flex-col items-center justify-center min-h-[48px] cursor-pointer group focus:outline-none"
            aria-current={isActive ? 'page' : undefined}
          >
            <span
              className={`w-12 h-8 rounded-full flex items-center justify-center transition-colors duration-200 ${
                isActive
                  ? 'bg-[#D9E5D1] text-[#42483F]'
                  : 'text-[#7B8376] group-hover:bg-[#E8EFE3]/60'
              }`}
            >
              <Icon className="w-[20px] h-[20px]" strokeWidth={isActive ? 2.2 : 1.8} />
            </span>
            <span
              className={`text-[11px] mt-0.5 leading-tight transition-colors ${
                isActive ? 'font-bold text-[#42483F]' : 'font-normal text-[#8A9185]'
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
