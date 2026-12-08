import React from 'react';
import { ArrowLeft, Clock, Flame, Heart, Star, Utensils } from 'lucide-react';
import { motion } from 'motion/react';
import type { CatalogIngredient, Recipe } from '../../types/kitchen';

interface IngredientRecipesPageProps {
  ingredient: CatalogIngredient;
  recipes: Recipe[];
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  onBack: () => void;
  onOpenRecipeDetail: (recipeId: string) => void;
  onToggleLikeRecipe: (id: string) => void;
  onToggleSaveRecipe: (id: string) => void;
}

export const IngredientRecipesPage: React.FC<IngredientRecipesPageProps> = ({
  ingredient,
  recipes,
  likedRecipeIds,
  savedRecipeIds,
  onBack,
  onOpenRecipeDetail,
  onToggleLikeRecipe,
  onToggleSaveRecipe,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-label={`${ingredient.name}全部相关菜谱`}
      className="fixed inset-0 z-50 bg-[#FAFAF6] flex flex-col"
    >
      {/* 顶部独立页面导航栏 */}
      <header className="shrink-0 px-3.5 py-3 bg-[#FAFAF6] border-b border-[#E8EFE3] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回食材详情"
          className="w-8 h-8 rounded-full bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[19px] leading-none shrink-0">{ingredient.emoji}</span>
          <h2 className="text-[15.5px] font-bold text-[#42483F] truncate">
            {ingredient.name} · 全部菜谱
          </h2>
        </div>

        <span className="text-[11px] font-semibold text-[#5B7350] bg-[#E8EFE3] px-2.5 py-1 rounded-full shrink-0 tabular-nums">
          共 {recipes.length} 道
        </span>
      </header>

      {/* 可滚动全量菜谱列表 */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3 pb-8">
        <div className="rounded-[14px] bg-[#E8EFE3]/55 px-3 py-2 text-[12px] text-[#5C6657] flex items-center gap-1.5">
          <Utensils className="w-3.5 h-3.5 text-[#5B7350] shrink-0" />
          <span>用「{ingredient.name}」可以做的全部现有菜谱，点击任意菜谱查看详细做法</span>
        </div>

        {recipes.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] text-[13px] text-[#8A9185]">
            暂无与「{ingredient.name}」直接匹配的食谱。
          </div>
        ) : (
          <div className="space-y-2.5">
            {recipes.map((recipe) => {
              const isLiked = likedRecipeIds.includes(recipe.id);
              const isSaved = savedRecipeIds.includes(recipe.id);
              return (
                <div
                  key={recipe.id}
                  className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.03)] flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenRecipeDetail(recipe.id)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer group"
                  >
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      referrerPolicy="no-referrer"
                      className="w-20 h-16 rounded-[12px] object-cover shrink-0 bg-[#E8EFE3]"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[14px] font-bold text-[#42483F] truncate group-hover:text-[#5B7350]">
                        {recipe.title}
                      </div>
                      <p className="text-[11.5px] text-[#7A8375] line-clamp-1">
                        {recipe.subtitle}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-[#8A9185] tabular-nums">
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="w-3 h-3 text-[#91A982]" />
                          {recipe.duration}
                        </span>
                        <span>·</span>
                        <span>{recipe.difficulty}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Flame className="w-3 h-3 text-[#E99A68]" />
                          {recipe.calories}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleLikeRecipe(recipe.id)}
                      aria-label={isLiked ? `取消点赞${recipe.title}` : `点赞${recipe.title}`}
                      className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                        isLiked ? 'text-[#E99A68] bg-[#FDF0EA]' : 'text-[#8A9185] hover:bg-[#FAFAF6]'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSaveRecipe(recipe.id)}
                      aria-label={isSaved ? `取消收藏${recipe.title}` : `收藏${recipe.title}`}
                      className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                        isSaved ? 'text-[#5B7350] bg-[#E8EFE3]' : 'text-[#8A9185] hover:bg-[#FAFAF6]'
                      }`}
                    >
                      <Star className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
