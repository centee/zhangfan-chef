import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Wifi } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import {
  buildCitySeasonalInfo,
  CITY_SEASONALS,
  DAILY_CHALLENGE_ID,
  DAILY_CHALLENGE_TITLE,
  FOOD_IMAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PANTRY,
  MOOD_OPTIONS,
  RECIPES,
} from './data/kitchenData';
import {
  INITIAL_CHALLENGES,
  INITIAL_CREATIVE_RECIPES,
  INITIAL_REGIONAL_DISHES,
} from './data/scene1Data';
import { CATALOG_INGREDIENTS } from './data/scene2Data';
import { INITIAL_CHECK_INS } from './data/scene3Data';
import {
  INITIAL_BROWSING_HISTORY,
  INITIAL_CART_ITEMS,
  INITIAL_DRAFTS,
  INITIAL_FRIENDS,
  INITIAL_MARKET_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_SHOWCASE_PRODUCTS,
  INITIAL_USER_PREFERENCES,
  SCENE4_COMMUNITY_POSTS,
  generateSimulatedChefReply,
} from './data/scene4Data';
import type {
  AssistantForm,
  BrowsingHistoryItem,
  CartItem,
  ChallengeItem,
  ChatMessage,
  CityNode,
  CitySeasonalInfo,
  CommunityMediaItem,
  CommunityPost,
  CreativeRecipeItem,
  DraftWorkItem,
  FriendProfile,
  MarketProduct,
  MoodId,
  NotificationItem,
  OrderRecord,
  OrderStatus,
  PantryIngredient,
  PostVisibility,
  Recipe,
  RecipeCheckIn,
  RegionalDishItem,
  RestaurantItem,
  SceneRoute,
  ShowcaseProduct,
  TabKey,
  UserPreferences,
  UserProfileInfo,
} from './types/kitchen';
import {
  loadRecentCities,
  loadSelectedCitySelection,
  recordRecentCity,
  saveSelectedCitySelection,
  type RecentCityItem,
  type StoredCitySelection,
} from './utils/cityStorage';
import { HomeView } from './components/HomeView';
import { BottomNavBar } from './components/BottomNavBar';
import { FloatingChefAssistant } from './components/FloatingChefAssistant';
import { FloatingVegetableBasket } from './components/FloatingVegetableBasket';
import { ChefChatPanel } from './components/ChefChatPanel';
import {
  NotificationsSheet,
  RecipeDetailSheet,
} from './components/DetailSheets';
import { CityPickerPage } from './components/scene1/CityPickerPage';
import { FoodChallengePage } from './components/scene1/FoodChallengePage';
import { DailyChallengePage } from './components/scene1/DailyChallengePage';
import { ChallengeCheckInPage } from './components/scene1/ChallengeCheckInPage';
import { MoodRecipesPage } from './components/scene1/MoodRecipesPage';
import type { MoodRecipeCategory } from './components/scene1/MoodRecipeCategoryTabs';
import { CreativeKitchenPage } from './components/scene1/CreativeKitchenPage';
import {
  WhatToEatPage,
  type WhatToEatFilter,
} from './components/scene1/WhatToEatPage';
import {
  MerchantRecipeUploadPage,
  type MerchantRecipeUploadPayload,
} from './components/scene1/MerchantRecipeUploadPage';
import { RegionalDishDetailPage } from './components/scene1/RegionalDishDetailPage';
import { WhereToEatPage } from './components/scene1/WhereToEatPage';
import { IngredientsHubPage } from './components/scene2/IngredientsHubPage';
import { CookingLabPage } from './components/scene2/CookingLabPage';
import { RecipesHubPage } from './components/scene3/RecipesHubPage';
import { RecipeLearningPage } from './components/scene3/RecipeLearningPage';
import { CommunityHubPage } from './components/scene4/CommunityHubPage';
import { CommunityPostDetailPage } from './components/scene4/CommunityPostDetailPage';
import { CreatorProfilePage } from './components/scene4/CreatorProfilePage';
import { MarketPage } from './components/scene4/MarketPage';
import { ProfileCheckInComposePage } from './components/scene4/ProfileCheckInComposePage';
import { ProfileEditPage } from './components/scene4/ProfileEditPage';
import { ProfileHubPage } from './components/scene4/ProfileHubPage';
import {
  ProfileMenuPage,
  type AppSettingsState,
} from './components/scene4/ProfileMenuPage';
import { ProfileShowcasePage } from './components/scene4/ProfileShowcasePage';

export default function App() {
  const phoneFrameRef = useRef<HTMLDivElement | null>(null);
  const basketRef = useRef<HTMLButtonElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const submittedMediaUrlsRef = useRef<Set<string>>(new Set());

  const [sceneRoute, setSceneRoute] = useState<SceneRoute>({ type: 'tab', tab: 'home' });
  const [citySelection, setCitySelection] = useState<StoredCitySelection>(() =>
    loadSelectedCitySelection(CITY_SEASONALS[0].city, '北京市')
  );
  const [recentCities, setRecentCities] = useState<RecentCityItem[]>(() =>
    loadRecentCities()
  );
  const cityInfo: CitySeasonalInfo = useMemo(
    () => buildCitySeasonalInfo(citySelection.city, citySelection.provinceName),
    [citySelection]
  );

  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [moodCategory, setMoodCategory] = useState<MoodRecipeCategory>('全部');
  const [communityFeedTab, setCommunityFeedTab] = useState<'follow' | 'discover' | 'city'>('discover');
  const [communityQuery, setCommunityQuery] = useState('');
  const communityScrollTopRef = useRef<number>(0);
  const [profileMainTab, setProfileMainTab] = useState<'works' | 'saved' | 'likes' | 'checkin'>('works');
  const [completedChallengeSteps, setCompletedChallengeSteps] = useState<string[]>(['step-1']);
  const [dailyChallengeFeedback, setDailyChallengeFeedback] = useState<string | null>(null);
  const [whatToEatFilter, setWhatToEatFilter] = useState<WhatToEatFilter>('all');
  const [merchantUploadFeedback, setMerchantUploadFeedback] = useState<string | null>(null);
  const [purchasedMarketIds, setPurchasedMarketIds] = useState<string[]>([]);

  // Floating AI Assistant state (persists form, position, and chat history)
  const [assistantForm, setAssistantForm] = useState<AssistantForm>('hat');
  const isChatOpen = sceneRoute.type === 'ai-chat';
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        '你好呀，我是掌饭小厨 AI 助手！无论是想找秋日快手菜、心情搭配食谱，还是食材替换小窍门，随时问我哦～',
    },
  ]);

  // Interactive modal sheets
  const [activeRecipeId, setActiveRecipeId] = useState<string | null>(null);
  const [customActiveRecipe, setCustomActiveRecipe] = useState<Recipe | null>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Scene 1 shared interactive states
  const [challenges, setChallenges] = useState<ChallengeItem[]>(INITIAL_CHALLENGES);
  const [joinedChallengeIds, setJoinedChallengeIds] = useState<string[]>([]);
  const [likedChallengeIds, setLikedChallengeIds] = useState<string[]>([]);
  const [favoritedChallengeIds, setFavoritedChallengeIds] = useState<string[]>([]);

  const [creativeRecipes, setCreativeRecipes] = useState<CreativeRecipeItem[]>(
    INITIAL_CREATIVE_RECIPES
  );
  const [likedCreativeIds, setLikedCreativeIds] = useState<string[]>([]);
  const [favoritedCreativeIds, setFavoritedCreativeIds] = useState<string[]>([]);
  const [unlockedPaidIds, setUnlockedPaidIds] = useState<string[]>([]);

  const [regionalDishes, setRegionalDishes] = useState<RegionalDishItem[]>(
    INITIAL_REGIONAL_DISHES
  );
  const [likedRegionalIds, setLikedRegionalIds] = useState<string[]>([]);
  const [favoritedRegionalIds, setFavoritedRegionalIds] = useState<string[]>([]);

  // Scene 2 & Scene 3 shared interactive states
  const [pantry, setPantry] = useState<PantryIngredient[]>(INITIAL_PANTRY);
  const [basketNames, setBasketNames] = useState<string[]>(['西红柿', '土鸡蛋']);
  const [basketPosition, setBasketPosition] = useState<{ x: number; y: number } | null>(null);
  const [isBasketHover, setIsBasketHover] = useState(false);
  const [basketBounceKey, setBasketBounceKey] = useState(0);
  const [isCookingLandscape, setIsCookingLandscape] = useState(false);
  const [recipeInitialQuery, setRecipeInitialQuery] = useState('');
  const [extraRecipes, setExtraRecipes] = useState<Recipe[]>([]);
  const [recentCookedIds, setRecentCookedIds] = useState<string[]>([
    'tomato-scrambled-eggs',
    'pear-osmanthus-tea',
  ]);
  const [recipeCheckIns, setRecipeCheckIns] = useState<RecipeCheckIn[]>(INITIAL_CHECK_INS);
  const [learningBackRoute, setLearningBackRoute] = useState<SceneRoute>({
    type: 'tab',
    tab: 'recipes',
  });

  // User data collections & Scene 4 community/showcase states
  const [likedRecipeIds, setLikedRecipeIds] = useState<string[]>(['pear-osmanthus-tea']);
  const [savedRecipeIds, setSavedRecipeIds] = useState<string[]>([
    'pear-osmanthus-tea',
    'sugar-roasted-chestnuts',
  ]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(SCENE4_COMMUNITY_POSTS);
  const [likedPostIds, setLikedPostIds] = useState<string[]>(['post2']);
  const [favoritedPostIds, setFavoritedPostIds] = useState<string[]>(['post1']);
  const [activePostDetailId, setActivePostDetailId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const pid = new URLSearchParams(window.location.search).get('post');
    if (pid && SCENE4_COMMUNITY_POSTS.some((p) => p.id === pid && p.visibility !== 'private')) {
      return pid;
    }
    return null;
  });
  const [activeCreatorName, setActiveCreatorName] = useState<string | null>(null);
  const [followedAuthorNames, setFollowedAuthorNames] = useState<string[]>(() => [
    '橘子汽水',
    '小禾同学',
    '苏苏烘焙',
  ]);
  const [marketProducts] = useState<MarketProduct[]>(INITIAL_MARKET_PRODUCTS);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseProduct[]>(INITIAL_SHOWCASE_PRODUCTS);
  const [profileInfo, setProfileInfo] = useState<UserProfileInfo>({
    nickname: '小厨 · 掌饭生活家',
    bio: '把一日三餐煮出温柔烟火气',
    kitchenId: 'ZD-123456',
  });
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(
    INITIAL_USER_PREFERENCES
  );
  const [friendsList, setFriendsList] = useState<FriendProfile[]>(INITIAL_FRIENDS);
  const [drafts, setDrafts] = useState<DraftWorkItem[]>(INITIAL_DRAFTS);
  const [browsingHistory, setBrowsingHistory] = useState<BrowsingHistoryItem[]>(
    INITIAL_BROWSING_HISTORY
  );
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART_ITEMS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [hasAgreedGuidelines, setHasAgreedGuidelines] = useState(false);
  const [appSettings, setAppSettings] = useState<AppSettingsState>({
    interactionAlert: true,
    logisticsAlert: true,
    defaultPrivateWork: false,
    autoRecordHistory: true,
  });

  const unreadCount = notifications.filter((n) => n.unread).length;
  const publicCommunityPosts = communityPosts.filter((p) => p.visibility !== 'private');
  const activeDetailPost = communityPosts.find((p) => p.id === activePostDetailId) ?? null;
  const allKnownRecipes = useMemo(() => [...extraRecipes, ...RECIPES], [extraRecipes]);
  const activeRecipe =
    customActiveRecipe ?? allKnownRecipes.find((r) => r.id === activeRecipeId) ?? null;
  const activeMoodObj = MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? null;

  const getRouteScrollKey = (route: SceneRoute): string => {
    switch (route.type) {
      case 'tab':
        return `tab:${route.tab}`;
      case 'mood-recipes':
        return `mood:${route.mood}`;
      case 'creative':
        return `creative:${route.category}`;
      case 'dish-detail':
        return `dish:${route.dishId}`;
      case 'where-to-eat':
        return `where:${route.dishId}`;
      case 'recipe-learning':
        return `learning:${route.recipeId}`;
      case 'profile-menu':
        return `profile-menu:${route.menuKey}`;
      default:
        return route.type;
    }
  };

  const navigateTo = (nextRoute: SceneRoute) => {
    if (mainScrollRef.current) {
      scrollPositionsRef.current[getRouteScrollKey(sceneRoute)] =
        mainScrollRef.current.scrollTop;
    }
    setSceneRoute(nextRoute);
  };

  const openCityPicker = () => {
    if (sceneRoute.type === 'city-picker') return;
    navigateTo({ type: 'city-picker', returnRoute: sceneRoute });
  };

  const handleSelectCityNode = (cityNode: CityNode) => {
    const nextSelection: StoredCitySelection = {
      city: cityNode.shortName,
      provinceName: cityNode.provinceName,
    };
    setCitySelection(nextSelection);
    saveSelectedCitySelection(nextSelection);
    setRecentCities((prev) => recordRecentCity(prev, cityNode));
    setMerchantUploadFeedback(null);
    if (sceneRoute.type === 'city-picker') {
      navigateTo(sceneRoute.returnRoute);
    }
  };

  const handleCancelCityPicker = () => {
    if (sceneRoute.type === 'city-picker') {
      navigateTo(sceneRoute.returnRoute);
    }
  };

  useEffect(() => {
    const key = getRouteScrollKey(sceneRoute);
    const savedTop = scrollPositionsRef.current[key] ?? 0;
    const rafId = window.requestAnimationFrame(() => {
      if (mainScrollRef.current) {
        mainScrollRef.current.scrollTop = savedTop;
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [sceneRoute]);

  useEffect(() => {
    const urlSet = submittedMediaUrlsRef.current;
    return () => {
      for (const url of urlSet) {
        URL.revokeObjectURL(url);
      }
      urlSet.clear();
    };
  }, []);

  const toggleIdInList = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string
  ) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleToggleChallengeStep = (stepId: string) => {
    toggleIdInList(setCompletedChallengeSteps, stepId);
  };

  const handleToggleSaveRecipe = (id: string) => {
    toggleIdInList(setSavedRecipeIds, id);
  };

  const handleSendChatMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    window.setTimeout(() => {
      const reply = generateSimulatedChefReply(text, {
        city: cityInfo.city,
        weather: `${cityInfo.weather} ${cityInfo.temp}`,
        moodLabel: activeMoodObj?.label ?? null,
        pantry,
        challengeProgress: `${completedChallengeSteps.length}/3 步`,
      });
      setChatMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: reply,
        },
      ]);
      setIsChatLoading(false);
    }, 420);
  };

  const openChefChat = () => {
    if (sceneRoute.type === 'ai-chat') return;
    setActiveRecipeId(null);
    setCustomActiveRecipe(null);
    setIsNotificationsOpen(false);
    navigateTo({ type: 'ai-chat', returnRoute: sceneRoute });
  };

  const handleAskChefWithPrompt = (prompt: string) => {
    openChefChat();
    handleSendChatMessage(prompt);
  };

  const handleAddRestaurant = (dishId: string, shop: RestaurantItem) => {
    setRegionalDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, restaurants: [shop, ...d.restaurants] } : d
      )
    );
  };

  const recordBrowsingHistory = (
    entry: Omit<BrowsingHistoryItem, 'id' | 'viewedAt'>
  ) => {
    if (!appSettings.autoRecordHistory) return;
    setBrowsingHistory((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(item.targetType === entry.targetType && item.targetId === entry.targetId)
      );
      return [
        {
          ...entry,
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          viewedAt: '刚刚',
        },
        ...filtered,
      ].slice(0, 30);
    });
  };

  const openPostDetail = (postId: string) => {
    const target = communityPosts.find((p) => p.id === postId);
    if (target) {
      recordBrowsingHistory({
        targetType: 'post',
        targetId: target.id,
        title: target.title,
        subtitle: `社区笔记 · ${target.user}`,
        image: target.mediaItems?.[0]?.url ?? target.image,
      });
    }
    setActivePostDetailId(postId);
  };

  const handleAddCommunityPost = (draft: {
    title: string;
    content: string;
    topicTag: string;
    mediaType: 'image' | 'video';
    mediaItems?: CommunityMediaItem[];
    image: string;
    challengeId?: string;
  }) => {
    if (draft.mediaItems) {
      for (const item of draft.mediaItems) {
        if (item.url.startsWith('blob:')) {
          submittedMediaUrlsRef.current.add(item.url);
        }
      }
    } else if (draft.image.startsWith('blob:')) {
      submittedMediaUrlsRef.current.add(draft.image);
    }

    setCommunityPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        user: profileInfo.nickname,
        city: cityInfo.city,
        timeAgo: '刚刚',
        moodLabel: activeMoodObj?.label ?? '开心',
        topicTag: draft.topicTag,
        mediaType: draft.mediaType,
        mediaItems: draft.mediaItems,
        challengeId: draft.challengeId,
        isFollowedAuthor: true,
        isMyWork: true,
        visibility: appSettings.defaultPrivateWork ? 'private' : 'public',
        title: draft.title,
        content: draft.content,
        image: draft.image,
        likes: 1,
        comments: 0,
        commentsList: [],
      },
      ...prev,
    ]);

    if (draft.challengeId) {
      setJoinedChallengeIds((prev) =>
        prev.includes(draft.challengeId!) ? prev : [...prev, draft.challengeId!]
      );
    }
  };

  const openRecipeLearning = (recipe: Recipe, returnTo: SceneRoute = sceneRoute) => {
    if (!allKnownRecipes.some((r) => r.id === recipe.id)) {
      setExtraRecipes((prev) => [recipe, ...prev]);
    }
    recordBrowsingHistory({
      targetType: 'recipe',
      targetId: recipe.id,
      title: recipe.title,
      subtitle: `食谱 · ${recipe.duration} · ${recipe.difficulty}`,
      image: recipe.image || FOOD_IMAGES.contestBanner,
    });
    setIsCookingLandscape(false);
    setLearningBackRoute(returnTo);
    navigateTo({ type: 'recipe-learning', recipeId: recipe.id });
  };

  const handleCompleteLearning = (recipe: Recipe, note: string) => {
    setRecentCookedIds((prev) => [recipe.id, ...prev.filter((id) => id !== recipe.id)]);
    setRecipeCheckIns((prev) => [
      {
        id: `chk-${Date.now()}`,
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        dateStr: '刚刚',
        note,
        image: recipe.image,
      },
      ...prev,
    ]);
  };

  const handleAddPostComment = (postId: string, text: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              commentsList: [
                ...(p.commentsList ?? []),
                {
                  id: `cm-${Date.now()}`,
                  author: '掌饭生活家',
                  text,
                  timeAgo: '刚刚',
                },
              ],
            }
          : p
      )
    );
  };

  const handleAddDishComment = (dishId: string, text: string) => {
    setRegionalDishes((prev) =>
      prev.map((d) =>
        d.id === dishId
          ? {
              ...d,
              commentsList: [
                ...(d.commentsList ?? []),
                {
                  id: `cm-dish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  author: '掌饭生活家',
                  text,
                  timeAgo: '刚刚',
                },
              ],
            }
          : d
      )
    );
  };

  const handleChangePostVisibility = (postId: string, visibility: PostVisibility) => {
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === postId && p.isMyWork ? { ...p, visibility } : p
      )
    );
  };

  const handleDeletePost = (postId: string) => {
    setCommunityPosts((prev) => {
      const target = prev.find((p) => p.id === postId);
      if (target && !target.isMyWork) return prev;
      return prev.filter((p) => p.id !== postId);
    });
    setLikedPostIds((prev) => prev.filter((id) => id !== postId));
    setFavoritedPostIds((prev) => prev.filter((id) => id !== postId));
    setActivePostDetailId((curr) => (curr === postId ? null : curr));
  };

  const handleToggleFollowAuthor = (authorName: string) => {
    setFollowedAuthorNames((prev) => {
      const isCurrentlyFollowed = prev.includes(authorName);
      const nextFollowed = isCurrentlyFollowed
        ? prev.filter((name) => name !== authorName)
        : [...prev, authorName];

      setCommunityPosts((posts) =>
        posts.map((p) =>
          p.user === authorName
            ? { ...p, isFollowedAuthor: !isCurrentlyFollowed }
            : p
        )
      );

      return nextFollowed;
    });
  };

  const handleAddPantryItems = (incomingItems: PantryIngredient[]) => {
    setPantry((prev) => {
      const next = [...prev];
      for (const incoming of incomingItems) {
        const normalizedName = incoming.name.trim();
        const existingIdx = next.findIndex(
          (p) =>
            p.name.trim() === normalizedName &&
            (p.unit === incoming.unit || incoming.unit === '份')
        );
        if (existingIdx !== -1) {
          const existing = next[existingIdx];
          next[existingIdx] = {
            ...existing,
            amount: existing.amount + incoming.amount,
            daysLeft: Math.max(existing.daysLeft, incoming.daysLeft),
            shelfLifeDays: incoming.shelfLifeDays ?? existing.shelfLifeDays,
            productionDate: incoming.productionDate ?? existing.productionDate,
            inStock: true,
          };
        } else {
          next.unshift(incoming);
        }
      }
      return next;
    });
  };

  const handleUpdatePantryShelfLife = (
    id: string,
    update: { daysLeft: number; shelfLifeDays?: number; productionDate?: string }
  ) => {
    setPantry((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              daysLeft: Math.max(0, update.daysLeft),
              shelfLifeDays: update.shelfLifeDays ?? item.shelfLifeDays,
              productionDate: update.productionDate ?? item.productionDate,
            }
          : item
      )
    );
  };

  const handleSubmitChallengeEntry = (draft: {
    challenge: ChallengeItem;
    title: string;
    content: string;
    mediaType: 'image' | 'video';
    image: string;
  }) => {
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      user: '掌饭生活家',
      city: cityInfo.city,
      timeAgo: '刚刚',
      moodLabel: activeMoodObj?.label ?? '开心',
      topicTag: `#${draft.challenge.title}`,
      mediaType: draft.mediaType,
      isFollowedAuthor: true,
      isMyWork: true,
      visibility: 'public',
      challengeId: draft.challenge.id,
      title: draft.title,
      content: draft.content,
      image: draft.image,
      likes: 1,
      comments: 0,
      commentsList: [],
    };
    setCommunityPosts((prev) => [newPost, ...prev]);
    setJoinedChallengeIds((prev) =>
      prev.includes(draft.challenge.id) ? prev : [...prev, draft.challenge.id]
    );
  };

  const handleCompleteChallengeCheckIn = (payload: {
    challengeId: string;
    challengeTitle: string;
    dishTitle: string;
    note: string;
    images: string[];
    isLocalMedia: boolean;
    shareToCommunity: boolean;
    communityChallengeId?: string;
  }) => {
    const now = Date.now();
    const randSuffix = Math.random().toString(36).slice(2, 6);
    const timeLabel = new Date(now).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    for (const url of payload.images) {
      if (url.startsWith('blob:')) {
        submittedMediaUrlsRef.current.add(url);
      }
    }

    let createdPostId: string | undefined;
    if (payload.shareToCommunity && payload.communityChallengeId) {
      const targetCommunityChallenge = challenges.find(
        (c) => c.id === payload.communityChallengeId
      );
      if (targetCommunityChallenge && targetCommunityChallenge.id !== DAILY_CHALLENGE_ID) {
        createdPostId = `post-${now}-${randSuffix}`;
        const coverImage = payload.images[0] || FOOD_IMAGES.contestBanner;
        const mediaItems = payload.images.map((url, idx) => ({
          id: `media-${now}-${idx}`,
          type: 'image' as const,
          url,
          name: `${payload.dishTitle}-${idx + 1}`,
        }));

        const newPost: CommunityPost = {
          id: createdPostId,
          user: '掌饭生活家',
          city: cityInfo.city,
          timeAgo: '刚刚',
          moodLabel: activeMoodObj?.label ?? '开心',
          topicTag: `#${targetCommunityChallenge.title}`,
          mediaType: 'image',
          mediaItems: mediaItems.length > 0 ? mediaItems : undefined,
          isFollowedAuthor: true,
          isMyWork: true,
          visibility: 'public',
          challengeId: targetCommunityChallenge.id,
          title: payload.dishTitle,
          content: payload.note,
          image: coverImage,
          likes: 1,
          comments: 0,
          commentsList: [],
        };
        setCommunityPosts((prev) => [newPost, ...prev]);
        setJoinedChallengeIds((prev) =>
          prev.includes(targetCommunityChallenge.id)
            ? prev
            : [...prev, targetCommunityChallenge.id]
        );
      }
    }

    const newCheckIn: RecipeCheckIn = {
      id: `chk-${now}-${randSuffix}`,
      recipeId:
        payload.challengeId === DAILY_CHALLENGE_ID
          ? 'tomato-challenge-dish'
          : 'tomato-scrambled-eggs',
      recipeTitle: payload.dishTitle,
      dateStr: `今天 ${timeLabel}`,
      createdAt: now,
      note: payload.note,
      image: payload.images[0] ?? '',
      images: payload.images,
      isLocalMedia: payload.isLocalMedia,
      challengeId: payload.challengeId,
      challengeTitle: payload.challengeTitle,
      linkedPostId: createdPostId,
    };

    // 打卡记录与挑战步骤进度严格分离，绝不自动勾选挑战步骤
    setRecipeCheckIns((prev) => [newCheckIn, ...prev]);
    setDailyChallengeFeedback(
      createdPostId
        ? '打卡成功！已保存至个人主页打卡记录，并同步发布为社区挑战作品。'
        : '打卡成功！已保存至个人主页打卡记录（未发布到社区）。'
    );
  };

  const handleCompleteMerchantUpload = (payload: MerchantRecipeUploadPayload) => {
    const now = Date.now();
    const randSuffix = Math.random().toString(36).slice(2, 6);
    const dishId = `reg-merchant-${now}-${randSuffix}`;
    const recipeId = `recipe-merchant-${now}-${randSuffix}`;

    const dishMediaGallery: CommunityMediaItem[] = [
      ...(payload.video ? [payload.video] : []),
      ...payload.images,
    ];
    const recipeMediaGallery: CommunityMediaItem[] = payload.includeRecipe
      ? [
          ...(payload.recipeVideo ? [payload.recipeVideo] : []),
          ...payload.recipeImages,
        ]
      : [];

    for (const item of [...dishMediaGallery, ...recipeMediaGallery]) {
      if (item.url.startsWith('blob:')) {
        submittedMediaUrlsRef.current.add(item.url);
      }
    }

    const coverImage = payload.images[0]?.url ?? '';
    const hasDishVideo = Boolean(payload.video);
    const coordLabel = `定位坐标：纬度 ${payload.locationCoords.lat.toFixed(4)}，经度 ${payload.locationCoords.lng.toFixed(4)}`;

    if (payload.includeRecipe) {
      const hasRecipeVideo = Boolean(payload.recipeVideo || payload.video);
      const recipeCover =
        payload.recipeImages[0]?.url ?? (coverImage || FOOD_IMAGES.contestBanner);
      const newRecipe: Recipe = {
        id: recipeId,
        title: payload.dishTitle,
        subtitle: `${payload.targetCity} · ${payload.merchantName}`,
        category: 'dishes',
        categoryLabel: `${payload.targetCity}商家菜谱`,
        duration: '25 分钟',
        durationMinutes: 25,
        difficulty: '家常推荐',
        difficultyTier: '中等',
        cookingMethod: '炒菜',
        audienceTags: ['独居人', '老人'],
        flavor: '咸鲜',
        likes: 1,
        favorites: 1,
        videoDurationSec: hasRecipeVideo ? 90 : undefined,
        calories: '320 kcal',
        image: recipeCover,
        mediaType: hasRecipeVideo ? 'video' : 'image',
        videoUrl: payload.recipeVideo?.url ?? payload.video?.url,
        mediaGallery: dishMediaGallery,
        recipeMediaGallery,
        merchantName: payload.merchantName,
        city: payload.targetCity,
        hasRecipe: true,
        locationCoords: payload.locationCoords,
        isLocalDemo: true,
        ingredients: payload.ingredients,
        steps: payload.steps,
        chefTip:
          payload.recipeNotes ||
          `${payload.targetCity}「${payload.merchantName}」分享的特色制作方法。`,
      };
      setExtraRecipes((prev) => [newRecipe, ...prev]);
    }

    const newRegionalDish: RegionalDishItem = {
      id: dishId,
      city: payload.targetCity,
      title: payload.dishTitle,
      subtitle: `${payload.merchantName} 门店推荐`,
      recommenderType: 'merchant',
      recommenderName: payload.merchantName,
      merchant: payload.merchantName,
      hasRecipe: payload.includeRecipe,
      locationCoords: payload.locationCoords,
      ingredients: payload.includeRecipe ? payload.ingredients : undefined,
      steps: payload.includeRecipe ? payload.steps : undefined,
      recipeNotes: payload.includeRecipe ? payload.recipeNotes : undefined,
      recipeMediaGallery: payload.includeRecipe ? recipeMediaGallery : undefined,
      image: coverImage,
      mediaType: hasDishVideo ? 'video' : 'image',
      videoUrl: payload.video?.url,
      mediaGallery: dishMediaGallery,
      isLocalDemo: true,
      likes: 1,
      favorites: 1,
      comments: 0,
      commentsList: [],
      canCookAtHome: payload.includeRecipe,
      linkedRecipeId: payload.includeRecipe ? recipeId : undefined,
      restaurants: [
        {
          id: `rest-merchant-${now}-${randSuffix}`,
          name: payload.merchantName,
          branch: '定位门店',
          distanceKm: '定位坐标已绑定',
          rating: 4.9,
          address: coordLabel,
          avgPrice: '到店详询',
          openHours: '以门店营业时间为准',
          mockLatLng: payload.locationCoords,
          isMockData: false,
        },
      ],
    };

    setRegionalDishes((prev) => [newRegionalDish, ...prev]);
    if (payload.includeRecipe) {
      setMerchantUploadFeedback(
        `已发布「${payload.dishTitle}」及制作方法到「${payload.targetCity}」推荐列表，并同步至食谱广场！`
      );
    } else {
      setMerchantUploadFeedback(
        `已发布「${payload.dishTitle}」（${payload.merchantName}）到「${payload.targetCity}」推荐列表；未勾选制作方法，未同步至食谱广场。`
      );
    }
  };

  const activeTab: TabKey = sceneRoute.type === 'tab' ? sceneRoute.tab : 'home';
  const showBottomNav = sceneRoute.type === 'tab';
  const showVegetableBasket = sceneRoute.type === 'tab' && sceneRoute.tab === 'ingredients';
  const hideFloatingAssistant =
    sceneRoute.type === 'daily-challenge' ||
    sceneRoute.type === 'challenge-checkin' ||
    sceneRoute.type === 'city-picker' ||
    sceneRoute.type === 'merchant-upload' ||
    sceneRoute.type === 'dish-detail' ||
    sceneRoute.type === 'profile-edit' ||
    sceneRoute.type === 'profile-showcase' ||
    sceneRoute.type === 'profile-menu' ||
    sceneRoute.type === 'profile-checkin-compose' ||
    sceneRoute.type === 'ai-chat' ||
    sceneRoute.type === 'cooking-lab';
  const isLandscapeFrame = sceneRoute.type === 'cooking-lab' && isCookingLandscape;

  const dishDetailDish =
    sceneRoute.type === 'dish-detail'
      ? regionalDishes.find((d) => d.id === sceneRoute.dishId) ?? regionalDishes[0]
      : null;

  const whereToEatDish =
    sceneRoute.type === 'where-to-eat'
      ? regionalDishes.find((d) => d.id === sceneRoute.dishId) ?? regionalDishes[0]
      : null;

  const learningRecipe: Recipe | null = useMemo(() => {
    if (sceneRoute.type !== 'recipe-learning') return null;
    if (sceneRoute.noRecipeDishId) {
      const dish = regionalDishes.find((d) => d.id === sceneRoute.noRecipeDishId);
      if (dish) {
        const primaryStore = dish.restaurants[0];
        return {
          id: sceneRoute.recipeId,
          title: dish.title,
          subtitle: dish.subtitle,
          category: 'regional',
          categoryLabel: `${dish.city}门店推荐`,
          duration: '--',
          difficulty: '--',
          calories: '--',
          image: dish.image || '',
          mediaType: dish.mediaType,
          videoUrl: dish.videoUrl,
          mediaGallery: dish.mediaGallery,
          merchantName: dish.merchant || primaryStore?.name || dish.recommenderName,
          city: dish.city,
          hasRecipe: false,
          locationCoords: dish.locationCoords || primaryStore?.mockLatLng,
          isLocalDemo: dish.isLocalDemo,
          ingredients: [],
          steps: [],
          chefTip: '',
        };
      }
    }
    return allKnownRecipes.find((r) => r.id === sceneRoute.recipeId) ?? RECIPES[0];
  }, [sceneRoute, regionalDishes, allKnownRecipes]);

  return (
    <div className="min-h-[100dvh] w-full bg-[#EAEFE6] flex items-center justify-center sm:py-4 sm:px-4">
      {/* 393×852 Mobile Viewport Frame (adapts to 760×420 in 2-3 Landscape Cooking Mode) */}
      <div
        ref={phoneFrameRef}
        className={`relative w-full h-[100dvh] bg-[#FAFAF6] sm:rounded-[38px] sm:shadow-[0_24px_64px_rgba(66,72,63,0.14)] sm:border-[6px] sm:border-white overflow-hidden flex flex-col transform-gpu transition-[width,height] duration-300 ${
          isLandscapeFrame
            ? 'sm:w-[760px] sm:h-[420px] sm:max-w-[95vw]'
            : 'sm:w-[393px] sm:h-[852px] sm:max-h-[calc(100dvh-32px)]'
        }`}
      >
        {/* Minimal iOS-style mobile status bar */}
        <div className="h-[34px] px-6 pt-1.5 flex items-center justify-between text-[#42483F] shrink-0 select-none">
          <span className="text-[13px] font-semibold tracking-tight tabular-nums">9:41</span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <div className="flex items-end gap-[2px] h-2.5">
              <span className="w-[2.5px] h-1 bg-[#42483F] rounded-xs" />
              <span className="w-[2.5px] h-1.5 bg-[#42483F] rounded-xs" />
              <span className="w-[2.5px] h-2 bg-[#42483F] rounded-xs" />
              <span className="w-[2.5px] h-2.5 bg-[#42483F] rounded-xs" />
            </div>
            <Wifi className="w-3.5 h-3.5" strokeWidth={2.3} />
            <div className="w-5 h-2.5 rounded-[3px] border border-[#42483F] p-[1.5px] flex items-center">
              <div className="w-full h-full bg-[#42483F] rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Scrollable main page area (Community, CityPicker, DishDetail and Market use internal independent scroll) */}
        <main
          ref={mainScrollRef}
          className={
            (sceneRoute.type === 'tab' && sceneRoute.tab === 'community') ||
            sceneRoute.type === 'city-picker' ||
            sceneRoute.type === 'dish-detail' ||
            sceneRoute.type === 'market' ||
            sceneRoute.type === 'profile-edit' ||
            sceneRoute.type === 'profile-showcase' ||
            sceneRoute.type === 'profile-menu' ||
            sceneRoute.type === 'profile-checkin-compose' ||
            sceneRoute.type === 'ai-chat' ||
            sceneRoute.type === 'cooking-lab'
              ? 'flex-1 overflow-hidden flex flex-col'
              : 'flex-1 overflow-y-auto no-scrollbar'
          }
        >
          {sceneRoute.type === 'ai-chat' && (
            <ChefChatPanel
              form={assistantForm}
              messages={chatMessages}
              isLoading={isChatLoading}
              city={cityInfo.city}
              weather={`${cityInfo.weather} ${cityInfo.temp}`}
              moodLabel={activeMoodObj?.label ?? null}
              onClose={() => navigateTo(sceneRoute.returnRoute)}
              onToggleForm={() =>
                setAssistantForm((prev) => (prev === 'hat' ? 'human' : 'hat'))
              }
              onSendMessage={handleSendChatMessage}
            />
          )}

          {sceneRoute.type === 'city-picker' && (
            <CityPickerPage
              currentCity={cityInfo.city}
              currentProvinceName={citySelection.provinceName}
              recentCities={recentCities}
              onSelectCity={handleSelectCityNode}
              onCancel={handleCancelCityPicker}
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'home' && (
            <HomeView
              cityInfo={cityInfo}
              unreadNotifications={unreadCount}
              selectedMood={selectedMood}
              completedChallengeSteps={completedChallengeSteps}
              onOpenNotifications={() => setIsNotificationsOpen(true)}
              onOpenCityPicker={openCityPicker}
              onOpenContest={() =>
                navigateTo({
                  type: 'challenges',
                  activeChallengeId: 'ch-official-autumn',
                  returnTab: 'home',
                })
              }
              onSelectMood={(mood) => {
                setSelectedMood(mood);
                navigateTo({ type: 'mood-recipes', mood });
              }}
              onOpenChallenge={() => {
                setDailyChallengeFeedback(null);
                navigateTo({ type: 'daily-challenge', returnTab: 'home' });
              }}
              onOpenCreativeCategory={(catId) =>
                navigateTo({ type: 'creative', category: catId })
              }
              onOpenWhatToEat={() => {
                setMerchantUploadFeedback(null);
                navigateTo({ type: 'what-to-eat' });
              }}
            />
          )}

          {sceneRoute.type === 'mood-recipes' && (
            <MoodRecipesPage
              mood={sceneRoute.mood}
              cityInfo={cityInfo}
              extraRecipes={extraRecipes}
              likedRecipeIds={likedRecipeIds}
              savedRecipeIds={savedRecipeIds}
              activeCategory={moodCategory}
              onChangeCategory={setMoodCategory}
              onOpenCityPicker={openCityPicker}
              onBack={() => navigateTo({ type: 'tab', tab: 'home' })}
              onSelectMood={(mood) => {
                setSelectedMood(mood);
                navigateTo({ type: 'mood-recipes', mood });
              }}
              onToggleLikeRecipe={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSaveRecipe={handleToggleSaveRecipe}
              onOpenRecipe={(id) => {
                setCustomActiveRecipe(null);
                setActiveRecipeId(id);
              }}
              onAskChefWithPrompt={handleAskChefWithPrompt}
            />
          )}

          {sceneRoute.type === 'daily-challenge' && (
            <DailyChallengePage
              completedSteps={completedChallengeSteps}
              checkIns={recipeCheckIns}
              posts={communityPosts}
              recentFeedback={dailyChallengeFeedback}
              onDismissFeedback={() => setDailyChallengeFeedback(null)}
              onBack={() =>
                navigateTo({ type: 'tab', tab: sceneRoute.returnTab ?? 'home' })
              }
              onToggleStep={handleToggleChallengeStep}
              onOpenRecommendedRecipe={() => {
                setCustomActiveRecipe(null);
                setActiveRecipeId('tomato-challenge-dish');
              }}
              onStartCheckIn={() => {
                setDailyChallengeFeedback(null);
                navigateTo({
                  type: 'challenge-checkin',
                  challengeId: DAILY_CHALLENGE_ID,
                  challengeTitle: DAILY_CHALLENGE_TITLE,
                  returnRoute: sceneRoute,
                });
              }}
              onOpenPostDetail={openPostDetail}
            />
          )}

          {sceneRoute.type === 'challenge-checkin' && (
            <ChallengeCheckInPage
              challengeId={sceneRoute.challengeId}
              challengeTitle={sceneRoute.challengeTitle}
              communityChallenges={challenges}
              onCancel={() => navigateTo(sceneRoute.returnRoute)}
              onSubmitCheckIn={(payload) => {
                handleCompleteChallengeCheckIn(payload);
                navigateTo(sceneRoute.returnRoute);
              }}
            />
          )}

          {sceneRoute.type === 'challenges' && (
            <FoodChallengePage
              challenges={challenges}
              posts={publicCommunityPosts}
              joinedChallengeIds={joinedChallengeIds}
              likedChallengeIds={likedChallengeIds}
              favoritedChallengeIds={favoritedChallengeIds}
              likedPostIds={likedPostIds}
              favoritedPostIds={favoritedPostIds}
              initialChallengeId={sceneRoute.activeChallengeId}
              onBack={() =>
                navigateTo({ type: 'tab', tab: sceneRoute.returnTab ?? 'home' })
              }
              onToggleLike={(id) => toggleIdInList(setLikedChallengeIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedChallengeIds, id)}
              onToggleLikePost={(id) => toggleIdInList(setLikedPostIds, id)}
              onToggleFavoritePost={(id) => toggleIdInList(setFavoritedPostIds, id)}
              onAddPostComment={handleAddPostComment}
              onSubmitChallengeEntry={handleSubmitChallengeEntry}
              onCreateChallenge={(newCh) => {
                setChallenges((prev) => [newCh, ...prev]);
                setJoinedChallengeIds((prev) => [...prev, newCh.id]);
              }}
            />
          )}

          {sceneRoute.type === 'creative' && (
            <CreativeKitchenPage
              initialCategory={sceneRoute.category}
              items={creativeRecipes}
              likedIds={likedCreativeIds}
              favoritedIds={favoritedCreativeIds}
              unlockedPaidIds={unlockedPaidIds}
              onBack={() => navigateTo({ type: 'tab', tab: 'home' })}
              onToggleLike={(id) => toggleIdInList(setLikedCreativeIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedCreativeIds, id)}
              onUnlockPaid={(id) =>
                setUnlockedPaidIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
              }
              onPublishCreative={(item) => setCreativeRecipes((prev) => [item, ...prev])}
              onOpenRecipeDetail={(recipeId) => {
                setCustomActiveRecipe(null);
                setActiveRecipeId(recipeId);
              }}
            />
          )}

          {sceneRoute.type === 'what-to-eat' && (
            <WhatToEatPage
              cityInfo={cityInfo}
              provinceName={citySelection.provinceName}
              dishes={regionalDishes}
              likedIds={likedRegionalIds}
              favoritedIds={favoritedRegionalIds}
              activeDishFilter={whatToEatFilter}
              onDishFilterChange={setWhatToEatFilter}
              recentMerchantFeedback={merchantUploadFeedback}
              onDismissMerchantFeedback={() => setMerchantUploadFeedback(null)}
              onBack={() => navigateTo({ type: 'tab', tab: 'home' })}
              onOpenCityPicker={openCityPicker}
              onOpenMerchantUpload={() => {
                setMerchantUploadFeedback(null);
                navigateTo({
                  type: 'merchant-upload',
                  city: cityInfo.city,
                  returnRoute: sceneRoute,
                });
              }}
              onOpenDishDetail={(dishId) =>
                navigateTo({
                  type: 'dish-detail',
                  dishId,
                  returnRoute: sceneRoute,
                })
              }
              onLearnDishRecipe={(dish) => {
                const dishHasRecipe =
                  dish.hasRecipe !== undefined
                    ? dish.hasRecipe
                    : Boolean(dish.canCookAtHome && dish.linkedRecipeId);
                setIsCookingLandscape(false);
                setLearningBackRoute(sceneRoute);
                if (dishHasRecipe && dish.linkedRecipeId) {
                  navigateTo({ type: 'recipe-learning', recipeId: dish.linkedRecipeId });
                } else {
                  navigateTo({
                    type: 'recipe-learning',
                    recipeId: `no-recipe-${dish.id}`,
                    noRecipeDishId: dish.id,
                  });
                }
              }}
              onToggleLike={(id) => toggleIdInList(setLikedRegionalIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedRegionalIds, id)}
              onCookAtHome={(recipeId) => {
                setCustomActiveRecipe(null);
                setActiveRecipeId(recipeId);
              }}
              onWhereToEat={(dishId) => navigateTo({ type: 'where-to-eat', dishId })}
            />
          )}

          {sceneRoute.type === 'merchant-upload' && (
            <MerchantRecipeUploadPage
              initialCity={sceneRoute.city}
              onCancel={() => navigateTo(sceneRoute.returnRoute)}
              onSubmitMerchantRecipe={(payload) => {
                handleCompleteMerchantUpload(payload);
                navigateTo(sceneRoute.returnRoute);
              }}
            />
          )}

          {sceneRoute.type === 'dish-detail' && dishDetailDish && (
            <RegionalDishDetailPage
              dish={dishDetailDish}
              isLiked={likedRegionalIds.includes(dishDetailDish.id)}
              isFavorited={favoritedRegionalIds.includes(dishDetailDish.id)}
              onBack={() => navigateTo(sceneRoute.returnRoute)}
              onToggleLike={(id) => toggleIdInList(setLikedRegionalIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedRegionalIds, id)}
              onAddComment={handleAddDishComment}
            />
          )}

          {sceneRoute.type === 'where-to-eat' && whereToEatDish && (
            <WhereToEatPage
              city={cityInfo.city}
              dish={whereToEatDish}
              isLiked={likedRegionalIds.includes(whereToEatDish.id)}
              isFavorited={favoritedRegionalIds.includes(whereToEatDish.id)}
              onBack={() => navigateTo({ type: 'what-to-eat' })}
              onOpenCityPicker={openCityPicker}
              onOpenDishDetail={(dishId) =>
                navigateTo({
                  type: 'dish-detail',
                  dishId,
                  returnRoute: sceneRoute,
                })
              }
              onToggleLike={(id) => toggleIdInList(setLikedRegionalIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedRegionalIds, id)}
              onAddRestaurant={handleAddRestaurant}
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'ingredients' && (
            <IngredientsHubPage
              pantry={pantry}
              allRecipes={allKnownRecipes}
              basketNames={basketNames}
              basketRef={basketRef}
              likedRecipeIds={likedRecipeIds}
              savedRecipeIds={savedRecipeIds}
              onAddPantryItems={handleAddPantryItems}
              onUpdatePantryShelfLife={handleUpdatePantryShelfLife}
              onDeletePantryItem={(id) => {
                const target = pantry.find((item) => item.id === id);
                setPantry((prev) => prev.filter((item) => item.id !== id));
                if (target && !CATALOG_INGREDIENTS.some((c) => c.name === target.name)) {
                  setBasketNames((prev) => prev.filter((n) => n !== target.name));
                }
              }}
              onAddToBasket={(name) =>
                setBasketNames((prev) => (prev.includes(name) ? prev : [...prev, name]))
              }
              onRemoveFromBasket={(name) =>
                setBasketNames((prev) => prev.filter((n) => n !== name))
              }
              onBasketHoverChange={setIsBasketHover}
              onTriggerBasketBounce={() => setBasketBounceKey((k) => k + 1)}
              onOpenRecipeDetail={(recipeId) => {
                setCustomActiveRecipe(null);
                setActiveRecipeId(recipeId);
              }}
              onToggleLikeRecipe={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSaveRecipe={handleToggleSaveRecipe}
            />
          )}

          {sceneRoute.type === 'cooking-lab' && (
            <CookingLabPage
              pantry={pantry}
              basketNames={basketNames}
              isLandscape={isCookingLandscape}
              likedRecipeIds={likedRecipeIds}
              savedRecipeIds={savedRecipeIds}
              onToggleOrientation={() => setIsCookingLandscape((v) => !v)}
              onBack={() => {
                setIsCookingLandscape(false);
                setSceneRoute({ type: 'tab', tab: 'ingredients' });
              }}
              onToggleLikeRecipe={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSaveRecipe={handleToggleSaveRecipe}
              onLearnGeneratedRecipe={(recipe) => {
                openRecipeLearning(recipe, { type: 'cooking-lab' });
              }}
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'recipes' && (
            <RecipesHubPage
              pantry={pantry}
              extraRecipes={extraRecipes}
              recentCookedIds={recentCookedIds}
              likedIds={likedRecipeIds}
              savedIds={savedRecipeIds}
              initialQuery={recipeInitialQuery}
              onToggleLike={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSave={handleToggleSaveRecipe}
              onOpenLearning={(recipe) =>
                openRecipeLearning(recipe, { type: 'tab', tab: 'recipes' })
              }
            />
          )}

          {sceneRoute.type === 'recipe-learning' && learningRecipe && (
            <RecipeLearningPage
              recipe={learningRecipe}
              isLiked={likedRecipeIds.includes(learningRecipe.id)}
              isSaved={savedRecipeIds.includes(learningRecipe.id)}
              onBack={() => navigateTo(learningBackRoute)}
              onToggleLike={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSave={handleToggleSaveRecipe}
              onCompleteLearning={handleCompleteLearning}
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'community' && (
            <CommunityHubPage
              city={cityInfo.city}
              posts={publicCommunityPosts}
              challenges={challenges}
              joinedChallengeIds={joinedChallengeIds}
              likedPostIds={likedPostIds}
              isPostDetailOpen={activeDetailPost !== null}
              activeFeedTab={communityFeedTab}
              onFeedTabChange={setCommunityFeedTab}
              searchQuery={communityQuery}
              onSearchQueryChange={setCommunityQuery}
              savedScrollTop={communityScrollTopRef.current}
              onScrollTopChange={(top) => {
                communityScrollTopRef.current = top;
              }}
              onOpenCityPicker={openCityPicker}
              onOpenMarket={() =>
                navigateTo({ type: 'market', returnRoute: sceneRoute })
              }
              onToggleLikePost={(id) => toggleIdInList(setLikedPostIds, id)}
              onOpenPostDetail={openPostDetail}
              onOpenCreatorProfile={(authorName) => setActiveCreatorName(authorName)}
              onOpenChallenge={(challengeId) =>
                navigateTo({
                  type: 'challenges',
                  activeChallengeId: challengeId,
                  returnTab: 'community',
                })
              }
              onAddPost={handleAddCommunityPost}
            />
          )}

          {sceneRoute.type === 'market' && (
            <MarketPage
              products={marketProducts}
              purchasedIds={purchasedMarketIds}
              onBack={() => navigateTo(sceneRoute.returnRoute)}
              onPurchaseItem={(product) => {
                setPurchasedMarketIds((prev) =>
                  prev.includes(product.id) ? prev : [...prev, product.id]
                );
                const newOrder: OrderRecord = {
                  id: `ORD-${Date.now().toString().slice(-8)}`,
                  items: [
                    {
                      productId: product.id,
                      title: product.title,
                      seller: product.seller,
                      unit: product.unit,
                      price: product.price,
                      quantity: 1,
                      image: product.image,
                    },
                  ],
                  totalPrice: product.price,
                  status: '待发货',
                  createdAt: '刚刚',
                };
                setOrders((prev) => [newOrder, ...prev]);
                if (appSettings.logisticsAlert) {
                  setNotifications((prev) => [
                    {
                      id: `n-${Date.now()}`,
                      category: '交易',
                      title: `市集下单成功：${product.title}`,
                      desc: `已从「${product.seller}」下单 ${product.unit}，共计 ¥${product.price}（体验订单，不会产生真实扣款）。`,
                      time: '刚刚',
                      unread: true,
                    },
                    ...prev,
                  ]);
                }
              }}
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'profile' && (
            <ProfileHubPage
              nickname={profileInfo.nickname}
              bio={profileInfo.bio}
              kitchenId={profileInfo.kitchenId}
              avatarUrl={profileInfo.avatarUrl}
              coverImage={profileInfo.coverImage}
              followingCount={friendsList.filter((f) => f.status === 'friend').length}
              city={cityInfo.city}
              selectedMood={selectedMood}
              completedChallengeCount={completedChallengeSteps.length}
              assistantForm={assistantForm}
              posts={communityPosts}
              allRecipes={allKnownRecipes}
              creativeRecipes={creativeRecipes}
              challenges={challenges}
              joinedChallengeIds={joinedChallengeIds}
              isPostDetailOpen={activeDetailPost !== null}
              likedPostIds={likedPostIds}
              favoritedPostIds={favoritedPostIds}
              likedRecipeIds={likedRecipeIds}
              savedRecipeIds={savedRecipeIds}
              likedCreativeIds={likedCreativeIds}
              favoritedCreativeIds={favoritedCreativeIds}
              likedChallengeIds={likedChallengeIds}
              favoritedChallengeIds={favoritedChallengeIds}
              checkIns={recipeCheckIns}
              activeMainTab={profileMainTab}
              onMainTabChange={setProfileMainTab}
              onOpenCityPicker={openCityPicker}
              onToggleAssistantForm={() =>
                setAssistantForm((prev) => (prev === 'hat' ? 'human' : 'hat'))
              }
              onOpenEditProfile={() =>
                navigateTo({ type: 'profile-edit', returnRoute: sceneRoute })
              }
              onOpenShowcase={() =>
                navigateTo({ type: 'profile-showcase', returnRoute: sceneRoute })
              }
              onOpenDrawerPage={(menuKey) =>
                navigateTo({ type: 'profile-menu', menuKey, returnRoute: sceneRoute })
              }
              onOpenLearning={(recipe) =>
                openRecipeLearning(recipe, { type: 'tab', tab: 'profile' })
              }
              onOpenChallengesPage={() => navigateTo({ type: 'challenges' })}
              onAddPost={handleAddCommunityPost}
              onOpenCheckInCompose={() => {
                setProfileMainTab('checkin');
                navigateTo({
                  type: 'profile-checkin-compose',
                  returnRoute: sceneRoute,
                });
              }}
              onOpenPostDetail={openPostDetail}
              onOpenDailyChallenge={() => {
                setDailyChallengeFeedback(null);
                navigateTo({ type: 'daily-challenge', returnTab: 'profile' });
              }}
            />
          )}

          {sceneRoute.type === 'profile-checkin-compose' && (
            <ProfileCheckInComposePage
              onCancel={() => navigateTo(sceneRoute.returnRoute)}
              onSubmit={(draft) => {
                const now = Date.now();
                const timeLabel = new Date(now).toLocaleTimeString('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                for (const item of draft.mediaItems) {
                  if (item.url.startsWith('blob:')) {
                    submittedMediaUrlsRef.current.add(item.url);
                  }
                }
                const firstImage = draft.mediaItems.find((m) => m.type === 'image');
                const coverUrl = firstImage?.url ?? draft.mediaItems[0]?.url ?? '';
                const imageUrls = draft.mediaItems
                  .filter((m) => m.type === 'image')
                  .map((m) => m.url);

                setRecipeCheckIns((prev) => [
                  {
                    id: `chk-${now}-${Math.random().toString(36).slice(2, 6)}`,
                    recipeId: 'tomato-scrambled-eggs',
                    recipeTitle: draft.title,
                    dateStr: `今天 ${timeLabel}`,
                    createdAt: now,
                    note: draft.note,
                    moodLabel: draft.moodLabel,
                    image: coverUrl,
                    images: imageUrls.length > 0 ? imageUrls : undefined,
                    mediaItems:
                      draft.mediaItems.length > 0 ? draft.mediaItems : undefined,
                    isLocalMedia: draft.mediaItems.length > 0,
                  },
                  ...prev,
                ]);
                setProfileMainTab('checkin');
                navigateTo(sceneRoute.returnRoute);
              }}
            />
          )}

          {sceneRoute.type === 'profile-edit' && (
            <ProfileEditPage
              profile={profileInfo}
              city={cityInfo.city}
              assistantForm={assistantForm}
              onBack={() => navigateTo(sceneRoute.returnRoute)}
              onToggleAssistantForm={() =>
                setAssistantForm((prev) => (prev === 'hat' ? 'human' : 'hat'))
              }
              onOpenCityPicker={openCityPicker}
              onSaveProfile={(next) => {
                if (next.avatarUrl?.startsWith('blob:')) {
                  submittedMediaUrlsRef.current.add(next.avatarUrl);
                }
                if (next.coverImage?.startsWith('blob:')) {
                  submittedMediaUrlsRef.current.add(next.coverImage);
                }
                setProfileInfo(next);
              }}
            />
          )}

          {sceneRoute.type === 'profile-showcase' && (
            <ProfileShowcasePage
              items={showcaseItems}
              onBack={() => navigateTo(sceneRoute.returnRoute)}
              onAddShowcaseItem={(item) => {
                if (item.image.startsWith('blob:')) {
                  submittedMediaUrlsRef.current.add(item.image);
                }
                setShowcaseItems((prev) => [item, ...prev]);
              }}
              onToggleShowcaseOnSale={(id) =>
                setShowcaseItems((prev) =>
                  prev.map((item) =>
                    item.id === id ? { ...item, onSale: !item.onSale } : item
                  )
                )
              }
              onUpdateShowcaseStock={(id, delta) =>
                setShowcaseItems((prev) =>
                  prev.map((item) =>
                    item.id === id
                      ? { ...item, stock: Math.max(0, item.stock + delta) }
                      : item
                  )
                )
              }
            />
          )}

          {sceneRoute.type === 'profile-menu' && (
            <ProfileMenuPage
              menuKey={sceneRoute.menuKey}
              nickname={profileInfo.nickname}
              kitchenId={profileInfo.kitchenId}
              city={cityInfo.city}
              preferences={userPreferences}
              friends={friendsList}
              drafts={drafts}
              history={browsingHistory}
              orders={orders}
              cartItems={cartItems}
              hasAgreedGuidelines={hasAgreedGuidelines}
              appSettings={appSettings}
              onBack={() => navigateTo(sceneRoute.returnRoute)}
              onNavigateMenu={(menuKey) =>
                navigateTo({
                  type: 'profile-menu',
                  menuKey,
                  returnRoute: sceneRoute.returnRoute,
                })
              }
              onOpenEditProfile={() =>
                navigateTo({ type: 'profile-edit', returnRoute: sceneRoute })
              }
              onOpenMarket={() =>
                navigateTo({ type: 'market', returnRoute: sceneRoute })
              }
              onOpenChefAssistant={openChefChat}
              onUpdatePreferences={setUserPreferences}
              onUpdateFriendStatus={(friendId, status) =>
                setFriendsList((prev) =>
                  prev.map((f) => (f.id === friendId ? { ...f, status } : f))
                )
              }
              onSaveDraft={(draft) =>
                setDrafts((prev) => {
                  const exists = prev.some((d) => d.id === draft.id);
                  return exists
                    ? prev.map((d) => (d.id === draft.id ? draft : d))
                    : [draft, ...prev];
                })
              }
              onPublishDraft={(draft) => {
                if (draft.mode === 'work') {
                  setCommunityPosts((prev) => [
                    {
                      id: `post-${Date.now()}`,
                      user: profileInfo.nickname,
                      city: cityInfo.city,
                      timeAgo: '刚刚',
                      moodLabel: activeMoodObj?.label ?? '开心',
                      topicTag: draft.topicTag || '#我的作品',
                      mediaType: draft.mediaType ?? 'image',
                      isFollowedAuthor: true,
                      isMyWork: true,
                      visibility: appSettings.defaultPrivateWork ? 'private' : 'public',
                      title: draft.title,
                      content: draft.content,
                      image: draft.image,
                      likes: 1,
                      comments: 0,
                      commentsList: [],
                    },
                    ...prev,
                  ]);
                  setProfileMainTab('works');
                } else {
                  setRecipeCheckIns((prev) => [
                    {
                      id: `chk-${Date.now()}`,
                      recipeId: 'tomato-scrambled-eggs',
                      recipeTitle: draft.title,
                      dateStr: '刚刚',
                      note: draft.content,
                      image: draft.image,
                    },
                    ...prev,
                  ]);
                  setProfileMainTab('checkin');
                }
                setDrafts((prev) => prev.filter((d) => d.id !== draft.id));
              }}
              onDeleteDraft={(draftId) =>
                setDrafts((prev) => prev.filter((d) => d.id !== draftId))
              }
              onOpenHistoryTarget={(item) => {
                if (item.targetType === 'post') {
                  openPostDetail(item.targetId);
                  return;
                }
                const targetRecipe =
                  allKnownRecipes.find((r) => r.id === item.targetId) ?? RECIPES[0];
                openRecipeLearning(targetRecipe, sceneRoute);
              }}
              onDeleteHistoryItem={(id) =>
                setBrowsingHistory((prev) => prev.filter((item) => item.id !== id))
              }
              onClearHistory={() => setBrowsingHistory([])}
              onUpdateOrderStatus={(orderId, status) => {
                setOrders((prev) =>
                  prev.map((o) => (o.id === orderId ? { ...o, status } : o))
                );
                if (appSettings.logisticsAlert) {
                  setNotifications((prev) => [
                    {
                      id: `n-${Date.now()}`,
                      category: '物流',
                      title: `订单 ${orderId} 状态已更新`,
                      desc: `当前订单状态已变更为「${status}」。`,
                      time: '刚刚',
                      unread: true,
                    },
                    ...prev,
                  ]);
                }
              }}
              onReorderToCart={(order) => {
                setCartItems((prev) => {
                  const next = [...prev];
                  for (const item of order.items) {
                    const idx = next.findIndex((c) => c.productId === item.productId);
                    if (idx !== -1) {
                      next[idx] = {
                        ...next[idx],
                        quantity: next[idx].quantity + item.quantity,
                        selected: true,
                      };
                    } else {
                      next.unshift({
                        id: `cart-${Date.now()}-${item.productId}`,
                        sourceType: 'market',
                        productId: item.productId,
                        title: item.title,
                        seller: item.seller,
                        unit: item.unit,
                        price: item.price,
                        quantity: item.quantity,
                        selected: true,
                        image: item.image,
                      });
                    }
                  }
                  return next;
                });
              }}
              onToggleCartSelect={(cartId) =>
                setCartItems((prev) =>
                  prev.map((c) =>
                    c.id === cartId ? { ...c, selected: !c.selected } : c
                  )
                )
              }
              onToggleCartSelectAll={(selected) =>
                setCartItems((prev) => prev.map((c) => ({ ...c, selected })))
              }
              onUpdateCartQty={(cartId, delta) =>
                setCartItems((prev) =>
                  prev.map((c) =>
                    c.id === cartId
                      ? { ...c, quantity: Math.max(1, c.quantity + delta) }
                      : c
                  )
                )
              }
              onRemoveCartItem={(cartId) =>
                setCartItems((prev) => prev.filter((c) => c.id !== cartId))
              }
              onCheckoutCart={() => {
                const selected = cartItems.filter((c) => c.selected);
                if (selected.length === 0) return null;
                const totalPrice = Number(
                  selected
                    .reduce((sum, item) => sum + item.price * item.quantity, 0)
                    .toFixed(1)
                );
                const createdOrder: OrderRecord = {
                  id: `ORD-${Date.now().toString().slice(-8)}`,
                  items: selected.map((c) => ({
                    productId: c.productId,
                    title: c.title,
                    seller: c.seller,
                    unit: c.unit,
                    price: c.price,
                    quantity: c.quantity,
                    image: c.image,
                  })),
                  totalPrice,
                  status: '待发货',
                  createdAt: '刚刚',
                };
                setOrders((prev) => [createdOrder, ...prev]);
                setCartItems((prev) => prev.filter((c) => !c.selected));
                if (appSettings.logisticsAlert) {
                  setNotifications((prev) => [
                    {
                      id: `n-${Date.now()}`,
                      category: '交易',
                      title: `购物车结算成功：¥${totalPrice}`,
                      desc: `已生成体验订单 ${createdOrder.id}，可在个人中心「订单」页查看进度（不会产生真实扣款）。`,
                      time: '刚刚',
                      unread: true,
                    },
                    ...prev,
                  ]);
                }
                return createdOrder;
              }}
              onToggleAgreeGuidelines={() => setHasAgreedGuidelines((v) => !v)}
              onUpdateAppSettings={setAppSettings}
            />
          )}
        </main>

        {/* Fixed 5-Tab Bottom Navigation Bar on top-level tabs */}
        {showBottomNav && (
          <BottomNavBar
            activeTab={activeTab}
            onChangeTab={(tab) => {
              if (tab === 'recipes') setRecipeInitialQuery('');
              navigateTo({ type: 'tab', tab });
            }}
          />
        )}

        {/* Local Freely-Draggable Floating Vegetable Basket (Ingredients pages only) */}
        {showVegetableBasket && (
          <FloatingVegetableBasket
            containerRef={phoneFrameRef}
            basketRef={basketRef}
            position={basketPosition}
            onPositionChange={setBasketPosition}
            basketCount={basketNames.length}
            isHidden={isChatOpen}
            hasBottomNav={showBottomNav}
            bottomSafeOffset={showVegetableBasket ? 124 : 0}
            isHoveringDrop={isBasketHover}
            bounceKey={basketBounceKey}
            onOpenCookingLab={() => {
              setIsCookingLandscape(false);
              setSceneRoute({ type: 'cooking-lab' });
            }}
          />
        )}

        {/* Fixed Draggable & Double-Click Morphing AI Chef Assistant across all pages */}
        <FloatingChefAssistant
          containerRef={phoneFrameRef}
          form={assistantForm}
          isChatOpen={isChatOpen}
          isHidden={hideFloatingAssistant}
          bottomSafeOffset={showVegetableBasket ? 124 : 0}
          onToggleForm={() =>
            setAssistantForm((prev) => (prev === 'hat' ? 'human' : 'hat'))
          }
          onOpenChat={openChefChat}
        />

        {/* Interactive Detail Sheets */}
        <RecipeDetailSheet
          recipe={activeRecipe}
          isSaved={activeRecipe ? savedRecipeIds.includes(activeRecipe.id) : false}
          onToggleSave={handleToggleSaveRecipe}
          onClose={() => {
            setActiveRecipeId(null);
            setCustomActiveRecipe(null);
          }}
          onAskChef={handleAskChefWithPrompt}
          onStartLearning={(recipe) => openRecipeLearning(recipe, sceneRoute)}
        />

        <NotificationsSheet
          isOpen={isNotificationsOpen}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onClose={() => setIsNotificationsOpen(false)}
        />

        {/* 全屏社区/个人作品详情页（自适应原图/视频比例、分享、私密/恢复/删除管理） */}
        <AnimatePresence>
          {activeDetailPost && (
            <CommunityPostDetailPage
              key={activeDetailPost.id}
              post={activeDetailPost}
              challenges={challenges}
              joinedChallengeIds={joinedChallengeIds}
              isLiked={likedPostIds.includes(activeDetailPost.id)}
              isFavorited={favoritedPostIds.includes(activeDetailPost.id)}
              onClose={() => setActivePostDetailId(null)}
              onToggleLike={(id) => toggleIdInList(setLikedPostIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedPostIds, id)}
              onAddComment={handleAddPostComment}
              onOpenChallenge={(challengeId) =>
                setSceneRoute({
                  type: 'challenges',
                  activeChallengeId: challengeId,
                  returnTab:
                    sceneRoute.type === 'tab' ? sceneRoute.tab : 'community',
                })
              }
              onOpenOwnProfile={() =>
                setSceneRoute({ type: 'tab', tab: 'profile' })
              }
              onOpenCreatorProfile={(authorName) => setActiveCreatorName(authorName)}
              onChangeVisibility={handleChangePostVisibility}
              onDeletePost={handleDeletePost}
            />
          )}
        </AnimatePresence>

        {/* 独立创作者个人主页（参考抖音个人主页布局，延续掌饭小厨清爽设计语言） */}
        <AnimatePresence>
          {activeCreatorName && (
            <CreatorProfilePage
              key={activeCreatorName}
              authorName={activeCreatorName}
              allPosts={communityPosts}
              isFollowed={followedAuthorNames.includes(activeCreatorName)}
              isMe={
                activeCreatorName === profileInfo.nickname ||
                activeCreatorName === '小厨 · 掌饭生活家'
              }
              onToggleFollow={handleToggleFollowAuthor}
              onClose={() => setActiveCreatorName(null)}
              onSelectPost={(postId) => {
                setActivePostDetailId(postId);
                setActiveCreatorName(null);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
