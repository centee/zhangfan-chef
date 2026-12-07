import type {
  CatalogIngredient,
  CookwareType,
  IngredientCategory,
  Recipe,
  SeasoningItem,
} from '../types/kitchen';
import { FOOD_IMAGES, RECIPES } from './kitchenData';

export const INGREDIENT_CATEGORIES: ('全部' | IngredientCategory)[] = [
  '全部',
  '鲜蔬',
  '肉蛋',
  '奶',
  '主食',
  '调料',
];

export const CATALOG_INGREDIENTS: CatalogIngredient[] = [
  { id: 'ing-tomato', name: '西红柿', category: '鲜蔬', emoji: '🍅', defaultDays: 3, matchedRecipeIds: ['tomato-challenge-dish'] },
  { id: 'ing-pumpkin', name: '贝贝南瓜', category: '鲜蔬', emoji: '🎃', defaultDays: 5, matchedRecipeIds: ['pumpkin-chestnut-bake'] },
  { id: 'ing-bokchoy', name: '小白菜', category: '鲜蔬', emoji: '🥬', defaultDays: 3, matchedRecipeIds: ['shiitake-bokchoy'] },
  { id: 'ing-shiitake', name: '鲜香菇', category: '鲜蔬', emoji: '🍄', defaultDays: 3, matchedRecipeIds: ['shiitake-bokchoy', 'pumpkin-chestnut-bake'] },
  { id: 'ing-pear', name: '秋雪梨', category: '鲜蔬', emoji: '🍐', defaultDays: 4, matchedRecipeIds: ['pear-osmanthus-tea'] },
  { id: 'ing-fig', name: '无花果', category: '鲜蔬', emoji: '🫐', defaultDays: 2, matchedRecipeIds: ['fig-pistachio-tart'] },
  { id: 'ing-potato', name: '土豆', category: '鲜蔬', emoji: '🥔', defaultDays: 6, matchedRecipeIds: ['tomato-challenge-dish'] },
  { id: 'ing-lotus', name: '莲藕', category: '鲜蔬', emoji: '🪷', defaultDays: 4, matchedRecipeIds: ['pumpkin-chestnut-bake'] },

  { id: 'ing-egg', name: '土鸡蛋', category: '肉蛋', emoji: '🥚', defaultDays: 10, matchedRecipeIds: ['tomato-challenge-dish', 'fig-pistachio-tart'] },
  { id: 'ing-chicken', name: '鸡腿肉', category: '肉蛋', emoji: '🍗', defaultDays: 2, matchedRecipeIds: ['pumpkin-chestnut-bake'] },
  { id: 'ing-beef', name: '牛腩', category: '肉蛋', emoji: '🥩', defaultDays: 2, matchedRecipeIds: ['tomato-challenge-dish'] },
  { id: 'ing-shrimp', name: '鲜虾仁', category: '肉蛋', emoji: '🍤', defaultDays: 2, matchedRecipeIds: ['shiitake-bokchoy'] },

  { id: 'ing-milk', name: '鲜牛奶', category: '奶', emoji: '🥛', defaultDays: 5, matchedRecipeIds: ['fig-pistachio-tart', 'pear-osmanthus-tea'] },
  { id: 'ing-cheese', name: '马斯卡彭', category: '奶', emoji: '🧀', defaultDays: 7, matchedRecipeIds: ['fig-pistachio-tart'] },
  { id: 'ing-butter', name: '黄油', category: '奶', emoji: '🧈', defaultDays: 14, matchedRecipeIds: ['fig-pistachio-tart'] },

  { id: 'ing-chestnut', name: '迁西板栗', category: '主食', emoji: '🌰', defaultDays: 7, matchedRecipeIds: ['sugar-roasted-chestnuts', 'pumpkin-chestnut-bake'] },
  { id: 'ing-rice', name: '五常大米', category: '主食', emoji: '🍚', defaultDays: 30, matchedRecipeIds: ['tomato-challenge-dish'] },
  { id: 'ing-noodles', name: '手擀面', category: '主食', emoji: '🍜', defaultDays: 10, matchedRecipeIds: ['tomato-challenge-dish'] },
  { id: 'ing-tart', name: '酥脆挞皮', category: '主食', emoji: '🥧', defaultDays: 10, matchedRecipeIds: ['fig-pistachio-tart'] },

  { id: 'ing-chili', name: '小米辣', category: '调料', emoji: '🌶️', defaultDays: 180, isCondiment: true, matchedRecipeIds: ['shiitake-bokchoy'] },
  { id: 'ing-soysauce', name: '生抽酱油', category: '调料', emoji: '🫙', defaultDays: 365, isCondiment: true, matchedRecipeIds: ['shiitake-bokchoy', 'tomato-challenge-dish'] },
  { id: 'ing-honey', name: '桂花蜂蜜', category: '调料', emoji: '🍯', defaultDays: 365, isCondiment: true, matchedRecipeIds: ['pear-osmanthus-tea', 'pumpkin-chestnut-bake'] },
  { id: 'ing-sugar', name: '白砂糖', category: '调料', emoji: '🧂', defaultDays: 365, isCondiment: true, matchedRecipeIds: ['sugar-roasted-chestnuts', 'tomato-challenge-dish'] },
  { id: 'ing-garlic', name: '大蒜', category: '调料', emoji: '🧄', defaultDays: 20, isCondiment: true, matchedRecipeIds: ['shiitake-bokchoy'] },
];

export const SEASONING_JARS: SeasoningItem[] = [
  {
    id: 'sea-chili',
    name: '辣椒',
    emoji: '🌶️',
    jarColor: '#F3D8CC',
    tiers: [
      { level: '微辣', spoons: 1, hint: '淡淡辛香提味，不刺激' },
      { level: '中辣', spoons: 2, hint: '鲜香开胃，适合日常下饭' },
      { level: '特辣', spoons: 3, hint: '火辣过瘾，锅气十足' },
      { level: '爆辣', spoons: 4, hint: '重口味挑战，慎选！' },
    ],
  },
  {
    id: 'sea-soy',
    name: '酱油',
    emoji: '🫙',
    jarColor: '#EBDCD1',
    tiers: [
      { level: '清淡提鲜', spoons: 1, hint: '少许点鲜，保留食材本味' },
      { level: '标准家常', spoons: 2, hint: '色泽红亮，咸鲜适中' },
      { level: '浓油酱香', spoons: 3, hint: '适合焖煮或红烧拌饭' },
    ],
  },
  {
    id: 'sea-salt',
    name: '食盐',
    emoji: '🧂',
    jarColor: '#E8EFE3',
    tiers: [
      { level: '低盐轻食', spoons: 1, hint: '约 2g，清淡健康' },
      { level: '家常适口', spoons: 2, hint: '约 4g，常规炒菜用量' },
      { level: '汤煲浓郁', spoons: 3, hint: '约 6g，适合大锅炖汤' },
    ],
  },
  {
    id: 'sea-sugar',
    name: '冰糖/白糖',
    emoji: '🍯',
    jarColor: '#F6E3BA',
    tiers: [
      { level: '提鲜微甜', spoons: 1, hint: '炒番茄/青菜必加半勺提鲜' },
      { level: '糖醋/蜜烤', spoons: 2, hint: '焦糖微甜风味明显' },
      { level: '甜品蜜汁', spoons: 3, hint: '甜品饮品主甜度' },
    ],
  },
];

export const COOKWARE_LIST: {
  id: CookwareType;
  name: string;
  desc: string;
  highlightTag: string;
}[] = [
  { id: 'oven', name: '烤箱', desc: '焦香烘烤 · 适合南瓜、板栗、甜品挞', highlightTag: '焦香烘烤' },
  { id: 'wok', name: '炒锅', desc: '大火快炒 · 适合番茄炒蛋、鲜辣时蔬', highlightTag: '猛火快炒' },
  { id: 'pot', name: '汤锅', desc: '慢炖暖汤 · 适合雪梨热饮、焖饭浓汤', highlightTag: '暖胃炖煮' },
];

export function getRecipesForIngredient(ingredientName: string): Recipe[] {
  const catalogMatch = CATALOG_INGREDIENTS.find((i) => i.name === ingredientName);
  const direct = RECIPES.filter(
    (r) =>
      catalogMatch?.matchedRecipeIds.includes(r.id) ||
      r.title.includes(ingredientName) ||
      r.ingredients.some((ing) => ing.includes(ingredientName))
  );
  return direct.length > 0 ? direct : RECIPES.slice(0, 3);
}

export function generateCookingOutcome(params: {
  selectedIngredients: string[];
  cookware: CookwareType;
  servings: number;
  selectedSeasonings: Record<string, string>;
}): Recipe {
  const { selectedIngredients, cookware, servings, selectedSeasonings } = params;
  const joined = selectedIngredients.join('、');

  const baseRecipe: Recipe = (() => {
    if (cookware === 'oven') {
      if (joined.includes('无花果') || joined.includes('马斯卡彭') || joined.includes('挞皮')) {
        return RECIPES.find((r) => r.id === 'fig-pistachio-tart') ?? RECIPES[1];
      }
      return RECIPES.find((r) => r.id === 'pumpkin-chestnut-bake') ?? RECIPES[5];
    }
    if (cookware === 'pot') {
      if (joined.includes('雪梨') || joined.includes('蜂蜜')) {
        return RECIPES.find((r) => r.id === 'pear-osmanthus-tea') ?? RECIPES[0];
      }
      return RECIPES.find((r) => r.id === 'tomato-challenge-dish') ?? RECIPES[4];
    }
    // wok
    if (joined.includes('小白菜') || joined.includes('香菇')) {
      return RECIPES.find((r) => r.id === 'shiitake-bokchoy') ?? RECIPES[2];
    }
    if (joined.includes('板栗')) {
      return RECIPES.find((r) => r.id === 'sugar-roasted-chestnuts') ?? RECIPES[3];
    }
    return RECIPES.find((r) => r.id === 'tomato-challenge-dish') ?? RECIPES[4];
  })();

  const seasoningText = Object.entries(selectedSeasonings)
    .map(([id, tier]) => {
      const jar = SEASONING_JARS.find((j) => j.id === id);
      return jar ? `${jar.name}（${tier}）` : '';
    })
    .filter(Boolean);

  const cookwareLabel =
    cookware === 'oven' ? '烤箱焦香版' : cookware === 'pot' ? '汤锅暖炖版' : '炒锅快手版';

  const customIngredients =
    selectedIngredients.length > 0
      ? selectedIngredients.map((name) => `${name} × ${servings}人份`)
      : baseRecipe.ingredients;

  return {
    ...baseRecipe,
    title:
      selectedIngredients.length >= 2
        ? `${selectedIngredients.slice(0, 2).join('')} · ${cookwareLabel}`
        : `${baseRecipe.title}（${cookwareLabel}）`,
    subtitle: `已按 ${servings} 人份配比${
      seasoningText.length > 0 ? ` · 调味：${seasoningText.join('、')}` : ''
    }`,
    image: baseRecipe.image || FOOD_IMAGES.contestBanner,
    ingredients: [...customIngredients, ...seasoningText],
  };
}
