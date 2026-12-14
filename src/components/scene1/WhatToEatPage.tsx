import React, { useState } from 'react';
import {
  ChefHat,
  Compass,
  Film,
  Image as ImageIcon,
  LocateFixed,
  MapPin,
  Plus,
  Sparkles,
  Store,
  Sun,
  X,
} from 'lucide-react';
import { findProvinceByCity } from '../../data/chinaCitiesData';
import type { CitySeasonalInfo, RegionalDishItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

export type WhatToEatFilter = 'all' | 'cookable' | 'merchant';

interface WhatToEatPageProps {
  cityInfo: CitySeasonalInfo;
  provinceName?: string;
  dishes: RegionalDishItem[];
  likedIds: string[];
  favoritedIds: string[];
  activeDishFilter?: WhatToEatFilter;
  onDishFilterChange?: (filter: WhatToEatFilter) => void;
  recentMerchantFeedback?: string | null;
  onDismissMerchantFeedback?: () => void;
  onBack: () => void;
  onOpenCityPicker: () => void;
  onOpenMerchantUpload: () => void;
  onOpenDishDetail: (dishId: string) => void;
  onLearnDishRecipe?: (dish: RegionalDishItem) => void;
  onToggleLike: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onCookAtHome: (recipeId: string) => void;
  onWhereToEat: (dishId: string) => void;
}

type GeoStatus =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'coords'; lat: number; lng: number }
  | { kind: 'error'; message: string };

export const WhatToEatPage: React.FC<WhatToEatPageProps> = ({
  cityInfo,
  provinceName,
  dishes,
  activeDishFilter,
  onDishFilterChange,
  recentMerchantFeedback,
  onDismissMerchantFeedback,
  onBack,
  onOpenCityPicker,
  onOpenMerchantUpload,
  onOpenDishDetail,
  onLearnDishRecipe,
  onCookAtHome,
  onWhereToEat,
}) => {
  const [localFilter, setLocalFilter] = useState<WhatToEatFilter>('all');
  const currentFilter = activeDishFilter ?? localFilter;
  const setFilter = (next: WhatToEatFilter) => {
    setLocalFilter(next);
    onDishFilterChange?.(next);
  };

  const [geoStatus, setGeoStatus] = useState<GeoStatus>({ kind: 'idle' });

  const city = cityInfo.city;
  const resolvedProvince =
    provinceName || findProvinceByCity(city)?.name || undefined;

  // 严格按当前所属城市隔离：当前城市无数据时，回退参考列表绝不展示其他城市商家上传的菜谱
  const cityDishes = dishes.filter((d) => d.city === city);
  const isFallbackReference = cityDishes.length === 0;
  const baseDishes = isFallbackReference
    ? dishes.filter((d) => d.recommenderType !== 'merchant' && d.recommenderType !== 'user')
    : cityDishes;

  const filteredDishes = baseDishes.filter((d) => {
    if (currentFilter === 'merchant') return d.recommenderType === 'merchant';
    if (currentFilter === 'cookable') {
      const dishHasRecipe =
        d.hasRecipe !== undefined ? d.hasRecipe : Boolean(d.canCookAtHome && d.linkedRecipeId);
      return dishHasRecipe && Boolean(d.linkedRecipeId);
    }
    return true;
  });

  const handleRequestGeolocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus({
        kind: 'error',
        message: '当前浏览器不支持定位功能，请直接点击「切换城市」手动选择所在城市。',
      });
      return;
    }

    setGeoStatus({ kind: 'loading' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoStatus({
          kind: 'coords',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoStatus({
            kind: 'error',
            message:
              '定位权限被拒绝（浏览器定位需用户授权，且仅支持 HTTPS 或 localhost 环境）。你仍可通过「切换城市」手动选择城市。',
          });
        } else if (err.code === err.TIMEOUT) {
          setGeoStatus({
            kind: 'error',
            message:
              '定位请求超时，请确认浏览器定位授权正常或直接点击「切换城市」手动选择。',
          });
        } else {
          setGeoStatus({
            kind: 'error',
            message:
              '暂时无法获取当前位置信息（请检查设备定位权限与 HTTPS/localhost 环境），请手动选择城市。',
          });
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      <SubPageHeader
        title={`${city}吃点啥`}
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

      <div className="px-4 pt-3 pb-24 space-y-3.5">
        {recentMerchantFeedback && (
          <div
            role="status"
            className="bg-[#E8EFE3] border border-[#91A982]/45 rounded-[14px] px-3 py-2.5 flex items-start justify-between gap-2 text-[12px] text-[#42483F]"
          >
            <span className="leading-relaxed font-medium">{recentMerchantFeedback}</span>
            {onDismissMerchantFeedback && (
              <button
                type="button"
                onClick={onDismissMerchantFeedback}
                aria-label="关闭提示"
                className="text-[#687063] hover:text-[#42483F] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* 当前城市与时令概览卡 */}
        <section className="bg-white rounded-[22px] p-3.5 border border-[#E8EFE3] shadow-[0_2px_12px_rgba(66,72,63,0.05)] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-[18px] font-bold text-[#42483F]">{city}</h2>
                {resolvedProvince && (
                  <span className="text-[11.5px] text-[#7A8375] bg-[#FAFAF6] border border-[#E8EFE3] px-2 py-0.5 rounded-full">
                    {resolvedProvince}
                  </span>
                )}
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    cityInfo.isDemoReference
                      ? 'bg-[#F7EFE8] text-[#A45D41] border border-[#E99A68]/35'
                      : 'bg-[#E8EFE3] text-[#5B7350]'
                  }`}
                >
                  {cityInfo.isDemoReference ? '演示时令参考' : '城市精选时令'}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-1.5 text-[12px] text-[#687063] flex-wrap">
                <span className="inline-flex items-center gap-1 font-medium text-[#5B7350]">
                  <Sparkles className="w-3.5 h-3.5" />
                  {cityInfo.seasonName || cityInfo.seasonalTag}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Sun className="w-3.5 h-3.5 text-[#D88246]" />
                  {cityInfo.weather} {cityInfo.temp}
                  {cityInfo.isDemoReference && '（参考）'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCityPicker}
              className="flex-1 py-2 px-3 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#5B7350]" />
              <span>切换城市</span>
            </button>

            <button
              type="button"
              onClick={handleRequestGeolocation}
              disabled={geoStatus.kind === 'loading'}
              className="flex-1 py-2 px-3 rounded-full bg-[#FAFAF6] hover:bg-[#E8EFE3]/55 border border-[#D8E1D2] text-[#42483F] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#A45D41]" />
              <span>{geoStatus.kind === 'loading' ? '定位中...' : '获取当前位置'}</span>
            </button>
          </div>

          {geoStatus.kind === 'coords' && (
            <div className="bg-[#F7EFE8]/90 border border-[#E99A68]/40 rounded-[14px] p-3 space-y-2 text-[12px] text-[#6E513B]">
              <p className="leading-relaxed">
                已获取浏览器位置坐标：纬度{' '}
                <strong className="tabular-nums">{geoStatus.lat.toFixed(4)}</strong>，经度{' '}
                <strong className="tabular-nums">{geoStatus.lng.toFixed(4)}</strong>。
                浏览器定位仅返回经纬度，当前原型未接入逆地理编码服务，无法自动识别具体城市名称，请手动确认或选择所在城市。
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenCityPicker}
                  className="px-3 py-1.5 rounded-full bg-[#E99A68] text-[#42483F] text-[11.5px] font-semibold cursor-pointer"
                >
                  去确认/切换城市
                </button>
                <button
                  type="button"
                  onClick={() => setGeoStatus({ kind: 'idle' })}
                  className="px-2.5 py-1.5 rounded-full bg-white text-[#7A8375] text-[11.5px] cursor-pointer"
                >
                  保留当前「{city}」
                </button>
              </div>
            </div>
          )}

          {geoStatus.kind === 'error' && (
            <div className="bg-[#FDF0EA] border border-[#E99A68]/45 rounded-[14px] p-3 space-y-2 text-[12px] text-[#9E492D]">
              <p className="leading-relaxed">{geoStatus.message}</p>
              <button
                type="button"
                onClick={onOpenCityPicker}
                className="px-3 py-1.5 rounded-full bg-white border border-[#E99A68]/50 text-[#9E492D] text-[11.5px] font-semibold cursor-pointer"
              >
                手动选择城市
              </button>
            </div>
          )}
        </section>

        {/* 当地时令美食板块 */}
        <section className="bg-white rounded-[22px] p-3.5 border border-[#E8EFE3] shadow-[0_2px_12px_rgba(66,72,63,0.04)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#5B7350]" />
              <h3 className="text-[15px] font-bold text-[#42483F]">
                {city} · 当地时令美食
              </h3>
            </div>
            <span className="text-[11px] text-[#7A8375]">{cityInfo.seasonalTag}</span>
          </div>

          {cityInfo.seasonalIntro && (
            <p className="text-[12px] text-[#687063] leading-relaxed">
              {cityInfo.seasonalIntro}
            </p>
          )}

          {/* 当季推荐食材 */}
          {cityInfo.seasonalIngredients && cityInfo.seasonalIngredients.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[12px] font-semibold text-[#5A6256]">时令好食材</div>
              <div className="grid grid-cols-3 gap-2">
                {cityInfo.seasonalIngredients.map((ing) => (
                  <div
                    key={ing.name}
                    className="bg-[#FAFAF6] border border-[#E8EFE3] rounded-[13px] p-2"
                  >
                    <div className="text-[12px] font-bold text-[#42483F] truncate">
                      {ing.name}
                    </div>
                    <p className="text-[10.5px] text-[#7A8375] mt-0.5 line-clamp-2 leading-snug">
                      {ing.tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 当地主打时令风味卡 */}
          <div className="bg-[#F7EFE8]/75 border border-[#E99A68]/30 rounded-[16px] p-2.5 flex items-center gap-3">
            <img
              src={cityInfo.featuredImage}
              alt={cityInfo.featuredTitle}
              referrerPolicy="no-referrer"
              className="w-[74px] h-[74px] rounded-[12px] object-cover shrink-0 bg-[#E8EFE3]"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[10.5px] font-semibold text-[#A45D41]">
                {cityInfo.isDemoReference ? '时令主打菜（演示参考）' : '时令主打菜'}
              </div>
              <div className="text-[14.5px] font-bold text-[#42483F] truncate mt-0.5">
                {cityInfo.featuredTitle}
              </div>
              <p className="text-[11.5px] text-[#6E5C4E] line-clamp-1 mt-0.5">
                {cityInfo.featuredSubtitle}
              </p>
              <button
                type="button"
                onClick={() => onCookAtHome(cityInfo.featuredDishId)}
                className="mt-1.5 px-2.5 py-1 rounded-full bg-[#E99A68] text-[#42483F] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChefHat className="w-3 h-3" />
                <span>查看时令做法</span>
              </button>
            </div>
          </div>

          {/* 更多本地时令风味 */}
          {cityInfo.extraDelicacies.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {cityInfo.extraDelicacies.map((item) => (
                <div
                  key={item.name}
                  className="bg-[#E8EFE3]/55 rounded-[13px] px-2.5 py-2 border border-[#E8EFE3]"
                >
                  <div className="text-[12.5px] font-bold text-[#42483F] truncate">
                    {item.name}
                  </div>
                  <p className="text-[11px] text-[#687063] mt-0.5 line-clamp-2 leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 菜谱与商家上传列表 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#42483F]">
              {city} 特色菜谱与好店
            </h3>

            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'cookable', label: '自己做' },
                  { id: 'merchant', label: '商家推荐' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                    currentFilter === tab.id
                      ? 'bg-[#91A982] text-white'
                      : 'bg-white border border-[#E8EFE3] text-[#687063]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isFallbackReference && (
            <div className="bg-[#F7EFE8]/85 border border-[#E99A68]/30 rounded-[14px] px-3 py-2 text-[11.5px] text-[#7C5B44] leading-relaxed">
              当前城市「{city}」暂无专属菜谱推荐，以下展示平台基础参考菜谱（所选城市保持「{city}」不变，已严格隔离其他城市商家菜谱）。你可以点击下方「我也要推荐」为「{city}」推荐本地特色菜品。
            </div>
          )}

          {filteredDishes.length === 0 ? (
            <div className="bg-white rounded-[18px] p-5 border border-[#E8EFE3] text-center space-y-2">
              <p className="text-[13px] font-medium text-[#5A6256]">
                当前筛选下「{city}」暂无匹配推荐
              </p>
              <div className="flex items-center justify-center gap-2">
                {currentFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="px-3 py-1.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12px] font-medium cursor-pointer"
                  >
                    查看全部
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenMerchantUpload}
                  className="px-3 py-1.5 rounded-full bg-[#E99A68] text-[#42483F] text-[12px] font-semibold cursor-pointer"
                >
                  我也要推荐「{city}」美食
                </button>
              </div>
            </div>
          ) : (
            filteredDishes.map((dish) => {
              const isMerchant = dish.recommenderType === 'merchant';
              const hasVideo = dish.mediaType === 'video' || Boolean(dish.videoUrl);
              const mediaCount = dish.mediaGallery?.length ?? 0;
              const dishHasRecipe =
                dish.hasRecipe !== undefined
                  ? dish.hasRecipe
                  : Boolean(dish.canCookAtHome && dish.linkedRecipeId);

              return (
                <div
                  key={dish.id}
                  className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)] flex gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDishDetail(dish.id)}
                    className="relative w-[94px] h-[94px] rounded-[13px] overflow-hidden shrink-0 bg-[#FAFAF6] border border-[#E8EFE3] cursor-pointer flex items-center justify-center"
                    aria-label={`查看 ${dish.title} 详情`}
                  >
                    {dish.image ? (
                      <img
                        src={dish.image}
                        alt={dish.title}
                        referrerPolicy="no-referrer"
                        className={
                          dish.isLocalDemo || isMerchant
                            ? 'w-full h-full object-contain'
                            : 'w-full h-full object-cover'
                        }
                      />
                    ) : (
                      <Film className="w-7 h-7 text-[#91A982]" />
                    )}
                    {hasVideo && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-full bg-black/65 text-white text-[9.5px] inline-flex items-center gap-0.5">
                        <Film className="w-2.5 h-2.5" />
                        <span>视频</span>
                      </span>
                    )}
                    {!hasVideo && mediaCount > 1 && (
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-full bg-black/55 text-white text-[9.5px] inline-flex items-center gap-0.5 tabular-nums">
                        <ImageIcon className="w-2.5 h-2.5" />
                        <span>{mediaCount}</span>
                      </span>
                    )}
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <button
                      type="button"
                      onClick={() => onOpenDishDetail(dish.id)}
                      className="text-left w-full cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-[15.5px] font-bold text-[#42483F] truncate">
                          {dish.title}
                        </h4>
                        <span
                          className={`text-[10.5px] px-2 py-0.5 rounded-full shrink-0 inline-flex items-center gap-1 ${
                            isMerchant
                              ? 'bg-[#F7EFE8] text-[#A45D41] border border-[#E99A68]/40 font-semibold'
                              : dish.recommenderType === 'official'
                                ? 'bg-[#F7EFE8] text-[#A45D41]'
                                : 'bg-[#E8EFE3] text-[#5B7350]'
                          }`}
                        >
                          {isMerchant && <Store className="w-2.5 h-2.5" />}
                          <span>
                            {isMerchant
                              ? `商家 · ${dish.merchant || dish.recommenderName}`
                              : dish.recommenderName}
                          </span>
                        </span>
                      </div>

                      {isFallbackReference && (
                        <div className="mt-0.5">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAFAF6] border border-[#E8EFE3] text-[#8A9185]">
                            来自 {dish.city} 参考
                          </span>
                        </div>
                      )}

                      <p className="text-[12px] text-[#8A9185] mt-1 line-clamp-1">
                        {dish.subtitle}
                      </p>

                      {dish.recommendationReason && (
                        <p className="text-[11px] text-[#6D875E] mt-0.5 line-clamp-1">
                          特色：{dish.recommendationReason}
                        </p>
                      )}
                    </button>

                    <div className="flex items-center justify-start gap-2 mt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (dishHasRecipe) {
                            if (onLearnDishRecipe) {
                              onLearnDishRecipe(dish);
                            } else if (dish.linkedRecipeId) {
                              onCookAtHome(dish.linkedRecipeId);
                            }
                          } else {
                            onOpenDishDetail(dish.id);
                          }
                        }}
                        className={`px-3 py-1 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0 ${
                          dishHasRecipe
                            ? 'bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F]'
                            : 'bg-[#FAFAF6] hover:bg-[#E8EFE3]/60 border border-[#E8EFE3] text-[#687063]'
                        }`}
                      >
                        {dishHasRecipe && <ChefHat className="w-3 h-3" />}
                        <span>{dishHasRecipe ? '自己做' : '查看详情'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onWhereToEat(dish.id);
                        }}
                        className="px-3 py-1 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Store className="w-3 h-3" />
                        <span>去哪吃</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>

      {/* Bottom CTA: 统一入口「我也要推荐」直达全屏商家/菜品推荐页 */}
      <div className="sticky bottom-0 left-0 right-0 z-20 p-3.5 bg-gradient-to-t from-[#FAFAF6] via-[#FAFAF6] to-transparent">
        <button
          type="button"
          onClick={onOpenMerchantUpload}
          className="w-full py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14px] font-bold shadow-[0_6px_18px_rgba(233,154,104,0.35)] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>我也要推荐</span>
        </button>
      </div>
    </div>
  );
};
