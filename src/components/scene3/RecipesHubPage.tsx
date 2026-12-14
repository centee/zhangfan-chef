import React, { useEffect, useState } from 'react';
import {
  Filter,
  Flame,
  Heart,
  Refrigerator,
  RotateCcw,
  Search,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { RECIPES } from '../../data/kitchenData';
import {
  AUDIENCE_OPTIONS,
  DEFAULT_RECIPE_FILTER,
  DIFFICULTY_OPTIONS,
  FLAVOR_OPTIONS,
  METHOD_OPTIONS,
  SORT_OPTIONS,
  TIME_OPTIONS,
  countActiveRecipeFilters,
  filterAndSortRecipes,
  matchFridgeRecipes,
} from '../../data/scene3Data';
import type {
  PantryIngredient,
  Recipe,
  RecipeFilterState,
} from '../../types/kitchen';

interface RecipesHubPageProps {
  pantry: PantryIngredient[];
  extraRecipes?: Recipe[];
  recentCookedIds: string[];
  likedIds: string[];
  savedIds: string[];
  initialQuery?: string;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onOpenLearning: (recipe: Recipe) => void;
}

export const RecipesHubPage: React.FC<RecipesHubPageProps> = ({
  pantry,
  extraRecipes = [],
  recentCookedIds,
  likedIds,
  savedIds,
  initialQuery = '',
  onToggleLike,
  onToggleSave,
  onOpenLearning,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'all' | 'fridge'>('all');
  const [appliedFilter, setAppliedFilter] = useState<RecipeFilterState>(DEFAULT_RECIPE_FILTER);
  const [draftFilter, setDraftFilter] = useState<RecipeFilterState>(DEFAULT_RECIPE_FILTER);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const allRecipes = React.useMemo(() => {
    const map = new Map<string, Recipe>();
    [...extraRecipes, ...RECIPES].forEach((r) => {
      if (!map.has(r.id)) map.set(r.id, r);
    });
    return Array.from(map.values());
  }, [extraRecipes]);

  const displayedRecipes = React.useMemo(
    () => filterAndSortRecipes(allRecipes, query, appliedFilter, recentCookedIds),
    [allRecipes, query, appliedFilter, recentCookedIds]
  );

  const fridgeRecommendations = React.useMemo(
    () => matchFridgeRecipes(displayedRecipes, pantry),
    [displayedRecipes, pantry]
  );

  const activeFilterCount = countActiveRecipeFilters(appliedFilter);

  const openFilterModal = () => {
    setDraftFilter(appliedFilter);
    setIsFilterOpen(true);
  };

  const renderGridCard = (
    recipe: Recipe,
    badgeText?: string,
    subTag?: string
  ) => {
    const isLiked = likedIds.includes(recipe.id);
    const isSaved = savedIds.includes(recipe.id);

    return (
      <div
        key={recipe.id}
        onClick={() => onOpenLearning(recipe)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenLearning(recipe);
          }
        }}
        className="bg-white rounded-[16px] p-2 border border-[#E8EFE3] hover:border-[#91A982]/60 transition-colors flex flex-col justify-between cursor-pointer text-left shadow-[0_2px_8px_rgba(66,72,63,0.03)]"
      >
        <div>
          <div
            className={`relative aspect-[4/3] rounded-[11px] overflow-hidden ${
              recipe.isLocalDemo || recipe.merchantName ? 'bg-[#FAFAF6] border border-[#E8EFE3]' : 'bg-[#E8EFE3]'
            }`}
          >
            <img
              src={recipe.image}
              alt={recipe.title}
              referrerPolicy="no-referrer"
              className={
                recipe.isLocalDemo || recipe.merchantName
                  ? 'w-full h-full object-contain'
                  : 'w-full h-full object-cover'
              }
            />
            {badgeText && (
              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 backdrop-blur-xs text-white text-[9.5px] font-medium">
                {badgeText}
              </span>
            )}
          </div>

          <h3 className="text-[12px] font-bold text-[#42483F] line-clamp-1 mt-1.5 leading-snug">
            {recipe.title}
          </h3>
          <div className="text-[10px] text-[#8A9185] truncate mt-0.5">
            {subTag ?? `${recipe.duration} · ${recipe.difficultyTier ?? recipe.difficulty}`}
          </div>
        </div>

        <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-[#FAFAF6]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(recipe.id);
            }}
            className={`inline-flex items-center gap-0.5 text-[10.5px] cursor-pointer ${
              isLiked ? 'text-[#E99A68] font-semibold' : 'text-[#8A9185]'
            }`}
            aria-label={`点赞 ${recipe.title}`}
          >
            <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
            <span className="tabular-nums">
              {(recipe.likes ?? 100) + (isLiked ? 1 : 0)}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(recipe.id);
            }}
            className={`inline-flex items-center gap-0.5 text-[10.5px] cursor-pointer ${
              isSaved ? 'text-[#5B7350] font-semibold' : 'text-[#8A9185]'
            }`}
            aria-label={`收藏 ${recipe.title}`}
          >
            <Star className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 pt-3 pb-28 space-y-4 relative">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#42483F]">食谱广场</h1>
          <p className="text-[11.5px] text-[#8A9185] mt-0.5">
            最近常做优先呈现，亦可按多维条件精准筛菜
          </p>
        </div>
      </div>

      {/* 3-1 顶部搜索框 + 右侧漏斗筛选图标 */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索食谱，如：番茄、栗子、雪梨"
            className="w-full bg-white border border-[#E8EFE3] rounded-full pl-9 pr-8 py-2 text-[13px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="w-5 h-5 rounded-full bg-[#E8EFE3] text-[#5C6657] flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              aria-label="清空搜索"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={openFilterModal}
          className={`relative w-10 h-10 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
            activeFilterCount > 0
              ? 'bg-[#91A982] border-[#91A982] text-white'
              : 'bg-white border-[#E8EFE3] text-[#42483F] hover:bg-[#E8EFE3]/60'
          }`}
          aria-label="食谱筛选"
        >
          <Filter className="w-4 h-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#E99A68] text-white text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Active filter summary tags */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {Object.entries(appliedFilter).map(([key, val]) => {
            if (val === '不限') return null;
            return (
              <span
                key={key}
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E8EFE3] text-[#5B7350] font-medium"
              >
                {val}
              </span>
            );
          })}
          <button
            type="button"
            onClick={() => setAppliedFilter(DEFAULT_RECIPE_FILTER)}
            className="text-[11px] text-[#E99A68] font-semibold inline-flex items-center gap-0.5 ml-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>清空筛选</span>
          </button>
        </div>
      )}

      {/* 双标签页切换：全部食谱 | 根据已有食材推荐 */}
      <div
        className="bg-[#E8EFE3]/85 rounded-2xl p-1 grid grid-cols-2 gap-1"
        role="tablist"
        aria-label="食谱分类切换"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          onClick={() => setActiveTab('all')}
          className={`py-2 px-2 rounded-xl text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'all'
              ? 'bg-white text-[#42483F] shadow-xs'
              : 'text-[#687063] hover:text-[#42483F]'
          }`}
        >
          <Flame className={`w-3.5 h-3.5 ${activeTab === 'all' ? 'text-[#E99A68]' : 'text-[#8A9185]'}`} />
          <span>全部食谱</span>
          <span className="text-[10.5px] text-[#8A9185] tabular-nums">
            ({displayedRecipes.length})
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'fridge'}
          onClick={() => setActiveTab('fridge')}
          className={`py-2 px-2 rounded-xl text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'fridge'
              ? 'bg-white text-[#42483F] shadow-xs'
              : 'text-[#687063] hover:text-[#42483F]'
          }`}
        >
          <Refrigerator
            className={`w-3.5 h-3.5 ${activeTab === 'fridge' ? 'text-[#91A982]' : 'text-[#8A9185]'}`}
          />
          <span>根据已有食材推荐</span>
          <span className="text-[10.5px] text-[#8A9185] tabular-nums">
            ({fridgeRecommendations.length})
          </span>
        </button>
      </div>

      {/* 标签一：全部食谱（3列网格，按最近常做优先） */}
      {activeTab === 'all' && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#E99A68]" />
              <h2 className="text-[15.5px] font-bold text-[#42483F]">全部食谱</h2>
            </div>
            <span className="text-[11px] text-[#8A9185]">
              {appliedFilter.sortBy === '不限' ? '最近常做优先' : appliedFilter.sortBy} · {displayedRecipes.length} 道
            </span>
          </div>

          {displayedRecipes.length === 0 ? (
            <div className="bg-white rounded-[18px] p-6 text-center border border-[#E8EFE3] space-y-2">
              <p className="text-[13px] text-[#8A9185]">没有找到符合当前筛选条件的菜谱</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setAppliedFilter(DEFAULT_RECIPE_FILTER);
                }}
                className="px-3.5 py-1.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12px] font-semibold cursor-pointer"
              >
                重置全部条件
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {displayedRecipes.map((recipe) => {
                const isRecent = recentCookedIds.includes(recipe.id);
                return renderGridCard(recipe, isRecent ? '常做' : undefined);
              })}
            </div>
          )}
        </section>
      )}

      {/* 标签二：根据已有食材推荐 */}
      {activeTab === 'fridge' && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Refrigerator className="w-4 h-4 text-[#91A982]" />
              <h2 className="text-[15.5px] font-bold text-[#42483F]">
                根据已有食材推荐
              </h2>
            </div>
            <span className="text-[11px] text-[#5B7350] bg-[#E8EFE3] px-2 py-0.5 rounded-full font-medium">
              冰箱库存 {pantry.length} 种
            </span>
          </div>

          {fridgeRecommendations.length === 0 ? (
            <div className="bg-white rounded-[18px] p-6 text-center border border-[#E8EFE3] space-y-2 text-[12.5px] text-[#8A9185]">
              <p>
                {query || activeFilterCount > 0
                  ? '当前搜索或筛选条件下暂无冰箱库存匹配的食谱'
                  : '冰箱里暂无可匹配食谱的食材，去「食材」页录入一些鲜蔬或肉蛋吧～'}
              </p>
              {(query || activeFilterCount > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setAppliedFilter(DEFAULT_RECIPE_FILTER);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12px] font-semibold cursor-pointer"
                >
                  重置全部条件
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {fridgeRecommendations.map(({ recipe, matchedNames }) =>
                renderGridCard(
                  recipe,
                  `有${matchedNames[0]}`,
                  matchedNames.length > 1
                    ? `含 ${matchedNames.slice(0, 2).join('、')}`
                    : `匹配冰箱 ${matchedNames[0]}`
                )
              )}
            </div>
          )}
        </section>
      )}

      {/* 3-2 食谱筛选弹窗面板 */}
      <AnimatePresence>
        {isFilterOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 px-4 pb-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[360px] max-h-[82dvh] bg-[#FAFAF6] rounded-[24px] p-4 shadow-2xl border border-[#E8EFE3] flex flex-col"
              role="dialog"
              aria-label="食谱筛选"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E8EFE3]">
                <h3 className="text-[16px] font-bold text-[#42483F]">筛选食谱</h3>
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                  aria-label="关闭筛选"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar py-3 space-y-3.5">
                <FilterChipGroup
                  title="排序依据"
                  options={SORT_OPTIONS}
                  value={draftFilter.sortBy}
                  onChange={(sortBy) => setDraftFilter((prev) => ({ ...prev, sortBy }))}
                />

                <FilterChipGroup
                  title="烹饪方式"
                  options={METHOD_OPTIONS}
                  value={draftFilter.method}
                  onChange={(method) => setDraftFilter((prev) => ({ ...prev, method }))}
                />

                <FilterChipGroup
                  title="烹饪时间"
                  options={TIME_OPTIONS}
                  value={draftFilter.timeRange}
                  onChange={(timeRange) =>
                    setDraftFilter((prev) => ({ ...prev, timeRange }))
                  }
                />

                <FilterChipGroup
                  title="适用人群"
                  options={AUDIENCE_OPTIONS}
                  value={draftFilter.audience}
                  onChange={(audience) => setDraftFilter((prev) => ({ ...prev, audience }))}
                />

                <FilterChipGroup
                  title="难度"
                  options={DIFFICULTY_OPTIONS}
                  value={draftFilter.difficulty}
                  onChange={(difficulty) =>
                    setDraftFilter((prev) => ({ ...prev, difficulty }))
                  }
                />

                <FilterChipGroup
                  title="口味"
                  options={FLAVOR_OPTIONS}
                  value={draftFilter.flavor}
                  onChange={(flavor) => setDraftFilter((prev) => ({ ...prev, flavor }))}
                />
              </div>

              <div className="flex items-center gap-2.5 pt-3 border-t border-[#E8EFE3]">
                <button
                  type="button"
                  onClick={() => setDraftFilter(DEFAULT_RECIPE_FILTER)}
                  className="px-4 py-2.5 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[13px] font-semibold cursor-pointer"
                >
                  重置
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedFilter(draftFilter);
                    setIsFilterOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-semibold cursor-pointer"
                >
                  确定筛选
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

function FilterChipGroup<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: T[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-[12.5px] font-bold text-[#42483F]">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-medium border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#91A982] border-[#91A982] text-white'
                  : 'bg-white border-[#E8EFE3] text-[#5C6657] hover:border-[#91A982]/50'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
