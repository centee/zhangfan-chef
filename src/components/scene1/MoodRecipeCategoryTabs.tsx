import React from 'react';
import type { Recipe } from '../../types/kitchen';

export type MoodRecipeCategory = '全部' | '烘焙' | '饮品' | '炒菜' | '煲汤' | '凉拌';

export const MOOD_RECIPE_CATEGORIES: readonly MoodRecipeCategory[] = [
  '全部',
  '烘焙',
  '饮品',
  '炒菜',
  '煲汤',
  '凉拌',
];

export function matchesMoodRecipeCategory(
  recipe: Recipe,
  category: MoodRecipeCategory
): boolean {
  if (category === '全部') return true;
  return recipe.cookingMethod === category;
}

interface MoodRecipeCategoryTabsProps {
  activeCategory: MoodRecipeCategory;
  onChangeCategory: (category: MoodRecipeCategory) => void;
}

export const MoodRecipeCategoryTabs: React.FC<MoodRecipeCategoryTabsProps> = ({
  activeCategory,
  onChangeCategory,
}) => {
  return (
    <div
      role="tablist"
      aria-label="食谱分类筛选"
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
    >
      {MOOD_RECIPE_CATEGORIES.map((method) => {
        const active = activeCategory === method;
        return (
          <button
            key={method}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChangeCategory(method)}
            className={`px-3 py-1.5 rounded-full text-[12px] whitespace-nowrap cursor-pointer transition-colors ${
              active
                ? 'bg-[#91A982] text-white font-semibold'
                : 'bg-[#E8EFE3]/80 text-[#5C6657] hover:bg-[#dce7d5]'
            }`}
          >
            {method}
          </button>
        );
      })}
    </div>
  );
};
