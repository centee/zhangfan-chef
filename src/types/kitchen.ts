export type TabKey = 'ingredients' | 'recipes' | 'home' | 'community' | 'profile';

export type SceneRoute =
  | { type: 'tab'; tab: TabKey }
  | { type: 'challenges'; activeChallengeId?: string; returnTab?: TabKey } // 1-3 美食挑战
  | { type: 'daily-challenge'; returnTab?: TabKey } // 1-1 今日挑战独立全屏页
  | {
      type: 'challenge-checkin';
      challengeId: string;
      challengeTitle: string;
      returnRoute: SceneRoute;
    } // 统一全屏挑战打卡页
  | { type: 'city-picker'; returnRoute: SceneRoute } // 全国城市选择全屏页
  | { type: 'merchant-upload'; city: string; returnRoute: SceneRoute } // 商家上传菜谱全屏页
  | { type: 'dish-detail'; dishId: string; returnRoute: SceneRoute } // 独立全屏菜品详情页
  | { type: 'ai-chat'; returnRoute: SceneRoute } // AI 小厨全屏聊天页
  | { type: 'mood-recipes'; mood: MoodId } // 1-2 全屏心情食谱推荐页
  | { type: 'creative'; category: CreativeCategoryId } // 1-5 创意饮品/甜品/菜肴
  | { type: 'what-to-eat' } // 1-7 吃点啥
  | { type: 'where-to-eat'; dishId: string } // 1-8 去哪吃
  | { type: 'market'; returnRoute: SceneRoute } // 掌饭风物市集全屏页
  | { type: 'profile-edit'; returnRoute: SceneRoute } // 编辑个人主页全屏页
  | { type: 'profile-showcase'; returnRoute: SceneRoute } // 个人小厨橱窗全屏页
  | {
      type: 'profile-menu';
      menuKey: ProfileDrawerMenuKey;
      returnRoute: SceneRoute;
    } // 个人主页汉堡菜单对应全屏页
  | { type: 'profile-checkin-compose'; returnRoute: SceneRoute } // 个人主页记一笔打卡全屏页
  | { type: 'cooking-lab' } // 2-3 / 2-4 厨房烹饪游戏
  | { type: 'recipe-learning'; recipeId: string; noRecipeDishId?: string }; // 3-3 食谱学习界面

export type ProvincialDivisionType = '省' | '自治区' | '直辖市' | '特别行政区';

export type PrefectureDivisionType =
  | '地级市'
  | '自治州'
  | '地区'
  | '盟'
  | '省辖市'
  | '县级市'
  | '市'
  | '县'
  | '直辖市'
  | '特别行政区';

export interface CityNode {
  name: string;
  shortName: string;
  initial: string;
  divisionType: PrefectureDivisionType;
  provinceName: string;
  isDirectSelection?: boolean;
}

export interface ProvinceCityGroup {
  name: string;
  shortName: string;
  initial: string;
  divisionType: ProvincialDivisionType;
  directSelectable?: boolean;
  cities: CityNode[];
}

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

export interface AiIngredientDraftItem {
  tempId: string;
  name: string;
  amount: number;
  unit: string;
  category: IngredientCategory;
  daysLeft: number;
  emoji: string;
}

export interface PostComment {
  id: string;
  author: string;
  text: string;
  timeAgo: string;
}

export interface CommunityMediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  name: string;
}

export type PostVisibility = 'public' | 'private';

export interface CommunityPost {
  id: string;
  user: string;
  city: string;
  timeAgo: string;
  moodLabel: string;
  topicTag?: string;
  mediaType?: 'image' | 'video';
  mediaItems?: CommunityMediaItem[];
  isFollowedAuthor?: boolean;
  isMyWork?: boolean;
  visibility?: PostVisibility;
  challengeId?: string;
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
  createdAt?: number;
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export type MoodId = 'happy' | 'down' | 'irritable' | 'tired' | 'calm';

export type AssistantForm = 'hat' | 'human';

export type CreativeCategoryId = 'drinks' | 'desserts' | 'dishes';

export interface MoodOption {
  id: MoodId;
  label: string;
  headline: string;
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
  branch?: string;
  distanceKm: string;
  rating: number;
  address: string;
  avgPrice: string;
  openHours: string;
  mapCoord?: { x: number; y: number };
  mockLatLng?: { lat: number; lng: number };
  isMockData?: boolean;
}

export interface RegionalDishItem {
  id: string;
  city: string;
  title: string;
  subtitle: string;
  recommenderType: 'official' | 'user' | 'merchant';
  recommenderName: string;
  merchant?: string;
  recommendationReason?: string;
  hasRecipe?: boolean;
  locationCoords?: { lat: number; lng: number };
  ingredients?: string[];
  steps?: string[];
  recipeNotes?: string;
  recipeMediaGallery?: CommunityMediaItem[];
  image: string;
  mediaType?: 'image' | 'video';
  videoUrl?: string;
  mediaGallery?: CommunityMediaItem[];
  isLocalDemo?: boolean;
  likes: number;
  favorites: number;
  comments: number;
  commentsList?: PostComment[];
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
  createdAt?: number;
  note: string;
  moodLabel?: string;
  image: string;
  images?: string[];
  mediaItems?: CommunityMediaItem[];
  isLocalMedia?: boolean;
  challengeId?: string;
  challengeTitle?: string;
  linkedPostId?: string;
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
  mediaType?: 'image' | 'video';
  videoUrl?: string;
  mediaGallery?: CommunityMediaItem[];
  recipeMediaGallery?: CommunityMediaItem[];
  merchantName?: string;
  city?: string;
  hasRecipe?: boolean;
  locationCoords?: { lat: number; lng: number };
  isLocalDemo?: boolean;
  ingredients: string[];
  steps: string[];
  chefTip: string;
}

export interface CitySeasonalInfo {
  city: string;
  weather: string;
  temp: string;
  seasonalTag: string;
  seasonName?: string;
  seasonalIntro?: string;
  seasonalIngredients?: {
    name: string;
    tip: string;
  }[];
  isDemoReference?: boolean;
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

export type ProfileDrawerMenuKey =
  | 'personalization'
  | 'add-friends'
  | 'drafts'
  | 'history'
  | 'orders'
  | 'cart'
  | 'guidelines'
  | 'scan'
  | 'support'
  | 'settings';

export interface DraftWorkItem {
  id: string;
  mode: 'work' | 'checkin';
  title: string;
  content: string;
  topicTag?: string;
  mediaType?: 'image' | 'video';
  image: string;
  updatedAt: string;
}

export interface BrowsingHistoryItem {
  id: string;
  targetType: 'recipe' | 'post' | 'creative';
  targetId: string;
  title: string;
  subtitle: string;
  image: string;
  viewedAt: string;
}

export interface CartItem {
  id: string;
  sourceType: 'market' | 'showcase';
  productId: string;
  title: string;
  seller: string;
  unit: string;
  price: number;
  quantity: number;
  selected: boolean;
  image: string;
}

export type OrderStatus = '待发货' | '运输中' | '已完成';

export interface OrderRecord {
  id: string;
  items: {
    productId: string;
    title: string;
    seller: string;
    unit: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
}

export interface FriendProfile {
  id: string;
  nickname: string;
  kitchenId: string;
  city: string;
  bio: string;
  specialty: string;
  status: 'none' | 'requested' | 'friend';
}

export interface UserPreferences {
  preferredFlavors: Exclude<FlavorFilter, '不限'>[];
  dietaryRestrictions: string[];
  dailyReminder: boolean;
  expiryAlert: boolean;
}

export interface UserProfileInfo {
  nickname: string;
  bio: string;
  kitchenId: string;
  avatarUrl?: string;
  coverImage?: string;
  gender?: string;
  birthday?: string;
  occupation?: string;
  school?: string;
}

