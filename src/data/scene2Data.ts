import type {
  AiIngredientDraftItem,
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
      { level: '微辣', spoons: 1, hint: '加一次 · 淡淡辛香提味，温柔不刺激' },
      { level: '辣', spoons: 2, hint: '加两次 · 鲜香开胃，适合日常下饭' },
      { level: '重辣', spoons: 3, hint: '加三次 · 火辣过瘾，锅气十足' },
      { level: '爆辣', spoons: 4, hint: '加四次 · 热烈爆辣挑战，嗜辣必选' },
    ],
  },
  {
    id: 'sea-salt',
    name: '食盐',
    emoji: '🧂',
    jarColor: '#E8EFE3',
    tiers: [
      { level: '清淡低盐', spoons: 1, hint: '加一次 · 约 1.5g，突出食材本味' },
      { level: '家常适口', spoons: 2, hint: '加两次 · 约 3g，日常炒菜标准咸度' },
      { level: '鲜香微咸', spoons: 3, hint: '加三次 · 约 4.5g，适合炖汤与多菜同锅' },
      { level: '浓咸入味', spoons: 4, hint: '加四次 · 约 6g，适合腌制或重口下饭菜' },
    ],
  },
  {
    id: 'sea-soy',
    name: '生抽',
    emoji: '🫙',
    jarColor: '#EBDCD1',
    tiers: [
      { level: '少许点鲜', spoons: 1, hint: '加一次 · 约半勺，清炒提鲜不抢色' },
      { level: '家常红亮', spoons: 2, hint: '加两次 · 约 1 勺，色泽诱人咸鲜平衡' },
      { level: '酱香浓郁', spoons: 3, hint: '加三次 · 约 1.5 勺，适合焖煮拌面' },
      { level: '浓油赤酱', spoons: 4, hint: '加四次 · 约 2 勺，红烧卤煮十足风味' },
    ],
  },
  {
    id: 'sea-sugar',
    name: '白糖',
    emoji: '🍯',
    jarColor: '#F6E3BA',
    tiers: [
      { level: '提鲜回甘', spoons: 1, hint: '加一次 · 少许提鲜，中和番茄与青菜涩感' },
      { level: '微甜柔和', spoons: 2, hint: '加两次 · 甜味温和，家常红烧更柔和' },
      { level: '糖醋蜜香', spoons: 3, hint: '加三次 · 焦糖蜜香明显，风味饱满' },
      { level: '甜品蜜汁', spoons: 4, hint: '加四次 · 浓郁蜜甜，适合甜品与烘焙' },
    ],
  },
  {
    id: 'sea-vinegar',
    name: '香醋',
    emoji: '🍶',
    jarColor: '#EFE4D4',
    tiers: [
      { level: '点滴解腻', spoons: 1, hint: '加一次 · 出锅沿锅边淋入，去腥增香' },
      { level: '柔和酸香', spoons: 2, hint: '加两次 · 微酸开胃，炒时蔬脆爽可口' },
      { level: '酸爽开胃', spoons: 3, hint: '加三次 · 糖醋/酸辣风味鲜明' },
      { level: '老醋重酸', spoons: 4, hint: '加四次 · 醋香醇厚浓郁，酸味十足' },
    ],
  },
  {
    id: 'sea-oyster',
    name: '蚝油',
    emoji: '🥣',
    jarColor: '#E2E9DC',
    tiers: [
      { level: '轻鲜打底', spoons: 1, hint: '加一次 · 薄薄提鲜，清淡不厚重' },
      { level: '鲜香挂汁', spoons: 2, hint: '加两次 · 菜叶油亮裹汁，菌菇时蔬绝配' },
      { level: '浓鲜亮芡', spoons: 3, hint: '加三次 · 鲜味集中，酱汁更浓稠' },
      { level: '蚝皇爆炒', spoons: 4, hint: '加四次 · 重口鲜香，适合荤素大杂烩' },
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

const INGREDIENT_MATCH_ALIASES: Record<string, string[]> = {
  西红柿: ['西红柿', '番茄'],
  番茄: ['番茄', '西红柿'],
  贝贝南瓜: ['贝贝南瓜', '南瓜'],
  小白菜: ['小白菜', '青菜'],
  鲜香菇: ['鲜香菇', '香菇', '菌菇'],
  秋雪梨: ['秋雪梨', '雪梨', '梨'],
  土鸡蛋: ['土鸡蛋', '鸡蛋', '蛋'],
  鸡蛋: ['鸡蛋', '土鸡蛋'],
  迁西板栗: ['迁西板栗', '板栗', '栗子'],
  五常大米: ['五常大米', '大米', '米饭'],
  手擀面: ['手擀面', '面'],
  酥脆挞皮: ['酥脆挞皮', '挞皮', '塔皮'],
  小米辣: ['小米辣', '红椒', '辣椒'],
  生抽酱油: ['生抽酱油', '生抽', '酱油'],
  桂花蜂蜜: ['桂花蜂蜜', '蜂蜜', '桂花'],
  白砂糖: ['白砂糖', '细砂糖', '白糖', '冰糖'],
  大蒜: ['大蒜', '蒜末', '蒜'],
  鲜牛奶: ['鲜牛奶', '牛奶'],
  马斯卡彭: ['马斯卡彭', '奶酪'],
};

export function getRecipesForIngredient(
  ingredientName: string,
  recipesList: Recipe[] = RECIPES
): Recipe[] {
  const catalogMatch = CATALOG_INGREDIENTS.find((i) => i.name === ingredientName);
  const keywords = INGREDIENT_MATCH_ALIASES[ingredientName] ?? [ingredientName];
  const direct = recipesList.filter(
    (r) =>
      catalogMatch?.matchedRecipeIds.includes(r.id) ||
      keywords.some(
        (kw) =>
          r.title.includes(kw) ||
          r.subtitle.includes(kw) ||
          r.ingredients.some((ing) => ing.includes(kw))
      )
  );
  return direct.length > 0 ? direct : recipesList.slice(0, 3);
}

interface IngredientLexiconEntry {
  name: string;
  aliases: string[];
  category: IngredientCategory;
  emoji: string;
  defaultUnit: string;
  defaultDays: number;
}

const AI_INGREDIENT_LEXICON: IngredientLexiconEntry[] = [
  { name: '西红柿', aliases: ['西红柿', '番茄'], category: '鲜蔬', emoji: '🍅', defaultUnit: '个', defaultDays: 3 },
  { name: '菠菜', aliases: ['菠菜'], category: '鲜蔬', emoji: '🥬', defaultUnit: '把', defaultDays: 3 },
  { name: '贝贝南瓜', aliases: ['贝贝南瓜', '南瓜'], category: '鲜蔬', emoji: '🎃', defaultUnit: '颗', defaultDays: 5 },
  { name: '小白菜', aliases: ['小白菜', '油菜', '青菜', '生菜'], category: '鲜蔬', emoji: '🥬', defaultUnit: '把', defaultDays: 3 },
  { name: '鲜香菇', aliases: ['鲜香菇', '香菇', '蘑菇', '金针菇'], category: '鲜蔬', emoji: '🍄', defaultUnit: '朵', defaultDays: 3 },
  { name: '秋雪梨', aliases: ['秋雪梨', '雪梨', '梨子', '梨'], category: '鲜蔬', emoji: '🍐', defaultUnit: '个', defaultDays: 4 },
  { name: '无花果', aliases: ['无花果'], category: '鲜蔬', emoji: '🫐', defaultUnit: '颗', defaultDays: 2 },
  { name: '土豆', aliases: ['土豆', '马铃薯'], category: '鲜蔬', emoji: '🥔', defaultUnit: '个', defaultDays: 6 },
  { name: '莲藕', aliases: ['莲藕', '藕'], category: '鲜蔬', emoji: '🪷', defaultUnit: '节', defaultDays: 4 },
  { name: '黄瓜', aliases: ['黄瓜', '青瓜'], category: '鲜蔬', emoji: '🥒', defaultUnit: '根', defaultDays: 4 },
  { name: '胡萝卜', aliases: ['胡萝卜', '红萝卜'], category: '鲜蔬', emoji: '🥕', defaultUnit: '根', defaultDays: 6 },
  { name: '西兰花', aliases: ['西兰花', '花菜'], category: '鲜蔬', emoji: '🥦', defaultUnit: '颗', defaultDays: 4 },
  { name: '茄子', aliases: ['茄子'], category: '鲜蔬', emoji: '🍆', defaultUnit: '根', defaultDays: 4 },
  { name: '洋葱', aliases: ['洋葱'], category: '鲜蔬', emoji: '🧅', defaultUnit: '个', defaultDays: 10 },
  { name: '苹果', aliases: ['苹果'], category: '鲜蔬', emoji: '🍎', defaultUnit: '个', defaultDays: 7 },
  { name: '香蕉', aliases: ['香蕉'], category: '鲜蔬', emoji: '🍌', defaultUnit: '根', defaultDays: 3 },

  { name: '鸡蛋', aliases: ['土鸡蛋', '鸡蛋'], category: '肉蛋', emoji: '🥚', defaultUnit: '个', defaultDays: 10 },
  { name: '鸡腿肉', aliases: ['鸡腿肉', '鸡腿', '鸡胸肉', '鸡肉'], category: '肉蛋', emoji: '🍗', defaultUnit: '份', defaultDays: 2 },
  { name: '牛腩', aliases: ['牛腩', '牛肉', '肥牛'], category: '肉蛋', emoji: '🥩', defaultUnit: 'g', defaultDays: 2 },
  { name: '猪肉', aliases: ['五花肉', '瘦肉', '猪肉', '排骨'], category: '肉蛋', emoji: '🥩', defaultUnit: 'g', defaultDays: 2 },
  { name: '鲜虾仁', aliases: ['鲜虾仁', '虾仁', '大虾', '基围虾'], category: '肉蛋', emoji: '🍤', defaultUnit: 'g', defaultDays: 2 },

  { name: '鲜牛奶', aliases: ['鲜牛奶', '纯牛奶', '牛奶'], category: '奶', emoji: '🥛', defaultUnit: '盒', defaultDays: 5 },
  { name: '酸奶', aliases: ['酸奶'], category: '奶', emoji: '🥛', defaultUnit: '杯', defaultDays: 7 },
  { name: '马斯卡彭', aliases: ['马斯卡彭', '奶酪', '芝士'], category: '奶', emoji: '🧀', defaultUnit: '盒', defaultDays: 7 },
  { name: '黄油', aliases: ['黄油'], category: '奶', emoji: '🧈', defaultUnit: '块', defaultDays: 14 },

  { name: '迁西板栗', aliases: ['迁西板栗', '板栗', '栗子'], category: '主食', emoji: '🌰', defaultUnit: 'g', defaultDays: 7 },
  { name: '五常大米', aliases: ['五常大米', '大米'], category: '主食', emoji: '🍚', defaultUnit: '袋', defaultDays: 30 },
  { name: '手擀面', aliases: ['手擀面', '面条', '挂面'], category: '主食', emoji: '🍜', defaultUnit: '把', defaultDays: 10 },
  { name: '酥脆挞皮', aliases: ['酥脆挞皮', '挞皮', '蛋挞皮'], category: '主食', emoji: '🥧', defaultUnit: '份', defaultDays: 10 },
  { name: '豆腐', aliases: ['嫩豆腐', '老豆腐', '豆腐'], category: '主食', emoji: '🧈', defaultUnit: '块', defaultDays: 3 },
  { name: '红薯', aliases: ['红薯', '地瓜', '番薯'], category: '主食', emoji: '🍠', defaultUnit: '个', defaultDays: 10 },

  { name: '小米辣', aliases: ['小米辣', '辣椒', '青椒', '红椒'], category: '调料', emoji: '🌶️', defaultUnit: '把', defaultDays: 14 },
  { name: '生抽酱油', aliases: ['生抽酱油', '生抽', '酱油', '老抽'], category: '调料', emoji: '🫙', defaultUnit: '瓶', defaultDays: 365 },
  { name: '桂花蜂蜜', aliases: ['桂花蜂蜜', '蜂蜜'], category: '调料', emoji: '🍯', defaultUnit: '瓶', defaultDays: 365 },
  { name: '白砂糖', aliases: ['白砂糖', '白糖', '冰糖'], category: '调料', emoji: '🧂', defaultUnit: '袋', defaultDays: 365 },
  { name: '大蒜', aliases: ['大蒜', '蒜头', '蒜'], category: '调料', emoji: '🧄', defaultUnit: '头', defaultDays: 20 },
  { name: '生姜', aliases: ['生姜', '老姜', '姜'], category: '调料', emoji: '🫚', defaultUnit: '块', defaultDays: 15 },
  { name: '小葱', aliases: ['小葱', '大葱', '香葱', '葱'], category: '调料', emoji: '🧅', defaultUnit: '把', defaultDays: 4 },
  { name: '蚝油', aliases: ['蚝油'], category: '调料', emoji: '🫙', defaultUnit: '瓶', defaultDays: 180 },
  { name: '食盐', aliases: ['食盐', '食用盐', '海盐', '盐'], category: '调料', emoji: '🧂', defaultUnit: '袋', defaultDays: 365 },
];

function parseChineseOrArabicNumber(raw: string): number {
  const trimmed = raw.trim();
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return Math.max(1, Math.round(Number(trimmed)));
  }
  const map: Record<string, number> = {
    一: 1,
    二: 2,
    两: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9,
    十: 10,
    半: 1,
  };
  if (trimmed in map) return map[trimmed];
  if (trimmed.startsWith('十') && trimmed.length === 2 && trimmed[1] in map) {
    return 10 + map[trimmed[1]];
  }
  return 1;
}

export function resolveIngredientMeta(name: string): {
  category: IngredientCategory;
  emoji: string;
  defaultUnit: string;
  defaultDays: number;
} {
  const clean = name.trim();
  const catalogHit = CATALOG_INGREDIENTS.find((c) => c.name === clean);
  if (catalogHit) {
    return {
      category: catalogHit.category,
      emoji: catalogHit.emoji,
      defaultUnit: catalogHit.isCondiment ? '瓶' : '份',
      defaultDays: catalogHit.defaultDays,
    };
  }
  const lexiconHit = AI_INGREDIENT_LEXICON.find(
    (entry) => entry.name === clean || entry.aliases.some((a) => clean.includes(a))
  );
  if (lexiconHit) {
    return {
      category: lexiconHit.category,
      emoji: lexiconHit.emoji,
      defaultUnit: lexiconHit.defaultUnit,
      defaultDays: lexiconHit.defaultDays,
    };
  }
  return {
    category: '鲜蔬',
    emoji: '🥬',
    defaultUnit: '份',
    defaultDays: 3,
  };
}

export function parseIngredientsFromText(text: string): AiIngredientDraftItem[] {
  const cleanText = text.trim();
  if (!cleanText) return [];

  const unitPattern = '(?:个|颗|把|盒|袋|斤|两|克|g|kg|千克|瓶|罐|根|条|块|份|片|只|枚|朵|碗|头|节|杯)';
  const numPattern = '(?:\\d+(?:\\.\\d+)?|[一二两三四五六七八九十半]{1,2})';

  const candidates: {
    index: number;
    entry: IngredientLexiconEntry;
    matchedAlias: string;
  }[] = [];

  for (const entry of AI_INGREDIENT_LEXICON) {
    let bestIdx = -1;
    let bestAlias = '';
    for (const alias of entry.aliases) {
      const idx = cleanText.indexOf(alias);
      if (idx !== -1 && (bestIdx === -1 || idx < bestIdx || (idx === bestIdx && alias.length > bestAlias.length))) {
        bestIdx = idx;
        bestAlias = alias;
      }
    }
    if (bestIdx !== -1) {
      candidates.push({ index: bestIdx, entry, matchedAlias: bestAlias });
    }
  }

  candidates.sort((a, b) => a.index - b.index);

  // Deduplicate overlapping matches (e.g. 生抽酱油 vs 酱油, 土鸡蛋 vs 鸡蛋)
  const accepted: typeof candidates = [];
  for (const cand of candidates) {
    const end = cand.index + cand.matchedAlias.length;
    const overlaps = accepted.some((prev) => {
      const prevEnd = prev.index + prev.matchedAlias.length;
      return !(end <= prev.index || cand.index >= prevEnd);
    });
    if (!overlaps && !accepted.some((prev) => prev.entry.name === cand.entry.name)) {
      accepted.push(cand);
    }
  }

  return accepted.map((item, idx) => {
    const beforeSlice = cleanText.slice(Math.max(0, item.index - 8), item.index);
    const afterSlice = cleanText.slice(
      item.index + item.matchedAlias.length,
      item.index + item.matchedAlias.length + 8
    );

    let amount = 1;
    let unit = item.entry.defaultUnit;

    const beforeMatch = beforeSlice.match(new RegExp(`(${numPattern})\\s*(${unitPattern})?\\s*$`));
    const afterMatch = afterSlice.match(new RegExp(`^\\s*(?:×|x)?\\s*(${numPattern})\\s*(${unitPattern})?`));

    if (beforeMatch) {
      amount = parseChineseOrArabicNumber(beforeMatch[1]);
      if (beforeMatch[2]) unit = beforeMatch[2];
    } else if (afterMatch) {
      amount = parseChineseOrArabicNumber(afterMatch[1]);
      if (afterMatch[2]) unit = afterMatch[2];
    }

    const displayName =
      item.matchedAlias === '土鸡蛋' ? '土鸡蛋' : item.entry.name;

    return {
      tempId: `ai-ing-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      name: displayName,
      amount,
      unit,
      category: item.entry.category,
      daysLeft: item.entry.defaultDays,
      emoji: item.entry.emoji,
    };
  });
}

export function generateCookingOutcome(params: {
  selectedIngredients: string[];
  cookware: CookwareType;
  servings: number;
  seasoningCounts: Record<string, number>;
}): Recipe {
  const { selectedIngredients, cookware, servings, seasoningCounts } = params;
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
    if (joined.includes('小白菜') || joined.includes('香菇')) {
      return RECIPES.find((r) => r.id === 'shiitake-bokchoy') ?? RECIPES[2];
    }
    if (joined.includes('板栗')) {
      return RECIPES.find((r) => r.id === 'sugar-roasted-chestnuts') ?? RECIPES[3];
    }
    return RECIPES.find((r) => r.id === 'tomato-challenge-dish') ?? RECIPES[4];
  })();

  const addedSeasonings = Object.entries(seasoningCounts)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => {
      const jar = SEASONING_JARS.find((j) => j.id === id);
      if (!jar) return null;
      const tier = jar.tiers[Math.min(jar.tiers.length, count) - 1];
      return { jar, count, tier };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const chiliLevel = addedSeasonings.find((s) => s.jar.id === 'sea-chili')?.tier.level;
  const vinegarCount = seasoningCounts['sea-vinegar'] ?? 0;
  const sugarCount = seasoningCounts['sea-sugar'] ?? 0;
  const soyCount = seasoningCounts['sea-soy'] ?? 0;
  const oysterCount = seasoningCounts['sea-oyster'] ?? 0;

  let flavorTag = '家常适口';
  let flavorBadge: Recipe['flavor'] = '咸鲜';
  if (chiliLevel) {
    flavorTag = chiliLevel;
    flavorBadge = '香辣';
  } else if (vinegarCount >= 2 && sugarCount >= 2) {
    flavorTag = '糖醋酸甜';
    flavorBadge = '酸甜';
  } else if (sugarCount >= 3 && soyCount === 0) {
    flavorTag = '清甜蜜香';
    flavorBadge = '酸甜';
  } else if (soyCount >= 2 || oysterCount >= 2) {
    flavorTag = '酱香鲜浓';
    flavorBadge = '咸鲜';
  } else if (addedSeasonings.length <= 1) {
    flavorTag = '清淡原味';
    flavorBadge = '清淡';
  }

  const cookwareLabel =
    cookware === 'oven' ? '烤箱焦香版' : cookware === 'pot' ? '汤锅暖炖版' : '炒锅快手版';

  const cookwareMethod: Recipe['cookingMethod'] =
    cookware === 'oven' ? '烘焙' : cookware === 'pot' ? '煲汤' : '炒菜';

  const dishPrefix =
    selectedIngredients.length >= 2
      ? selectedIngredients.slice(0, 2).join('')
      : selectedIngredients[0] || baseRecipe.title;

  const seasoningText = addedSeasonings.map(
    ({ jar, count, tier }) => `${jar.name} ×${count}次（${tier.level}）`
  );

  const customIngredients =
    selectedIngredients.length > 0
      ? selectedIngredients.map((name) => `${name} × ${servings}人份`)
      : baseRecipe.ingredients;

  const ingredientSummary =
    selectedIngredients.length > 0 ? selectedIngredients.join('、') : '时令食材';

  const seasoningStepDetail =
    addedSeasonings.length > 0
      ? `依次加入 ${addedSeasonings
          .map(({ jar, count, tier }) => `${jar.name}${count}次(${tier.level})`)
          .join('、')}，翻拌或炖煮入味。`
      : '保持少油少盐的原汁清鲜风味，不额外加重口调料。';

  const customSteps = [
    `按 ${servings} 人份将 ${ingredientSummary} 洗净备齐，切成适口大小。`,
    cookware === 'oven'
      ? `烤箱预热至 190°C，将处理好的 ${ingredientSummary} 铺入烤盘刷薄油。`
      : cookware === 'pot'
        ? `汤锅倒入适量清水烧至微沸，先下耐煮食材中小火慢炖 8 分钟。`
        : `热锅冷油中大火滑锅，先下 ${selectedIngredients[0] ?? '主料'} 快速翻炒出香。`,
    seasoningStepDetail,
    cookware === 'oven'
      ? `烘烤 18 分钟至表面微焦金黄即可出炉，趁热享用 ${flavorTag} 美味。`
      : cookware === 'pot'
        ? `转小火再焖煮 5 分钟至汤汁浓郁，按 ${servings} 人份分碗盛出。`
        : `大火收汁 30 秒锁住锅气，出锅装盘即可享用 ${flavorTag} 家常好菜。`,
  ];

  return {
    ...baseRecipe,
    id: `lab-${cookware}-${Date.now()}`,
    title: `${flavorTag}${dishPrefix} · ${cookwareLabel}`,
    subtitle: `已按 ${servings} 人份配比${
      seasoningText.length > 0 ? ` · ${seasoningText.join('、')}` : ' · 清淡本味'
    }`,
    cookingMethod: cookwareMethod,
    flavor: flavorBadge,
    duration: cookware === 'oven' ? '22 分钟' : cookware === 'pot' ? '18 分钟' : '10 分钟',
    image: baseRecipe.image || FOOD_IMAGES.contestBanner,
    ingredients: [...customIngredients, ...seasoningText],
    steps: customSteps,
    chefTip:
      addedSeasonings.length > 0
        ? `本道菜已根据你的调料用量调整为「${flavorTag}」风味（${seasoningText.join(' / ')}），适合 ${servings} 人共同享用。`
        : `未添加额外重味调料，适合 ${servings} 人清淡轻食享用。`,
  };
}

