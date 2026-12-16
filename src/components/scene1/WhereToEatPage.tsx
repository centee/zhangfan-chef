import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Film,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { RegionalDishItem, RestaurantItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface WhereToEatPageProps {
  city: string;
  dish: RegionalDishItem;
  isLiked: boolean;
  isFavorited: boolean;
  onBack: () => void;
  onOpenCityPicker?: () => void;
  onOpenDishDetail?: (dishId: string) => void;
  onToggleLike: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddRestaurant: (dishId: string, shop: RestaurantItem) => void;
}

export const WhereToEatPage: React.FC<WhereToEatPageProps> = ({
  city,
  dish,
  isLiked,
  isFavorited,
  onBack,
  onOpenCityPicker,
  onOpenDishDetail,
  onToggleLike,
  onToggleFavorite,
  onAddRestaurant,
}) => {
  const [navTarget, setNavTarget] = useState<RestaurantItem | null>(null);
  const [isAddShopOpen, setIsAddShopOpen] = useState(false);

  const [shopName, setShopName] = useState('');
  const [branch, setBranch] = useState('');
  const [address, setAddress] = useState('');

  const handleAddShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) return;

    onAddRestaurant(dish.id, {
      id: `rest-added-${Date.now()}`,
      name: shopName.trim(),
      branch: branch.trim() || '推荐门店',
      distanceKm: '1.9 km',
      rating: 4.7,
      address: address.trim() || `${city}热心厨友补充位置`,
      avgPrice: '¥38/人',
      openHours: '10:00 - 21:30',
    });

    setShopName('');
    setBranch('');
    setAddress('');
    setIsAddShopOpen(false);
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      <SubPageHeader
        title="去哪吃"
        onBack={onBack}
        rightSlot={
          onOpenCityPicker ? (
            <button
              type="button"
              onClick={onOpenCityPicker}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5B7350] bg-[#E8EFE3] hover:bg-[#dce7d5] px-2.5 py-1 rounded-full cursor-pointer transition-colors"
              aria-label="切换城市"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{city}</span>
            </button>
          ) : undefined
        }
      />

      <div className="px-4 pt-3 pb-24 space-y-4">
        {/* Selected dish card (clickable to open full-screen dish detail) */}
        <div
          onClick={() => onOpenDishDetail?.(dish.id)}
          role={onOpenDishDetail ? 'button' : undefined}
          tabIndex={onOpenDishDetail ? 0 : undefined}
          onKeyDown={(e) => {
            if (onOpenDishDetail && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onOpenDishDetail(dish.id);
            }
          }}
          className={`bg-[#E8EFE3]/75 rounded-[20px] p-3.5 flex items-center gap-3 ${
            onOpenDishDetail ? 'cursor-pointer hover:bg-[#E8EFE3] transition-colors' : ''
          }`}
        >
          <div className="w-20 h-20 rounded-[14px] overflow-hidden shrink-0 bg-white border border-[#E8EFE3] flex items-center justify-center">
            {dish.image ? (
              <img
                src={dish.image}
                alt={dish.title}
                referrerPolicy="no-referrer"
                className={
                  dish.isLocalDemo || dish.recommenderType === 'merchant'
                    ? 'w-full h-full object-contain'
                    : 'w-full h-full object-cover'
                }
              />
            ) : (
              <Film className="w-7 h-7 text-[#91A982]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-bold text-[#42483F] truncate">{dish.title}</h2>
              {onOpenDishDetail && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#5B7350] shrink-0">
                  <span>详情</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
            <p className="text-[12px] text-[#687063] mt-0.5 line-clamp-1">{dish.subtitle}</p>
            <div className="flex items-center gap-3 mt-2 text-[12px] text-[#7B8376] tabular-nums">
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5" />
                {dish.comments}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLike(dish.id);
                }}
                className={`inline-flex items-center gap-1 cursor-pointer ${
                  isLiked ? 'text-[#E99A68] font-medium' : ''
                }`}
              >
                <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
                {dish.likes + (isLiked ? 1 : 0)}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(dish.id);
                }}
                className={`inline-flex items-center gap-1 cursor-pointer ${
                  isFavorited ? 'text-[#5B7350] font-medium' : ''
                }`}
              >
                <Star className="w-3.5 h-3.5" fill={isFavorited ? 'currentColor' : 'none'} />
                收藏
              </button>
            </div>
          </div>
        </div>

        {/* Restaurants list */}
        <div className="space-y-2.5">
          {dish.city !== city && (
            <div className="bg-[#F7EFE8]/85 border border-[#E99A68]/25 rounded-[14px] px-3 py-2 text-[11.5px] text-[#7C5B44]">
              当前城市为「{city}」，暂未收录本地门店，以下为「{dish.title}」在{dish.city}的推荐门店，欢迎点击底部补充 {city} 门店。
            </div>
          )}

          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[#42483F]">
              {dish.city === city ? `可以在 ${city} 这些店里吃到` : '可以在这些店里吃到'}
            </h3>
            <span className="text-[11.5px] text-[#8A9185] tabular-nums">
              共 {dish.restaurants.length} 家好店
            </span>
          </div>

          {dish.restaurants.map((rest) => (
            <div
              key={rest.id}
              className="bg-white rounded-[18px] p-3.5 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)] flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-bold text-[#42483F] truncate">
                    {rest.name}（{rest.branch}）
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-[#687063] mt-1 tabular-nums">
                  <span>距离你 {rest.distanceKm}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 text-[#D88246] font-medium">
                    <Star className="w-3 h-3 fill-current" />
                    好评 {rest.rating.toFixed(1)}
                  </span>
                  <span>·</span>
                  <span>{rest.avgPrice}</span>
                </div>
                <div className="text-[11.5px] text-[#8A9185] mt-1 flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{rest.address}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNavTarget(rest)}
                className="px-3.5 py-2 rounded-full bg-[#91A982] hover:bg-[#819a72] text-white text-[12px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
              >
                <span>导航</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA: 我还知道这些店里也能吃到！+ */}
      <div className="sticky bottom-0 left-0 right-0 z-20 p-3.5 bg-gradient-to-t from-[#FAFAF6] via-[#FAFAF6] to-transparent">
        <button
          type="button"
          onClick={() => setIsAddShopOpen(true)}
          className="w-full py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13.5px] font-semibold shadow-[0_6px_18px_rgba(233,154,104,0.3)] flex items-center justify-center gap-1 cursor-pointer"
        >
          <span>我还知道这些店里也能吃到！</span>
          <Plus className="w-4 h-4" strokeWidth={2.5} />
        </button>
      </div>

      {/* Simulated Navigation Sheet */}
      <AnimatePresence>
        {navTarget && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNavTarget(null)}
              className="absolute inset-0 bg-[#42483F]/30 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] p-4 space-y-3.5 border-t border-[#E8EFE3]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Navigation className="w-4.5 h-4.5 text-[#91A982]" />
                  <h3 className="text-[15.5px] font-bold text-[#42483F]">
                    路线预览 · {navTarget.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setNavTarget(null)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#E8EFE3]/70 rounded-[18px] p-3.5 space-y-2 text-[12.5px] text-[#42483F]">
                {navTarget.mockLatLng && navTarget.isMockData === false ? (
                  <div className="flex items-center justify-between font-semibold tabular-nums">
                    <span>
                      定位坐标：纬度 {navTarget.mockLatLng.lat.toFixed(4)}，经度{' '}
                      {navTarget.mockLatLng.lng.toFixed(4)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between font-semibold">
                    <span>预计步行约 18 分钟（{navTarget.distanceKm}）</span>
                    <span className="text-[#5B7350]">骑行约 7 分钟</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-[#687063]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{navTarget.address}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#687063]">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>营业时间：{navTarget.openHours}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNavTarget(null)}
                className="w-full py-2.5 rounded-full bg-[#91A982] text-white text-[13.5px] font-semibold cursor-pointer"
              >
                收到路线，准备出发
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Restaurant Modal */}
      <AnimatePresence>
        {isAddShopOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddShopOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              onSubmit={handleAddShop}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] p-4 space-y-3 border-t border-[#E8EFE3]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F]">
                  补充「{dish.title}」宝藏门店
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddShopOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="店铺名称（如：胡同栗子王）"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
              />
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="分店或商圈（如：朝阳门店）"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="具体地址（选填）"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#E99A68] text-[#42483F] text-[13.5px] font-semibold cursor-pointer"
              >
                提交店铺位置
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
