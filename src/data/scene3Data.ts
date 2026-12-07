import type {
  AudienceFilter,
  CookingMethodFilter,
  CookingTimeFilter,
  DifficultyFilter,
  FlavorFilter,
  PantryIngredient,
  Recipe,
  RecipeCheckIn,
  RecipeFilterState,
  RecipeSortOption,
} from '../types/kitchen';
import { FOOD_IMAGES } from './kitchenData';

export const DEFAULT_RECIPE_FILTER: RecipeFilterState = {
  sortBy: '不限',
  method: '不限',
  timeRange: '不限',
  audience: '不限',
  difficulty: '不限',
  flavor: '不限',
};

export const SORT_OPTIONS: RecipeSortOption[] = ['不限', '最新', '最多点赞', '最多收藏'];
export const METHOD_OPTIONS: CookingMethodFilter[] = [
  '不限',
  '炒菜',
  '蒸煮',
  '烘焙',
  '凉拌',
  '煲汤',
  '饮品',
];
export const TIME_OPTIONS: CookingTimeFilter[] = [
  '不限',
  '15分钟内',
  '30分钟内',
  '1小时内',
  '1小时以上',
];
export const AUDIENCE_OPTIONS: AudienceFilter[] = [
  '不限',
  '独居人',
  '减脂',
  '老人',
  '儿童',
  '健身增肌',
];
export const DIFFICULTY_OPTIONS: DifficultyFilter[] = ['不限', '新手', '中等', '大厨级'];
export const FLAVOR_OPTIONS: FlavorFilter[] = ['不限', '清淡', '酸甜', '香辣', '咸鲜'];

export const INITIAL_CHECK_INS: RecipeCheckIn[] = [
  {
    id: 'chk-1',
    recipeId: 'tomato-scrambled-eggs',
    recipeTitle: '西红柿炒鸡蛋',
    dateStr: '今天',
    note: '滑蛋超嫩，汤汁拌饭吃光啦！',
    image: FOOD_IMAGES.contestBanner,
  },
  {
    id: 'chk-2',
    recipeId: 'pear-osmanthus-tea',
    recipeTitle: '秋梨桂花冰茶',
    dateStr: '昨天',
    note: '秋燥来一杯冰镇雪梨桂花茶太舒服了。',
    image: FOOD_IMAGES.pearDrink,
  },
];

export function countActiveRecipeFilters(filter: RecipeFilterState): number {
  let count = 0;
  if (filter.sortBy !== '不限') count += 1;
  if (filter.method !== '不限') count += 1;
  if (filter.timeRange !== '不限') count += 1;
  if (filter.audience !== '不限') count += 1;
  if (filter.difficulty !== '不限') count += 1;
  if (filter.flavor !== '不限') count += 1;
  return count;
}

export function filterAndSortRecipes(
  recipes: Recipe[],
  query: string,
  filter: RecipeFilterState,
  recentCookedIds: string[]
): Recipe[] {
  const q = query.trim().toLowerCase();

  const filtered = recipes.filter((r) => {
    if (q) {
      const hitTitle = r.title.toLowerCase().includes(q);
      const hitSub = r.subtitle.toLowerCase().includes(q);
      const hitIng = r.ingredients.some((i) => i.toLowerCase().includes(q));
      if (!hitTitle && !hitSub && !hitIng) return false;
    }

    if (filter.method !== '不限' && r.cookingMethod !== filter.method) return false;

    const mins = r.durationMinutes ?? 20;
    if (filter.timeRange === '15分钟内' && mins > 15) return false;
    if (filter.timeRange === '30分钟内' && mins > 30) return false;
    if (filter.timeRange === '1小时内' && mins > 60) return false;
    if (filter.timeRange === '1小时以上' && mins <= 60) return false;

    if (
      filter.audience !== '不限' &&
      !(r.audienceTags ?? []).includes(filter.audience)
    ) {
      return false;
    }

    if (filter.difficulty !== '不限' && r.difficultyTier !== filter.difficulty) {
      return false;
    }

    if (filter.flavor !== '不限' && r.flavor !== filter.flavor) return false;

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filter.sortBy === '最多点赞') {
      return (b.likes ?? 0) - (a.likes ?? 0);
    }
    if (filter.sortBy === '最多收藏') {
      return (b.favorites ?? 0) - (a.favorites ?? 0);
    }
    if (filter.sortBy === '最新') {
      return b.id.localeCompare(a.id);
    }
    // 默认（不限）时：按「最近常做」优先排序
    const idxA = recentCookedIds.indexOf(a.id);
    const idxB = recentCookedIds.indexOf(b.id);
    const rankA = idxA === -1 ? 999 : idxA;
    const rankB = idxB === -1 ? 999 : idxB;
    if (rankA !== rankB) return rankA - rankB;
    return (b.likes ?? 0) - (a.likes ?? 0);
  });
}

export interface FridgeMatchedRecipe {
  recipe: Recipe;
  matchedNames: string[];
}

export function matchFridgeRecipes(
  recipes: Recipe[],
  pantry: PantryIngredient[]
): FridgeMatchedRecipe[] {
  const pantryNames = pantry.filter((p) => p.inStock).map((p) => p.name);

  const scored = recipes
    .map((recipe) => {
      const matchedNames = pantryNames.filter((pName) => {
        const core = pName.replace(/^(鲜|熟|嫩|生抽|迁西|五常|马斯卡彭)/, '');
        return recipe.ingredients.some(
          (ing) => ing.includes(pName) || (core.length >= 2 && ing.includes(core))
        );
      });
      return { recipe, matchedNames };
    })
    .filter((entry) => entry.matchedNames.length > 0)
    .sort((a, b) => b.matchedNames.length - a.matchedNames.length);

  return scored.slice(0, 6);
}

export function scaleIngredientLine(line: string, servings: number): string {
  if (servings === 1) return line;
  return line.replace(/(\d+(?:\.\d+)?)/g, (numStr) => {
    const num = Number(numStr);
    if (Number.isNaN(num)) return numStr;
    const scaled = num * servings;
    return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1).replace(/\.0$/, '');
  });
}
