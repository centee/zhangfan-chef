import React, { useRef, useState } from 'react';
import { Wifi } from 'lucide-react';
import {
  CITY_SEASONALS,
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
import { INITIAL_CHECK_INS } from './data/scene3Data';
import {
  INITIAL_MARKET_PRODUCTS,
  INITIAL_SHOWCASE_PRODUCTS,
  SCENE4_COMMUNITY_POSTS,
  generateSimulatedChefReply,
} from './data/scene4Data';
import type {
  AssistantForm,
  ChallengeItem,
  ChatMessage,
  CitySeasonalInfo,
  CommunityPost,
  CreativeRecipeItem,
  MarketProduct,
  MoodId,
  NotificationItem,
  PantryIngredient,
  Recipe,
  RecipeCheckIn,
  RegionalDishItem,
  RestaurantItem,
  SceneRoute,
  ShowcaseProduct,
  TabKey,
} from './types/kitchen';
import { HomeView } from './components/HomeView';
import { BottomNavBar } from './components/BottomNavBar';
import { FloatingChefAssistant } from './components/FloatingChefAssistant';
import { FloatingVegetableBasket } from './components/FloatingVegetableBasket';
import { ChefChatPanel } from './components/ChefChatPanel';
import {
  ChallengeSheet,
  CityPickerSheet,
  NotificationsSheet,
  RecipeDetailSheet,
} from './components/DetailSheets';
import { FoodChallengePage } from './components/scene1/FoodChallengePage';
import { CreativeKitchenPage } from './components/scene1/CreativeKitchenPage';
import { WhatToEatPage } from './components/scene1/WhatToEatPage';
import { WhereToEatPage } from './components/scene1/WhereToEatPage';
import { IngredientsHubPage } from './components/scene2/IngredientsHubPage';
import { CookingLabPage } from './components/scene2/CookingLabPage';
import { RecipesHubPage } from './components/scene3/RecipesHubPage';
import { RecipeLearningPage } from './components/scene3/RecipeLearningPage';
import { CommunityHubPage } from './components/scene4/CommunityHubPage';
import { ProfileHubPage } from './components/scene4/ProfileHubPage';

export default function App() {
  const phoneFrameRef = useRef<HTMLDivElement | null>(null);
  const basketRef = useRef<HTMLButtonElement | null>(null);

  const [sceneRoute, setSceneRoute] = useState<SceneRoute>({ type: 'tab', tab: 'home' });
  const [cityInfo, setCityInfo] = useState<CitySeasonalInfo>(CITY_SEASONALS[0]);
  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [completedChallengeSteps, setCompletedChallengeSteps] = useState<string[]>(['step-1']);

  // Floating AI Assistant state (persists form, position, and chat history)
  const [assistantForm, setAssistantForm] = useState<AssistantForm>('hat');
  const [isChatOpen, setIsChatOpen] = useState(false);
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
  const [isChallengeOpen, setIsChallengeOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isCityPickerOpen, setIsCityPickerOpen] = useState(false);

  // Scene 1 shared interactive states
  const [challenges, setChallenges] = useState<ChallengeItem[]>(INITIAL_CHALLENGES);
  const [joinedChallengeIds, setJoinedChallengeIds] = useState<string[]>(['ch-official-autumn']);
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
  const [marketProducts] = useState<MarketProduct[]>(INITIAL_MARKET_PRODUCTS);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseProduct[]>(INITIAL_SHOWCASE_PRODUCTS);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const allKnownRecipes = [...extraRecipes, ...RECIPES];
  const activeRecipe =
    customActiveRecipe ?? allKnownRecipes.find((r) => r.id === activeRecipeId) ?? null;
  const activeMoodObj = MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? null;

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

  const handleAskChefWithPrompt = (prompt: string) => {
    setIsChatOpen(true);
    handleSendChatMessage(prompt);
  };

  const handleAddRestaurant = (dishId: string, shop: RestaurantItem) => {
    setRegionalDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, restaurants: [shop, ...d.restaurants] } : d
      )
    );
  };

  const openRecipeLearning = (recipe: Recipe, returnTo: SceneRoute = sceneRoute) => {
    if (!allKnownRecipes.some((r) => r.id === recipe.id)) {
      setExtraRecipes((prev) => [recipe, ...prev]);
    }
    setIsCookingLandscape(false);
    setLearningBackRoute(returnTo);
    setSceneRoute({ type: 'recipe-learning', recipeId: recipe.id });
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

  const activeTab: TabKey = sceneRoute.type === 'tab' ? sceneRoute.tab : 'home';
  const showBottomNav = sceneRoute.type === 'tab';
  const showVegetableBasket = sceneRoute.type === 'tab' && sceneRoute.tab === 'ingredients';
  const isLandscapeFrame = sceneRoute.type === 'cooking-lab' && isCookingLandscape;

  const whereToEatDish =
    sceneRoute.type === 'where-to-eat'
      ? regionalDishes.find((d) => d.id === sceneRoute.dishId) ?? regionalDishes[0]
      : null;

  const learningRecipe =
    sceneRoute.type === 'recipe-learning'
      ? allKnownRecipes.find((r) => r.id === sceneRoute.recipeId) ?? RECIPES[0]
      : null;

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

        {/* Scrollable main page area */}
        <main className="flex-1 overflow-y-auto no-scrollbar">
          {sceneRoute.type === 'tab' && sceneRoute.tab === 'home' && (
            <HomeView
              cityInfo={cityInfo}
              unreadNotifications={unreadCount}
              selectedMood={selectedMood}
              completedChallengeSteps={completedChallengeSteps}
              likedRecipeIds={likedRecipeIds}
              savedRecipeIds={savedRecipeIds}
              onOpenNotifications={() => setIsNotificationsOpen(true)}
              onOpenCityPicker={() => setIsCityPickerOpen(true)}
              onOpenContest={() => setSceneRoute({ type: 'challenges' })}
              onSelectMood={(mood) =>
                setSelectedMood((prev) => (prev === mood ? null : mood))
              }
              onToggleLikeRecipe={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSaveRecipe={handleToggleSaveRecipe}
              onOpenChallenge={() => setIsChallengeOpen(true)}
              onOpenCreativeCategory={(catId) =>
                setSceneRoute({ type: 'creative', category: catId })
              }
              onOpenWhatToEat={() => setSceneRoute({ type: 'what-to-eat' })}
              onOpenRecipe={(id) => {
                setCustomActiveRecipe(null);
                setActiveRecipeId(id);
              }}
              onAskChefWithPrompt={handleAskChefWithPrompt}
            />
          )}

          {sceneRoute.type === 'challenges' && (
            <FoodChallengePage
              challenges={challenges}
              joinedChallengeIds={joinedChallengeIds}
              likedChallengeIds={likedChallengeIds}
              favoritedChallengeIds={favoritedChallengeIds}
              onBack={() => setSceneRoute({ type: 'tab', tab: 'home' })}
              onToggleJoin={(id) => toggleIdInList(setJoinedChallengeIds, id)}
              onToggleLike={(id) => toggleIdInList(setLikedChallengeIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedChallengeIds, id)}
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
              onBack={() => setSceneRoute({ type: 'tab', tab: 'home' })}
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
              city={cityInfo.city}
              dishes={regionalDishes}
              likedIds={likedRegionalIds}
              favoritedIds={favoritedRegionalIds}
              onBack={() => setSceneRoute({ type: 'tab', tab: 'home' })}
              onOpenCityPicker={() => setIsCityPickerOpen(true)}
              onToggleLike={(id) => toggleIdInList(setLikedRegionalIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedRegionalIds, id)}
              onCookAtHome={(recipeId) => {
                setCustomActiveRecipe(null);
                setActiveRecipeId(recipeId);
              }}
              onWhereToEat={(dishId) => setSceneRoute({ type: 'where-to-eat', dishId })}
              onAddRecommendDish={(dish) => setRegionalDishes((prev) => [dish, ...prev])}
            />
          )}

          {sceneRoute.type === 'where-to-eat' && whereToEatDish && (
            <WhereToEatPage
              dish={whereToEatDish}
              isLiked={likedRegionalIds.includes(whereToEatDish.id)}
              isFavorited={favoritedRegionalIds.includes(whereToEatDish.id)}
              onBack={() => setSceneRoute({ type: 'what-to-eat' })}
              onToggleLike={(id) => toggleIdInList(setLikedRegionalIds, id)}
              onToggleFavorite={(id) => toggleIdInList(setFavoritedRegionalIds, id)}
              onAddRestaurant={handleAddRestaurant}
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'ingredients' && (
            <IngredientsHubPage
              pantry={pantry}
              basketNames={basketNames}
              basketRef={basketRef}
              likedRecipeIds={likedRecipeIds}
              savedRecipeIds={savedRecipeIds}
              onAddPantryItems={(items) => setPantry((prev) => [...items, ...prev])}
              onUpdatePantryAmount={(id, delta) =>
                setPantry((prev) =>
                  prev.map((item) =>
                    item.id === id
                      ? { ...item, amount: Math.max(1, item.amount + delta) }
                      : item
                  )
                )
              }
              onDeletePantryItem={(id) =>
                setPantry((prev) => prev.filter((item) => item.id !== id))
              }
              onAddToBasket={(name) =>
                setBasketNames((prev) => (prev.includes(name) ? prev : [...prev, name]))
              }
              onRemoveFromBasket={(name) =>
                setBasketNames((prev) => prev.filter((n) => n !== name))
              }
              onBasketHoverChange={setIsBasketHover}
              onTriggerBasketBounce={() => setBasketBounceKey((k) => k + 1)}
              onOpenCookingLab={() => {
                setIsCookingLandscape(false);
                setSceneRoute({ type: 'cooking-lab' });
              }}
              onOpenRecipeDetail={(recipeId) => {
                setCustomActiveRecipe(null);
                setActiveRecipeId(recipeId);
              }}
              onToggleLikeRecipe={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSaveRecipe={handleToggleSaveRecipe}
              onViewMoreRecipesForIngredient={(ingredientName) => {
                setRecipeInitialQuery(ingredientName);
                setSceneRoute({ type: 'tab', tab: 'recipes' });
              }}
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
              onBack={() => setSceneRoute(learningBackRoute)}
              onToggleLike={(id) => toggleIdInList(setLikedRecipeIds, id)}
              onToggleSave={handleToggleSaveRecipe}
              onCompleteLearning={handleCompleteLearning}
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'community' && (
            <CommunityHubPage
              city={cityInfo.city}
              posts={communityPosts}
              likedPostIds={likedPostIds}
              favoritedPostIds={favoritedPostIds}
              marketProducts={marketProducts}
              onToggleLikePost={(id) => toggleIdInList(setLikedPostIds, id)}
              onToggleFavoritePost={(id) => toggleIdInList(setFavoritedPostIds, id)}
              onAddPostComment={(postId, text) =>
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
                )
              }
              onAddPost={(draft) =>
                setCommunityPosts((prev) => [
                  {
                    id: `post-${Date.now()}`,
                    user: '掌饭生活家',
                    city: cityInfo.city,
                    timeAgo: '刚刚',
                    moodLabel: activeMoodObj?.label ?? '开心',
                    topicTag: draft.topicTag,
                    mediaType: draft.mediaType,
                    isFollowedAuthor: true,
                    isMyWork: true,
                    title: draft.title,
                    content: draft.content,
                    image: draft.image,
                    likes: 1,
                    comments: 0,
                    commentsList: [],
                  },
                  ...prev,
                ])
              }
              onPurchaseMarketItem={(product) =>
                setNotifications((prev) => [
                  {
                    id: `n-${Date.now()}`,
                    category: '交易',
                    title: `市集模拟下单成功：${product.title}`,
                    desc: `已从「${product.seller}」购买 ${product.unit}，共计 ¥${product.price}（原型模拟交易）。`,
                    time: '刚刚',
                    unread: true,
                  },
                  ...prev,
                ])
              }
            />
          )}

          {sceneRoute.type === 'tab' && sceneRoute.tab === 'profile' && (
            <ProfileHubPage
              city={cityInfo.city}
              selectedMood={selectedMood}
              completedChallengeCount={completedChallengeSteps.length}
              assistantForm={assistantForm}
              posts={communityPosts}
              allRecipes={allKnownRecipes}
              creativeRecipes={creativeRecipes}
              challenges={challenges}
              likedPostIds={likedPostIds}
              favoritedPostIds={favoritedPostIds}
              likedRecipeIds={likedRecipeIds}
              savedRecipeIds={savedRecipeIds}
              likedCreativeIds={likedCreativeIds}
              favoritedCreativeIds={favoritedCreativeIds}
              likedChallengeIds={likedChallengeIds}
              favoritedChallengeIds={favoritedChallengeIds}
              checkIns={recipeCheckIns}
              showcaseItems={showcaseItems}
              onToggleAssistantForm={() =>
                setAssistantForm((prev) => (prev === 'hat' ? 'human' : 'hat'))
              }
              onOpenLearning={(recipe) =>
                openRecipeLearning(recipe, { type: 'tab', tab: 'profile' })
              }
              onOpenChallengesPage={() => setSceneRoute({ type: 'challenges' })}
              onPublishWork={(draft) =>
                setCommunityPosts((prev) => [
                  {
                    id: `post-${Date.now()}`,
                    user: '掌饭生活家',
                    city: cityInfo.city,
                    timeAgo: '刚刚',
                    moodLabel: activeMoodObj?.label ?? '开心',
                    topicTag: '#我的作品',
                    mediaType: 'image',
                    isFollowedAuthor: true,
                    isMyWork: true,
                    title: draft.title,
                    content: draft.content,
                    image: draft.image,
                    likes: 1,
                    comments: 0,
                    commentsList: [],
                  },
                  ...prev,
                ])
              }
              onAddManualCheckIn={(draft) =>
                setRecipeCheckIns((prev) => [
                  {
                    id: `chk-${Date.now()}`,
                    recipeId: 'tomato-scrambled-eggs',
                    recipeTitle: draft.title,
                    dateStr: '刚刚',
                    note: draft.note,
                    image: draft.image,
                  },
                  ...prev,
                ])
              }
              onAddShowcaseItem={(item) => setShowcaseItems((prev) => [item, ...prev])}
              onToggleShowcaseOnSale={(id) =>
                setShowcaseItems((prev) =>
                  prev.map((item) =>
                    item.id === id ? { ...item, onSale: !item.onSale } : item
                  )
                )
              }
            />
          )}
        </main>

        {/* Fixed 5-Tab Bottom Navigation Bar on top-level tabs */}
        {showBottomNav && (
          <BottomNavBar
            activeTab={activeTab}
            onChangeTab={(tab) => {
              if (tab === 'recipes') setRecipeInitialQuery('');
              setSceneRoute({ type: 'tab', tab });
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
          onToggleForm={() =>
            setAssistantForm((prev) => (prev === 'hat' ? 'human' : 'hat'))
          }
          onOpenChat={() => setIsChatOpen(true)}
        />

        {/* Floating Overlay AI Chat Panel */}
        <ChefChatPanel
          isOpen={isChatOpen}
          form={assistantForm}
          messages={chatMessages}
          isLoading={isChatLoading}
          city={cityInfo.city}
          moodLabel={activeMoodObj?.label ?? null}
          onClose={() => setIsChatOpen(false)}
          onToggleForm={() =>
            setAssistantForm((prev) => (prev === 'hat' ? 'human' : 'hat'))
          }
          onSendMessage={handleSendChatMessage}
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

        <ChallengeSheet
          isOpen={isChallengeOpen}
          completedSteps={completedChallengeSteps}
          onToggleStep={handleToggleChallengeStep}
          onOpenTomatoRecipe={() => {
            setCustomActiveRecipe(null);
            setActiveRecipeId('tomato-challenge-dish');
          }}
          onClose={() => setIsChallengeOpen(false)}
        />

        <NotificationsSheet
          isOpen={isNotificationsOpen}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onClose={() => setIsNotificationsOpen(false)}
        />

        <CityPickerSheet
          isOpen={isCityPickerOpen}
          currentCity={cityInfo}
          onSelectCity={(c) => setCityInfo(c)}
          onClose={() => setIsCityPickerOpen(false)}
        />
      </div>
    </div>
  );
}
