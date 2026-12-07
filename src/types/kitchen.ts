export type TabKey = 'ingredients' | 'recipes' | 'home' | 'community' | 'profile';

export type SceneRoute =
  | { type: 'tab'; tab: TabKey }
  | { type: 'challenges' } // 1-3 美食挑战
  | { type: 'creative'; category: CreativeCategoryId } // 1-5 创意饮品/甜品/菜肴
  | { type: 'what-to-eat' } // 1-7 吃点啥
  | { type: 'where-to-eat'; dishId: string } // 1-8 去哪吃
  | { type: 'cooking-lab' } // 2-3 / 2-4 厨房烹饪游戏
  | { type: 'recipe-learning'; recipeId: string }; // 3-3 食谱学习界面

export type IngredientCategory = '鲜蔬' | '肉蛋' | '奶' | '主食' | '调料';

export type CookwareType = 'oven' | 'wok' | 'pot';

export interface CatalogIngredient {
  id: string;
  name: string;
  category: IngredientCategory;
  emoji: string;
  defaultDays: number;
  isCondiment?: boolean;
  matchedRecipeIds: string[];
}

export interface SeasoningDosageTier {
  level: string;
  spoons: number;
  hint: string;
}

export interface SeasoningItem {
  id: string;
  name: string;
  emoji: string;
  jarColor: string;
  tiers: SeasoningDosageTier[];
}

export interface PantryIngredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: IngredientCategory;
  daysLeft: number;
  isCondiment?: boolean;
  productionDate?: string;
  shelfLifeDays?: number;
  emoji: string;
  inStock: boolean;
}

export interface PostComment {
  id: string;
  author: string;
  text: string;
  timeAgo: string;
}

export interface CommunityPost {
  id: string;
  user: string;
  city: string;
  timeAgo: string;
  moodLabel: string;
  topicTag?: string;
  mediaType?: 'image' | 'video';
  isFollowedAuthor?: boolean;
  isMyWork?: boolean;
  title: string;
  content: string;
  image: string;
  likes: number;
  comments: number;
  commentsList?: PostComment[];
}

export interface MarketProduct {
  id: string;
  title: string;
  seller: string;
  category: '食材' | '水果' | '酱料' | '创新菜谱';
  price: number;
  unit: string;
  sales: number;
  image: string;
}

export interface ShowcaseProduct {
  id: string;
  title: string;
  category: '食材' | '水果' | '创新菜谱';
  price: number;
  stock: number;
  onSale: boolean;
  image: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
}

export type MoodId = 'happy' | 'down' | 'irritable' | 'tired' | 'calm';

export type AssistantForm = 'hat' | 'human';

export type CreativeCategoryId = 'drinks' | 'desserts' | 'dishes';

export interface MoodOption {
  id: MoodId;
  label: string;
  circleBg: string;
  activeRing: string;
  moodNote: string;
  recommendedDish: string;
  recommendedDesc: string;
  recipeId: string;
  matchedRecipeIds: string[];
}

export interface ChallengeStep {
  id: string;
  title: string;
  hint: string;
}

export interface ChallengeAward {
  rank: string;
  prize: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  isOfficial: boolean;
  author: string;
  ruleSummary: string;
  participants: number;
  likes: number;
  equipmentTag: string;
  awards: ChallengeAward[];
  image: string;
}

export interface CreativeRecipeItem {
  id: string;
  category: CreativeCategoryId;
  subCategory: string;
  title: string;
  author: string;
  image: string;
  likes: number;
  favorites: number;
  isPaid: boolean;
  price: number;
  ingredients: string[];
  steps: string[];
  linkedRecipeId?: string;
}

export interface RestaurantItem {
  id: string;
  name: string;
  branch: string;
  distanceKm: string;
  rating: number;
  address: string;
  avgPrice: string;
  openHours: string;
}

export interface RegionalDishItem {
  id: string;
  city: string;
  title: string;
  subtitle: string;
  recommenderType: 'official' | 'user';
  recommenderName: string;
  image: string;
  likes: number;
  favorites: number;
  comments: number;
  canCookAtHome: boolean;
  linkedRecipeId?: string;
  restaurants: RestaurantItem[];
}

export type RecipeSortOption = '不限' | '最新' | '最多点赞' | '最多收藏';
export type CookingMethodFilter = '不限' | '炒菜' | '蒸煮' | '烘焙' | '凉拌' | '煲汤' | '饮品';
export type CookingTimeFilter = '不限' | '15分钟内' | '30分钟内' | '1小时内' | '1小时以上';
export type AudienceFilter = '不限' | '独居人' | '减脂' | '老人' | '儿童' | '健身增肌';
export type DifficultyFilter = '不限' | '新手' | '中等' | '大厨级';
export type FlavorFilter = '不限' | '清淡' | '酸甜' | '香辣' | '咸鲜';

export interface RecipeFilterState {
  sortBy: RecipeSortOption;
  method: CookingMethodFilter;
  timeRange: CookingTimeFilter;
  audience: AudienceFilter;
  difficulty: DifficultyFilter;
  flavor: FlavorFilter;
}

export interface RecipeCheckIn {
  id: string;
  recipeId: string;
  recipeTitle: string;
  dateStr: string;
  note: string;
  image: string;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  category: CreativeCategoryId | 'regional' | 'challenge';
  categoryLabel: string;
  duration: string;
  durationMinutes?: number;
  difficulty: string;
  difficultyTier?: Exclude<DifficultyFilter, '不限'>;
  cookingMethod?: Exclude<CookingMethodFilter, '不限'>;
  audienceTags?: Exclude<AudienceFilter, '不限'>[];
  flavor?: Exclude<FlavorFilter, '不限'>;
  likes?: number;
  favorites?: number;
  videoDurationSec?: number;
  calories: string;
  image: string;
  ingredients: string[];
  steps: string[];
  chefTip: string;
}

export interface CitySeasonalInfo {
  city: string;
  weather: string;
  temp: string;
  seasonalTag: string;
  featuredDishId: string;
  featuredTitle: string;
  featuredSubtitle: string;
  featuredImage: string;
  extraDelicacies: {
    name: string;
    desc: string;
  }[];
}

export interface ContestEntry {
  id: string;
  author: string;
  city: string;
  dishTitle: string;
  story: string;
  likes: number;
  image: string;
}

export interface NotificationItem {
  id: string;
  category: '点赞' | '交易' | '物流' | '私信';
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}
