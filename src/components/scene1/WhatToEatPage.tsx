import React, { useState } from 'react';
import {
  Bookmark,
  ChefHat,
  Heart,
  MapPin,
  MessageCircle,
  Plus,
  Store,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FOOD_IMAGES } from '../../data/kitchenData';
import type { RegionalDishItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface WhatToEatPageProps {
  city: string;
  dishes: RegionalDishItem[];
  likedIds: string[];
  favoritedIds: string[];
  onBack: () => void;
  onOpenCityPicker: () => void;
  onToggleLike: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onCookAtHome: (recipeId: string) => void;
  onWhereToEat: (dishId: string) => void;
  onAddRecommendDish: (dish: RegionalDishItem) => void;
}

export const WhatToEatPage: React.FC<WhatToEatPageProps> = ({
  city,
  dishes,
  likedIds,
  favoritedIds,
  onBack,
  onOpenCityPicker,
  onToggleLike,
  onToggleFavorite,
  onCookAtHome,
  onWhereToEat,
  onAddRecommendDish,
}) => {
  const [isRecommendOpen, setIsRecommendOpen] = useState(false);
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [shopName, setShopName] = useState('');
  const [onlyStore, setOnlyStore] = useState(false);

  const cityDishes = dishes.filter((d) => d.city === city);
  const displayDishes = cityDishes.length > 0 ? cityDishes : dishes;

  const handleRecommendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim()) return;

    const newDish: RegionalDishItem = {
      id: `reg-user-${Date.now()}`,
      city,
      title: dishName.trim(),
      subtitle: dishDesc.trim() || `${city}街头人气好味道，值得一试。`,
      recommenderType: 'user',
      recommenderName: '用户 掌饭生活家 推荐',
      image: FOOD_IMAGES.contestBanner,
      likes: 1,
      favorites: 1,
      comments: 0,
      canCookAtHome: !onlyStore,
      linkedRecipeId: !onlyStore ? 'pumpkin-chestnut-bake' : undefined,
      restaurants: [
        {
          id: `rest-user-${Date.now()}`,
          name: shopName.trim() || `${city}本地风味小馆`,
          branch: '市中心店',
          distanceKm: '1.6 km',
          rating: 4.8,
          address: `${city}核心美食街区 66 号`,
          avgPrice: '¥45/人',
          openHours: '10:30 - 21:30',
        },
      ],
    };

    onAddRecommendDish(newDish);
    setDishName('');
    setDishDesc('');
    setShopName('');
    setOnlyStore(false);
    setIsRecommendOpen(false);
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      <SubPageHeader
        title={`${city}秋日吃点啥`}
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5B7350] bg-[#E8EFE3] px-2.5 py-1 rounded-full cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{city}</span>
          </button>
        }
      />

      <div className="px-4 pt-3 pb-24 space-y-3">
        <p className="text-[12px] text-[#8A9185]">
          结合 {city} 时令与厨友真实口碑推荐，可选自己做或找附近好店
        </p>

        {displayDishes.map((dish) => {
          const isLiked = likedIds.includes(dish.id);
          const isFav = favoritedIds.includes(dish.id);

          return (
            <div
              key={dish.id}
              className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)] flex gap-3"
            >
              <img
                src={dish.image}
                alt={dish.title}
                referrerPolicy="no-referrer"
                className="w-[92px] h-[92px] rounded-[13px] object-cover shrink-0 bg-[#E8EFE3]"
              />

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[15.5px] font-bold text-[#42483F] truncate">
                      {dish.title}
                    </h2>
                    <span
                      className={`text-[10.5px] px-2 py-0.5 rounded-full shrink-0 ${
                        dish.recommenderType === 'official'
                          ? 'bg-[#F7EFE8] text-[#A45D41]'
                          : 'bg-[#E8EFE3] text-[#5B7350]'
                      }`}
                    >
                      {dish.recommenderName}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#8A9185] mt-1 line-clamp-1">
                    {dish.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 mt-2.5">
                  <div className="flex items-center gap-2.5 text-[11.5px] text-[#8A9185] tabular-nums">
                    <span className="inline-flex items-center gap-0.5">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {dish.comments}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleLike(dish.id)}
                      className={`inline-flex items-center gap-0.5 cursor-pointer ${
                        isLiked ? 'text-[#E99A68]' : ''
                      }`}
                      aria-label="点赞"
                    >
                      <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(dish.id)}
                      className={`inline-flex items-center gap-0.5 cursor-pointer ${
                        isFav ? 'text-[#5B7350]' : ''
                      }`}
                      aria-label="收藏"
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {dish.canCookAtHome && dish.linkedRecipeId ? (
                      <button
                        type="button"
                        onClick={() => onCookAtHome(dish.linkedRecipeId!)}
                        className="px-2.5 py-1 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ChefHat className="w-3 h-3" />
                        <span>自己做</span>
                      </button>
                    ) : (
                      <span className="px-2 py-1 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] text-[#8A9185] text-[11px]">
                        仅到店吃
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onWhereToEat(dish.id)}
                      className="px-2.5 py-1 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Store className="w-3 h-3" />
                      <span>去哪吃</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA: + 我也要推荐 */}
      <div className="sticky bottom-0 left-0 right-0 z-20 p-3.5 bg-gradient-to-t from-[#FAFAF6] via-[#FAFAF6] to-transparent">
        <button
          type="button"
          onClick={() => setIsRecommendOpen(true)}
          className="w-full py-3 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[14px] font-semibold shadow-[0_6px_18px_rgba(145,169,130,0.35)] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>我也要推荐</span>
        </button>
      </div>

      {/* Recommend a regional dish modal */}
      <AnimatePresence>
        {isRecommendOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRecommendOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              onSubmit={handleRecommendSubmit}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] p-4 space-y-3 border-t border-[#E8EFE3]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F]">
                  推荐 {city} 时令好味道
                </h3>
                <button
                  type="button"
                  onClick={() => setIsRecommendOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <input
                type="text"
                required
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                placeholder="推荐菜品名称（如：蜂蜜烤红薯）"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
              />

              <input
                type="text"
                value={dishDesc}
                onChange={(e) => setDishDesc(e.target.value)}
                placeholder="一句话推荐理由..."
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
              />

              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="推荐门店名称（选填）"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
              />

              <label className="flex items-center gap-2 text-[12.5px] text-[#687063] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyStore}
                  onChange={(e) => setOnlyStore(e.target.checked)}
                  className="accent-[#91A982] w-4 h-4"
                />
                <span>仅分享店铺位置，不提供家庭食谱</span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#E99A68] text-[#42483F] text-[13.5px] font-semibold cursor-pointer"
              >
                发布推荐
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
