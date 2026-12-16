import React, { useState } from 'react';
import {
  CheckCircle2,
  Search,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import type { MarketProduct } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface MarketPageProps {
  products: MarketProduct[];
  purchasedIds: string[];
  onBack: () => void;
  onPurchaseItem: (product: MarketProduct) => void;
}

const MARKET_CATEGORIES = ['全部', '食材', '水果', '酱料', '创新菜谱'] as const;

export const MarketPage: React.FC<MarketPageProps> = ({
  products,
  purchasedIds,
  onBack,
  onPurchaseItem,
}) => {
  const [category, setCategory] = useState<string>('全部');
  const [query, setQuery] = useState('');

  const filteredProducts = products.filter((item) => {
    const matchCategory = category === '全部' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.seller.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  return (
    <div
      className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]"
      aria-label="掌饭风物市集"
    >
      <SubPageHeader
        title="掌饭风物市集"
        onBack={onBack}
        rightSlot={
          purchasedIds.length > 0 ? (
            <span className="text-[11px] font-semibold text-[#5B7350] bg-[#E8EFE3] px-2.5 py-1 rounded-full tabular-nums">
              已购 {purchasedIds.length}
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[#A45D41] bg-[#FDF0EA] px-2.5 py-1 rounded-full">
              优选好物
            </span>
          )
        }
      />

      {/* 顶部简介、搜索与分类筛选 */}
      <div className="shrink-0 px-4 pt-3 pb-2.5 bg-[#FAFAF6] border-b border-[#E8EFE3] space-y-2.5">
        <div className="flex items-center gap-2 rounded-[14px] bg-[#FDF0EA]/80 border border-[#E99A68]/30 px-3 py-2">
          <Store className="w-4 h-4 text-[#E99A68] shrink-0" />
          <p className="text-[11.5px] text-[#7A5440] leading-snug">
            优选应季食材、手工酱料与厨友配方（体验下单 · 不会产生真实扣款）
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索市集好物、摊主或分类"
            className="w-full bg-white border border-[#E8EFE3] rounded-full pl-9 pr-8 py-1.5 text-[12.5px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空市集搜索"
              className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {MARKET_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[#91A982] text-white'
                  : 'bg-[#E8EFE3]/80 text-[#5C6657] hover:bg-[#dce7d5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 独立滚动商品列表区 */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-24 space-y-2.5">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-2.5">
            <p className="text-[13px] text-[#8A9185]">当前筛选条件下暂无市集商品</p>
            <button
              type="button"
              onClick={() => {
                setCategory('全部');
                setQuery('');
              }}
              className="px-3.5 py-1.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12px] font-semibold cursor-pointer"
            >
              查看全部好物
            </button>
          </div>
        ) : (
          filteredProducts.map((item) => {
            const bought = purchasedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)] flex items-center gap-3"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-22 h-22 rounded-[13px] object-cover shrink-0 bg-[#E8EFE3]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#E8EFE3] text-[#5B7350] font-medium shrink-0">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-[#8A9185] truncate">
                        {item.seller}
                      </span>
                    </div>
                    <span className="text-[10.5px] text-[#8A9185] tabular-nums shrink-0">
                      已售 {item.sales}
                    </span>
                  </div>

                  <h2 className="text-[14px] font-bold text-[#42483F] line-clamp-2 leading-snug mt-1">
                    {item.title}
                  </h2>

                  <div className="flex items-center justify-between gap-2 mt-2.5">
                    <div className="text-[#E99A68] font-bold text-[15px] tabular-nums">
                      ¥{item.price}
                      <span className="text-[11px] font-normal text-[#8A9185] ml-1">
                        / {item.unit}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!bought) {
                          onPurchaseItem(item);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0 ${
                        bought
                          ? 'bg-[#E8EFE3] text-[#5B7350]'
                          : 'bg-[#E99A68] text-[#42483F] hover:bg-[#e18d58]'
                      }`}
                    >
                      {bought ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>已下单</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>买一份</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
