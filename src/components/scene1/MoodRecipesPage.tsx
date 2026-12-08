import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { MOOD_OPTIONS, RECIPES } from '../../data/kitchenData';
import type { CitySeasonalInfo, MoodId, Recipe } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';
import { MoodFaceIcon } from '../MoodFaceIcon';
import {
  MoodRecipeCategoryTabs,
  matchesMoodRecipeCategory,
  type MoodRecipeCategory,
} from './MoodRecipeCategoryTabs';

interface MoodRecipesPageProps {
  mood: MoodId;
  cityInfo: CitySeasonalInfo;
  extraRecipes?: Recipe[];
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  activeCategory?: MoodRecipeCategory;
  onChangeCategory?: (category: MoodRecipeCategory) => void;
  onOpenCityPicker?: () => void;
  onBack: () => void;
  onSelectMood: (mood: MoodId) => void;
  onToggleLikeRecipe: (id: string) => void;
  onToggleSaveRecipe: (id: string) => void;
  onOpenRecipe: (recipeId: string) => void;
  onAskChefWithPrompt: (prompt: string) => void;
}

export const MoodRecipesPage: React.FC<MoodRecipesPageProps> = ({
  mood,
  cityInfo,
  extraRecipes = [],
  likedRecipeIds,
  savedRecipeIds,
  activeCategory: controlledCategory,
  onChangeCategory,
  onOpenCityPicker,
  onBack,
  onSelectMood,
  onToggleLikeRecipe,
  onToggleSaveRecipe,
  onOpenRecipe,
  onAskChefWithPrompt,
}) => {
  const [localCategory, setLocalCategory] = useState<MoodRecipeCategory>('全部');
  const activeCategory = controlledCategory ?? localCategory;
  const setActiveCategory = (next: MoodRecipeCategory) => {
    setLocalCategory(next);
    onChangeCategory?.(next);
  };

  const activeMood =
    MOOD_OPTIONS.find((m) => m.id === mood) ?? MOOD_OPTIONS[0];

  const allRecipes = useMemo(() => {
    const map = new Map<string, Recipe>();
    [...RECIPES, ...extraRecipes].forEach((r) => {
      if (!map.has(r.id)) map.set(r.id, r);
    });
    return Array.from(map.values());
  }, [extraRecipes]);

  const matchedRecipes = useMemo(() => {
    return activeMood.matchedRecipeIds
      .map((id) => allRecipes.find((r) => r.id === id))
      .filter((r): r is Recipe => Boolean(r));
  }, [activeMood, allRecipes]);

  const visibleRecipes = useMemo(() => {
    return matchedRecipes.filter((r) =>
      matchesMoodRecipeCategory(r, activeCategory)
    );
  }, [matchedRecipes, activeCategory]);

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6]">
      <SubPageHeader
        title="心情食谱推荐"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={() =>
              onAskChefWithPrompt(
                `我今天心情「${activeMood.label}」，结合${cityInfo.city}${cityInfo.weather}${cityInfo.temp}，还能给我推荐什么适合的食谱？`
              )
            }
            className="px-2.5 py-1 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3 h-3" />
            <span>问小厨</span>
          </button>
        }
      />

      <div className="px-4 pt-3.5 pb-12 space-y-4">
        {/* 当前心情头部与快速切换栏 */}
        <section
          aria-label="当前心情"
          className="bg-[#E8EFE3] rounded-[22px] p-4 space-y-3.5"
        >
          <div className="flex items-start gap-3">
            <div
              className="w-13 h-13 rounded-full flex items-center justify-center shrink-0 shadow-xs ring-2 ring-[#91A982]/40 ring-offset-2 ring-offset-[#E8EFE3]"
              style={{ backgroundColor: activeMood.circleBg }}
            >
              <MoodFaceIcon mood={activeMood.id} className="w-7.5 h-7.5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[19px] font-bold text-[#42483F] leading-tight">
                  {activeMood.headline}
                </h2>
                <span className="text-[11px] font-semibold text-[#5B7350] bg-[#FAFAF6] px-2.5 py-0.5 rounded-full shrink-0 tabular-nums">
                  {matchedRecipes.length} 道推荐
                </span>
              </div>
              <p className="text-[12.5px] text-[#5C6657] mt-1 leading-relaxed">
                {activeMood.moodNote}
              </p>
              <div className="mt-1.5">
                {onOpenCityPicker ? (
                  <button
                    type="button"
                    onClick={onOpenCityPicker}
                    aria-label="切换城市"
                    className="inline-flex items-center gap-1 text-[11px] text-[#5B7350] bg-[#FAFAF6]/90 hover:bg-white px-2 py-0.5 rounded-full cursor-pointer transition-colors"
                  >
                    <MapPin className="w-3 h-3 text-[#E99A68]" />
                    <span>
                      {cityInfo.city} · {cityInfo.weather} {cityInfo.temp}
                    </span>
                    <ChevronRight className="w-3 h-3 text-[#8A9185]" />
                  </button>
                ) : (
                  <div className="text-[11px] text-[#8A9185]">
                    {cityInfo.city} · {cityInfo.weather} {cityInfo.temp}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 切换其他心情（分类标签与心情相互独立） */}
          <div className="pt-2.5 border-t border-[#91A982]/20">
            <div className="grid grid-cols-5 gap-1.5">
              {MOOD_OPTIONS.map((item) => {
                const isActive = item.id === activeMood.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectMood(item.id)}
                    aria-pressed={isActive}
                    className={`flex flex-col items-center py-1.5 rounded-2xl transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#FAFAF6] shadow-xs ring-1 ring-[#91A982]/40'
                        : 'hover:bg-[#FAFAF6]/55'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: item.circleBg }}
                    >
                      <MoodFaceIcon mood={item.id} className="w-4.5 h-4.5" />
                    </div>
                    <span
                      className={`text-[11px] mt-1 ${
                        isActive
                          ? 'font-bold text-[#42483F]'
                          : 'font-normal text-[#687063]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 所有心情共用的固定食谱分类标签栏 */}
        <MoodRecipeCategoryTabs
          activeCategory={activeCategory}
          onChangeCategory={setActiveCategory}
        />

        {/* 全屏食谱推荐列表 */}
        <section aria-label="推荐食谱列表" className="space-y-3.5">
          {visibleRecipes.length === 0 ? (
            <div className="bg-white rounded-[22px] p-8 text-center border border-[#E8EFE3] space-y-3">
              <p className="text-[13px] text-[#8A9185]">
                「{activeMood.label}」心情下暂无「{activeCategory}」食谱
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('全部')}
                className="px-4 py-1.5 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-semibold cursor-pointer transition-colors"
              >
                查看全部推荐
              </button>
            </div>
          ) : (
            visibleRecipes.map((recipe, idx) => {
              const isLiked = likedRecipeIds.includes(recipe.id);
              const isSaved = savedRecipeIds.includes(recipe.id);

              return (
                <article
                  key={recipe.id}
                  onClick={() => onOpenRecipe(recipe.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenRecipe(recipe.id);
                    }
                  }}
                  className="bg-white rounded-[22px] overflow-hidden border border-[#E8EFE3] shadow-[0_4px_16px_rgba(66,72,63,0.05)] hover:border-[#91A982]/65 transition-all cursor-pointer group"
                >
                  <div className="relative aspect-[16/9] bg-[#E8EFE3] overflow-hidden">
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#262B24]/30 via-transparent to-transparent" />

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {idx === 0 && activeCategory === '全部' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E99A68] text-[#42483F] text-[10.5px] font-bold shadow-xs">
                          此刻首选
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FAFAF6]/90 backdrop-blur-xs text-[#5B7350] text-[10.5px] font-medium">
                        {recipe.categoryLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSaveRecipe(recipe.id);
                      }}
                      className={`absolute top-3 right-3 px-2.5 py-1.5 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 shadow-xs cursor-pointer transition-colors ${
                        isSaved
                          ? 'bg-[#91A982] text-white'
                          : 'bg-[#FAFAF6]/90 text-[#42483F] hover:bg-white'
                      }`}
                      aria-label={isSaved ? `取消收藏 ${recipe.title}` : `收藏 ${recipe.title}`}
                    >
                      <Star
                        className="w-3.5 h-3.5"
                        fill={isSaved ? 'currentColor' : 'none'}
                      />
                      <span>{isSaved ? '已收藏' : '收藏'}</span>
                    </button>
                  </div>

                  <div className="p-3.5 space-y-2.5">
                    <div>
                      <h3 className="text-[17px] font-bold text-[#42483F] leading-snug group-hover:text-[#5B7350] transition-colors">
                        {recipe.title}
                      </h3>
                      <p className="text-[12.5px] text-[#687063] mt-1 line-clamp-2 leading-relaxed">
                        {recipe.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#FAFAF6] text-[12px] text-[#7B8376]">
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#91A982]" />
                          {recipe.duration}
                        </span>
                        <span>·</span>
                        <span>{recipe.difficulty}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-[#E99A68]" />
                          {recipe.calories}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLikeRecipe(recipe.id);
                          }}
                          className={`inline-flex items-center gap-1 cursor-pointer ${
                            isLiked ? 'text-[#E99A68] font-semibold' : 'text-[#8A9185] hover:text-[#42483F]'
                          }`}
                          aria-label={`点赞 ${recipe.title}`}
                        >
                          <Heart
                            className="w-4 h-4"
                            fill={isLiked ? 'currentColor' : 'none'}
                          />
                        </button>

                        <span className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#5B7350]">
                          <span>做法详情</span>
                          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
};
