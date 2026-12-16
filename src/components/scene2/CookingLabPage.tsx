import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CATALOG_INGREDIENTS,
  COOKWARE_LIST,
  INGREDIENT_CATEGORIES,
  SEASONING_JARS,
  generateCookingOutcome,
} from '../../data/scene2Data';
import type {
  CookwareType,
  IngredientCategory,
  PantryIngredient,
  Recipe,
} from '../../types/kitchen';

interface CookingLabPageProps {
  pantry: PantryIngredient[];
  basketNames: string[];
  isLandscape: boolean;
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  onToggleOrientation: () => void;
  onBack: () => void;
  onToggleLikeRecipe: (id: string) => void;
  onToggleSaveRecipe: (id: string) => void;
  onLearnGeneratedRecipe: (recipe: Recipe) => void;
}

interface SprinkleEvent {
  id: number;
  jarId: string;
  jarName: string;
  emoji: string;
  count: number;
  level: string;
}

interface IngredientDragState {
  name: string;
  emoji: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
}

/** 3D 软萌黏土质感厨具插画（烤箱 / 炒锅 / 汤锅），横屏与竖屏共用同一套图形 */
const CookwareGraphic: React.FC<{
  type: CookwareType;
  className?: string;
  isActive?: boolean;
}> = ({ type, className = 'w-24 h-24', isActive = false }) => {
  if (type === 'oven') {
    return (
      <svg viewBox="0 0 120 104" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="ovenBodyTop" x1="18" y1="14" x2="94" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5F3EC" />
            <stop offset="100%" stopColor="#E4E0D4" />
          </linearGradient>
          <linearGradient id="ovenBodyFront" x1="16" y1="30" x2="76" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ECE9DF" />
            <stop offset="100%" stopColor="#D7D2C5" />
          </linearGradient>
          <linearGradient id="ovenBodySide" x1="74" y1="22" x2="108" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DCD7CA" />
            <stop offset="100%" stopColor="#C4BFB1" />
          </linearGradient>
          <radialGradient id="ovenGlow" cx="0.5" cy="0.55" r="0.6">
            <stop offset="0%" stopColor="#FFCA6A" />
            <stop offset="55%" stopColor="#E98A3A" />
            <stop offset="100%" stopColor="#7C4426" />
          </radialGradient>
        </defs>

        {/* 柔和投影 */}
        <ellipse cx="62" cy="91" rx="40" ry="7" fill="#42483F" fillOpacity={isActive ? 0.14 : 0.09} />

        {/* 底部防滑脚 */}
        <rect x="21" y="80" width="9" height="8" rx="4" fill="#3E3B39" />
        <rect x="61" y="82" width="9" height="8" rx="4" fill="#3E3B39" />
        <rect x="92" y="72" width="8" height="7" rx="3.5" fill="#4E4A47" />

        {/* 烤箱右侧透视立面 */}
        <path
          d="M72 28L101 18C104 17 107 19.5 107 23V69C107 72.5 105 75.5 101 77L74 87V28Z"
          fill="url(#ovenBodySide)"
        />
        {/* 烤箱顶部透视面 */}
        <path
          d="M16 32L49 17C52 15.5 55 15.5 58 16L102 18.5C105 19 104 21 101 22.5L74 34L16 32Z"
          fill="url(#ovenBodyTop)"
        />
        {/* 烤箱正面箱体 */}
        <rect x="15" y="29" width="61" height="57" rx="11" fill="url(#ovenBodyFront)" />
        <rect x="16" y="30" width="59" height="55" rx="10" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.2" />

        {/* 顶部双旋钮 */}
        <ellipse cx="45" cy="24" rx="5.5" ry="3.2" fill="#CFA968" />
        <ellipse cx="45" cy="23.2" rx="4.5" ry="2.4" fill="#E8C684" />
        <ellipse cx="75" cy="22" rx="5.5" ry="3.2" fill="#CFA968" />
        <ellipse cx="75" cy="21.2" rx="4.5" ry="2.4" fill="#E8C684" />

        {/* 玻璃门框 */}
        <rect x="23" y="42" width="40" height="34" rx="7" fill="#6F6B66" />
        <rect x="25.5" y="44.5" width="35" height="29" rx="5" fill="url(#ovenGlow)" />

        {/* 烤盘与金黄小点心 */}
        <rect x="27" y="64" width="32" height="2.6" rx="1.3" fill="#B59373" />
        <circle cx="34" cy="61" r="3" fill="#FFD97D" />
        <circle cx="40" cy="59.5" r="3.4" fill="#F9BE4F" />
        <circle cx="46" cy="61" r="3.1" fill="#FFD97D" />
        <circle cx="52" cy="61.5" r="2.7" fill="#F6B445" />
        <circle cx="43" cy="56.5" r="2.6" fill="#FFE69A" />

        {/* 玻璃反光 */}
        <path d="M29 48L35 67" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round" />

        {/* 暖金门把手 */}
        <rect x="29" y="34" width="28" height="4.8" rx="2.4" fill="#E6AE4C" />
        <rect x="30" y="34.5" width="26" height="1.8" rx="0.9" fill="#FAD784" />
        <rect x="66.5" y="49" width="4.5" height="19" rx="2.25" fill="#E6AE4C" />
        <rect x="67.2" y="50" width="1.6" height="16" rx="0.8" fill="#FAD784" />
      </svg>
    );
  }

  if (type === 'wok') {
    return (
      <svg viewBox="0 0 112 116" fill="none" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="wokOuterRim" cx="0.38" cy="0.32" r="0.68">
            <stop offset="0%" stopColor="#6E7275" />
            <stop offset="65%" stopColor="#4A4E52" />
            <stop offset="100%" stopColor="#35383B" />
          </radialGradient>
          <radialGradient id="wokInnerBowl" cx="0.4" cy="0.38" r="0.64">
            <stop offset="0%" stopColor="#5D6164" />
            <stop offset="70%" stopColor="#43474A" />
            <stop offset="100%" stopColor="#303336" />
          </radialGradient>
          <linearGradient id="wokHandle" x1="50" y1="78" x2="62" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4C4F52" />
            <stop offset="50%" stopColor="#383B3E" />
            <stop offset="100%" stopColor="#2A2C2F" />
          </linearGradient>
        </defs>

        {/* 柔和投影 */}
        <ellipse cx="56" cy="54" rx="43" ry="43" fill="#42483F" fillOpacity={isActive ? 0.14 : 0.08} />
        <rect x="49" y="82" width="14" height="30" rx="7" fill="#42483F" fillOpacity="0.14" />

        {/* 锅柄连接件 */}
        <rect x="49" y="76" width="14" height="10" rx="3" fill="#595D60" />
        {/* 锅柄 */}
        <rect x="48.5" y="81" width="15" height="30" rx="7.5" fill="url(#wokHandle)" />
        <rect x="51.5" y="84" width="3" height="22" rx="1.5" fill="#FFFFFF" fillOpacity="0.14" />
        <circle cx="56" cy="103" r="2.6" fill="#F2F4EE" />

        {/* 锅体外圈 */}
        <circle cx="56" cy="46" r="41" fill="url(#wokOuterRim)" />
        {/* 锅口内凹圆 */}
        <circle cx="56" cy="46" r="35" fill="url(#wokInnerBowl)" stroke="#6C7074" strokeWidth="1.5" />
        <circle cx="56" cy="47" r="24" fill="#3C4043" fillOpacity="0.65" />

        {/* 柔和弧形高光 */}
        <path
          d="M28 33C33 21 45 15 58 15"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M34 59C41 68 53 72 64 69"
          stroke="#FFFFFF"
          strokeOpacity="0.1"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 104" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="potBodyGrad" cx="0.35" cy="0.38" r="0.68">
          <stop offset="0%" stopColor="#DDD9D2" />
          <stop offset="65%" stopColor="#BEB9B0" />
          <stop offset="100%" stopColor="#9C978E" />
        </radialGradient>
        <radialGradient id="potLidGrad" cx="0.38" cy="0.3" r="0.65">
          <stop offset="0%" stopColor="#E6E2DC" />
          <stop offset="70%" stopColor="#C8C3BA" />
          <stop offset="100%" stopColor="#A9A49B" />
        </radialGradient>
      </defs>

      {/* 柔和投影 */}
      <ellipse cx="60" cy="91" rx="39" ry="7.5" fill="#42483F" fillOpacity={isActive ? 0.14 : 0.08} />

      {/* 左右双耳把手 */}
      <path
        d="M26 40C14 39 12 52 24 54"
        stroke="#B5B0A7"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M25 39C16 39 15 48 22 50"
        stroke="#DDD9D2"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M94 40C106 39 108 52 96 54"
        stroke="#B5B0A7"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M95 39C104 39 105 48 98 50"
        stroke="#DDD9D2"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* 圆润锅身 */}
      <path
        d="M22 39H98C99 58 95 86 60 86C25 86 21 58 22 39Z"
        fill="url(#potBodyGrad)"
      />
      {/* 锅身高光 */}
      <path
        d="M32 48C31 61 34 73 41 78"
        stroke="#FFFFFF"
        strokeOpacity="0.38"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* 锅盖缘与穹顶 */}
      <ellipse cx="60" cy="38.5" rx="38" ry="6.5" fill="#B2ADA4" />
      <path
        d="M25 38C26 24 41 18 60 18C79 18 94 24 95 38H25Z"
        fill="url(#potLidGrad)"
      />
      <path
        d="M37 29C43 24 51 22 60 22"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* 锅盖圆钮 */}
      <ellipse cx="60" cy="17.5" rx="7" ry="4" fill="#B6B1A8" />
      <ellipse cx="60" cy="14" rx="9" ry="5.2" fill="#D5D0C7" />
      <ellipse cx="58" cy="12.8" rx="4" ry="2" fill="#ECE9E2" />
    </svg>
  );
};

/** 调料架右下角小银勺 SVG */
const LittleSpoonGraphic: React.FC<{ className?: string }> = ({ className = 'w-8 h-6' }) => (
  <svg viewBox="0 0 48 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="spoonGrad" x1="6" y1="6" x2="42" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ECEEF1" />
        <stop offset="55%" stopColor="#C8CDD4" />
        <stop offset="100%" stopColor="#9FA5AE" />
      </linearGradient>
    </defs>
    <ellipse cx="24" cy="27" rx="16" ry="3" fill="#42483F" fillOpacity="0.1" />
    <path
      d="M23 14L40 4.5C42 3.3 44.5 4.2 44.2 6.4C44 7.7 42.8 8.7 41.4 9.5L25 18.2L23 14Z"
      fill="url(#spoonGrad)"
    />
    <ellipse cx="15" cy="19" rx="10.5" ry="7.2" transform="rotate(-14 15 19)" fill="url(#spoonGrad)" />
    <ellipse cx="14.5" cy="18.6" rx="7" ry="4.4" transform="rotate(-14 14.5 18.6)" fill="#B3B8C0" />
    <path d="M10 16.5C12 15 15 14.5 18 15" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** 软萌金色四角星装饰 */
const SparkleCluster: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
      fill="#FBE178"
    />
  </svg>
);

export const CookingLabPage: React.FC<CookingLabPageProps> = ({
  pantry,
  basketNames,
  isLandscape,
  likedRecipeIds,
  savedRecipeIds,
  onToggleOrientation,
  onBack,
  onToggleLikeRecipe,
  onToggleSaveRecipe,
  onLearnGeneratedRecipe,
}) => {
  // 锅具循环队列：[左位, 正中主锅, 右位]
  const [cookwareOrder, setCookwareOrder] = useState<[CookwareType, CookwareType, CookwareType]>([
    'oven',
    'wok',
    'pot',
  ]);
  const activeCookware = cookwareOrder[1];

  // 已放入厨具的食材（默认同步食材大全/菜篮子中选中的食材，支持拖入多个）
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(() =>
    Array.from(new Set(basketNames))
  );
  const prevBasketRef = useRef<string[]>(basketNames);
  const [sourceTab, setSourceTab] = useState<'selected' | IngredientCategory>('selected');
  const filterCategories: IngredientCategory[] = INGREDIENT_CATEGORIES.filter(
    (cat): cat is IngredientCategory => cat !== '全部'
  );

  // 用餐人数
  const [servings, setServings] = useState(1);

  // 调料点击次数记录（0 = 未加，1~4 对应各调料用量挡位）
  const [seasoningCounts, setSeasoningCounts] = useState<Record<string, number>>({
    'sea-salt': 1,
  });

  // 加调料微动画状态
  const [sprinkleEvents, setSprinkleEvents] = useState<SprinkleEvent[]>([]);
  const [bouncingJarId, setBouncingJarId] = useState<string | null>(null);
  const [activeDiaryOpen, setActiveDiaryOpen] = useState(false);
  const [diaryJarId, setDiaryJarId] = useState<string>(SEASONING_JARS[0].id);

  // 拖拽食材到正中间厨具
  const centerCookwareRef = useRef<HTMLDivElement | null>(null);
  const leftCookwareRef = useRef<HTMLDivElement | null>(null);
  const rightCookwareRef = useRef<HTMLDivElement | null>(null);
  const [dragState, setDragState] = useState<IngredientDragState | null>(null);
  const [isCenterDropHover, setIsCenterDropHover] = useState(false);
  const [dropWarning, setDropWarning] = useState<string | null>(null);
  const [cookwareBounceKey, setCookwareBounceKey] = useState(0);

  // 烹饪动效 & 生成食谱结果
  const [isCookingAnim, setIsCookingAnim] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(null);
  const sprinkleTimerRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = sprinkleTimerRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // 严格关联：厨房烹饪工坊内仅展示「我的食材」中录入的食材 + 「食材大全」中选中的食材
  const poolNames = Array.from(
    new Set([
      ...basketNames,
      ...pantry.map((p) => p.name),
    ])
  );

  // 外部更新「我的食材」或「食材大全选中」时，同步更新锅内可用食材
  useEffect(() => {
    const validSet = new Set(poolNames);
    const prevBasket = prevBasketRef.current;
    const newlySelectedInBasket = basketNames.filter((n) => !prevBasket.includes(n));
    const removedFromBasket = prevBasket.filter((n) => !basketNames.includes(n));
    prevBasketRef.current = basketNames;

    setSelectedIngredients((prev) => {
      const pruned = prev.filter(
        (name) => validSet.has(name) && !removedFromBasket.includes(name)
      );
      return Array.from(new Set([...pruned, ...newlySelectedInBasket]));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pantry, basketNames]);

  const displayedItems = poolNames
    .map((name) => {
      const pantryItem = pantry.find((p) => p.name === name);
      const catItem = CATALOG_INGREDIENTS.find((c) => c.name === name);
      const fromPantry = Boolean(pantryItem);
      const fromBasket = basketNames.includes(name);
      return {
        name,
        emoji: pantryItem?.emoji ?? catItem?.emoji ?? '🥘',
        category: pantryItem?.category ?? catItem?.category ?? ('鲜蔬' as IngredientCategory),
        fromPantry,
        fromBasket,
        amountText: pantryItem ? `${pantryItem.amount}${pantryItem.unit}` : '',
      };
    })
    .filter((item) => {
      if (sourceTab === 'selected') {
        return true;
      }
      return item.category === sourceTab;
    })
    .sort((a, b) => {
      if (sourceTab !== 'selected') return 0;
      const rank = (item: typeof a) => {
        if (selectedIngredients.includes(item.name)) return 0;
        if (item.fromBasket) return 1;
        return 2;
      };
      return rank(a) - rank(b);
    });

  const getEmojiForName = (name: string) =>
    pantry.find((p) => p.name === name)?.emoji ??
    CATALOG_INGREDIENTS.find((c) => c.name === name)?.emoji ??
    '🥘';

  // 点击左侧三角「<」：三个厨具逆时针轮转；点击右侧三角「>」：顺时针轮转
  const rotateCookwareCounterClockwise = () => {
    setCookwareOrder(([left, center, right]) => [center, right, left]);
  };

  const rotateCookwareClockwise = () => {
    setCookwareOrder(([left, center, right]) => [right, left, center]);
  };

  // 点击某调料罐：增加 1 次用量（到达上限后归零循环），触发加调料微动画
  const handleAddSeasoningTap = (jarId: string) => {
    const jar = SEASONING_JARS.find((j) => j.id === jarId);
    if (!jar) return;
    const prevCount = seasoningCounts[jarId] ?? 0;
    const nextCount = prevCount >= jar.tiers.length ? 0 : prevCount + 1;

    setSeasoningCounts((prev) => ({
      ...prev,
      [jarId]: nextCount,
    }));

    setBouncingJarId(jarId);
    const bounceTimer = window.setTimeout(() => {
      setBouncingJarId((curr) => (curr === jarId ? null : curr));
    }, 360);
    sprinkleTimerRef.current.push(bounceTimer);

    const tierLabel =
      nextCount === 0 ? '已清空' : jar.tiers[nextCount - 1]?.level ?? `${nextCount}次`;

    const eventId = Date.now() + Math.floor(Math.random() * 1000);
    setSprinkleEvents((prev) => [
      ...prev.slice(-3),
      {
        id: eventId,
        jarId,
        jarName: jar.name,
        emoji: jar.emoji,
        count: nextCount,
        level: tierLabel,
      },
    ]);
    setCookwareBounceKey((k) => k + 1);

    const clearTimer = window.setTimeout(() => {
      setSprinkleEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    }, 1050);
    sprinkleTimerRef.current.push(clearTimer);
  };

  const isPointInRect = (
    el: HTMLDivElement | null,
    x: number,
    y: number,
    pad = 18
  ) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      x >= rect.left - pad &&
      x <= rect.right + pad &&
      y >= rect.top - pad &&
      y <= rect.bottom + pad
    );
  };

  const handleIngredientPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    item: { name: string; emoji: string }
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDropWarning(null);
    setDragState({
      name: item.name,
      emoji: item.emoji,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    });
  };

  const handleIngredientPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const moved = dragState.moved || Math.hypot(dx, dy) > 6;
    setDragState({
      ...dragState,
      x: e.clientX,
      y: e.clientY,
      moved,
    });
    if (moved) {
      setIsCenterDropHover(isPointInRect(centerCookwareRef.current, e.clientX, e.clientY, 22));
    }
  };

  const handleIngredientPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const currentDrag = dragState;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    setDragState(null);
    setIsCenterDropHover(false);

    if (!currentDrag.moved) {
      // 轻点食材：快速加入/移出正中厨具
      setSelectedIngredients((prev) =>
        prev.includes(currentDrag.name)
          ? prev.filter((n) => n !== currentDrag.name)
          : [...prev, currentDrag.name]
      );
      setCookwareBounceKey((k) => k + 1);
      return;
    }

    // 拖拽释放：仅当落在正中间厨具区域时才放入锅中
    if (isPointInRect(centerCookwareRef.current, e.clientX, e.clientY, 22)) {
      setSelectedIngredients((prev) =>
        prev.includes(currentDrag.name) ? prev : [...prev, currentDrag.name]
      );
      setCookwareBounceKey((k) => k + 1);
      setDropWarning(null);
    } else if (
      isLandscape &&
      (isPointInRect(leftCookwareRef.current, e.clientX, e.clientY, 12) ||
        isPointInRect(rightCookwareRef.current, e.clientX, e.clientY, 12))
    ) {
      setDropWarning('横屏模式下，请将食材拖入正中间的厨具中哦～');
      window.setTimeout(() => setDropWarning(null), 2000);
    }
  };

  const handleRemoveIngredientFromPot = (name: string) => {
    setSelectedIngredients((prev) => prev.filter((n) => n !== name));
  };

  const handleStartCooking = () => {
    if (selectedIngredients.length === 0) {
      setDropWarning('请先将「我的食材」或「食材大全」已选食材放入厨具中哦～');
      window.setTimeout(() => setDropWarning(null), 2200);
      return;
    }
    setIsCookingAnim(true);
    window.setTimeout(() => {
      const outcome = generateCookingOutcome({
        selectedIngredients,
        cookware: activeCookware,
        servings,
        seasoningCounts,
      });
      setIsCookingAnim(false);
      setGeneratedRecipe(outcome);
    }, 550);
  };

  const activeCookwareMeta =
    COOKWARE_LIST.find((c) => c.id === activeCookware) ?? COOKWARE_LIST[1];

  const addedSeasoningsSummary = SEASONING_JARS.map((jar) => {
    const count = seasoningCounts[jar.id] ?? 0;
    if (count <= 0) return null;
    const tier = jar.tiers[Math.min(jar.tiers.length, count) - 1];
    return { jar, count, tier };
  }).filter((x): x is NonNullable<typeof x> => Boolean(x));

  // 给 6 个调料罐定义与参考图一致的柔和软萌罐盖/罐身配色
  const getJarVisualStyle = (jarId: string) => {
    switch (jarId) {
      case 'sea-chili':
        return { cap: '#DF9B63', body: '#F4DFCC', ring: '#C98249' };
      case 'sea-salt':
        return { cap: '#B2C887', body: '#EEF3E5', ring: '#95AD69' };
      case 'sea-soy':
        return { cap: '#D7AD7B', body: '#F1E6D6', ring: '#BC905E' };
      case 'sea-sugar':
        return { cap: '#ECCF77', body: '#FBF3D7', ring: '#D4B558' };
      case 'sea-vinegar':
        return { cap: '#CFA6A9', body: '#F4E7E8', ring: '#B4888B' };
      case 'sea-oyster':
      default:
        return { cap: '#9CB787', body: '#E8EFE2', ring: '#7E996A' };
    }
  };

  // 双层 3D 调料架（横屏右上 & 竖屏顶部完全共用一套视觉与交互）
  const renderSeasoningRack = (compact: boolean) => (
    <div className="relative flex flex-col items-center justify-center">
      {/* 柔和装饰小星点 */}
      <SparkleCluster
        className={`pointer-events-none absolute ${
          compact ? '-left-1 top-3 w-3.5 h-3.5' : 'left-1 top-6 w-4 h-4'
        }`}
      />
      <SparkleCluster
        className={`pointer-events-none absolute ${
          compact ? 'right-1 top-1 w-3 h-3' : 'right-3 top-9 w-4 h-4'
        }`}
      />

      {/* 两层木质/鼠尾草绿搁板 + 六个立体调料罐 */}
      <div className={`w-full ${compact ? 'max-w-[235px]' : 'max-w-[248px]'} space-y-1.5 relative`}>
        {[SEASONING_JARS.slice(0, 3), SEASONING_JARS.slice(3, 6)].map((row, shelfIdx) => (
          <div key={shelfIdx} className="relative pt-1">
            <div className="grid grid-cols-3 gap-2 px-2 relative z-10 items-end">
              {row.map((jar) => {
                const count = seasoningCounts[jar.id] ?? 0;
                const tierLabel =
                  count > 0 ? jar.tiers[Math.min(jar.tiers.length, count) - 1]?.level : '';
                const isBouncing = bouncingJarId === jar.id;
                const style = getJarVisualStyle(jar.id);

                return (
                  <motion.button
                    key={jar.id}
                    type="button"
                    onClick={() => handleAddSeasoningTap(jar.id)}
                    animate={
                      isBouncing
                        ? { rotate: [0, -14, 12, -5, 0], scale: [1, 1.12, 1], y: [0, -4, 0] }
                        : { rotate: 0, scale: 1, y: 0 }
                    }
                    transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                    aria-label={`添加${jar.name}`}
                    className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
                  >
                    {/* 用量次数角标 */}
                    {count > 0 && (
                      <span
                        className="absolute -top-1.5 right-0.5 z-20 px-1.5 h-4 rounded-full bg-[#E99A68] text-white text-[9px] font-bold flex items-center justify-center tabular-nums shadow-xs border border-white"
                        title={`${jar.name} · ${tierLabel}`}
                      >
                        ×{count}
                      </span>
                    )}

                    {/* 3D 立体罐盖 */}
                    <div
                      className={`${
                        compact ? 'w-[44px] h-[9px]' : 'w-[48px] h-[10px]'
                      } rounded-t-[8px] rounded-b-[3px] shadow-[inset_0_2px_2px_rgba(255,255,255,0.45)] border-b`}
                      style={{
                        backgroundColor: style.cap,
                        borderColor: style.ring,
                      }}
                    />

                    {/* 3D 圆柱罐身 + 纸质标签 */}
                    <div
                      className={`${
                        compact ? 'w-[46px] h-[30px]' : 'w-[50px] h-[33px]'
                      } rounded-b-[10px] border shadow-[0_3px_5px_rgba(66,72,63,0.14),inset_2px_0_4px_rgba(255,255,255,0.4)] flex flex-col items-center justify-center px-1 transition-transform group-hover:scale-[1.03] ${
                        count > 0 ? 'ring-2 ring-[#E9B85B]/80' : ''
                      }`}
                      style={{
                        backgroundColor: style.body,
                        borderColor: count > 0 ? '#E4AE4E' : '#C9C4B8',
                      }}
                    >
                      <div className="w-full rounded-[4px] bg-[#FAF8F2]/92 border border-[#DFD8CA]/80 py-0.5 px-0.5 flex flex-col items-center leading-none">
                        <span
                          className={`${
                            compact ? 'text-[10px]' : 'text-[10.5px]'
                          } font-bold text-[#42483F] tracking-tight`}
                        >
                          {jar.name}
                        </span>
                        {tierLabel && (
                          <span className="text-[7px] font-semibold text-[#A45D41] mt-0.5 leading-none whitespace-nowrap max-w-full truncate">
                            {tierLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* 立体木质/草木色搁板 */}
            <div
              className="mx-0.5 -mt-1 h-[9px] rounded-[4px] shadow-[0_3px_5px_rgba(66,72,63,0.16)] border-t border-white/45 border-b-2"
              style={{
                background: 'linear-gradient(180deg, #DEC39E 0%, #CCA97C 100%)',
                borderBottomColor: '#B58F62',
              }}
            />
          </div>
        ))}

        {/* 右下角小银勺装饰 */}
        <LittleSpoonGraphic
          className={`pointer-events-none absolute ${
            compact ? '-right-7 bottom-0 w-7 h-5' : '-right-7 bottom-0 w-8 h-6'
          }`}
        />
      </div>
    </div>
  );

  // 可复用的加调料微动画层（飘入正中间厨具上方）
  const renderSprinkleOverlay = () => (
    <div className="pointer-events-none absolute inset-x-0 -top-5 flex justify-center z-30">
      <AnimatePresence>
        {sprinkleEvents.map((ev) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, y: -16, scale: 0.78 }}
            animate={{ opacity: 1, y: 6, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.85 }}
            transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
            className="mx-0.5 px-2.5 py-0.5 rounded-full bg-[#42483F]/90 text-white text-[10px] font-bold shadow-md flex items-center gap-1 whitespace-nowrap"
          >
            <span>{ev.emoji}</span>
            <span>
              {ev.jarName}
              {ev.count > 0 ? ` ×${ev.count} · ${ev.level}` : ' 已清零'}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  // 正中主厨具（无死板方框，直接融入软萌厨房台面，支持多食材拖入与撒料微动画）
  const renderCenterCookwareZone = (compact: boolean) => (
    <motion.div
      ref={centerCookwareRef}
      data-testid="center-cookware-dropzone"
      key={`${activeCookware}-${cookwareBounceKey}`}
      initial={{ scale: 0.94, opacity: 0.88 }}
      animate={{
        scale: isCenterDropHover ? 1.07 : 1,
        opacity: 1,
      }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`relative flex flex-col items-center justify-center rounded-[24px] transition-all ${
        compact ? 'px-2 py-0.5' : 'px-3 py-1'
      } ${
        isCenterDropHover
          ? 'bg-[#E5EFE0]/90 ring-2 ring-[#91A982] shadow-sm'
          : 'bg-transparent'
      }`}
    >
      {renderSprinkleOverlay()}

      {/* 柔和星光点缀 */}
      <SparkleCluster
        className={`pointer-events-none absolute ${
          compact ? '-top-1 right-1 w-3.5 h-3.5' : 'top-0 right-1 w-4 h-4'
        }`}
      />
      <SparkleCluster
        className={`pointer-events-none absolute ${
          compact ? 'bottom-6 -left-1 w-3 h-3' : 'bottom-8 -left-1 w-3.5 h-3.5'
        }`}
      />

      <div className="relative flex items-center justify-center">
        <CookwareGraphic
          type={activeCookware}
          isActive
          className={compact ? 'w-[102px] h-[94px]' : 'w-[122px] h-[112px]'}
        />

        {/* 已入锅食材迷你浮标（不遮挡锅具质感，点击可移出） */}
        {selectedIngredients.length > 0 && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 flex items-center justify-center gap-0.5 flex-wrap pointer-events-auto ${
              compact ? 'top-[28px] max-w-[74px]' : 'top-[34px] max-w-[92px]'
            }`}
          >
            {selectedIngredients.slice(0, 4).map((name) => (
              <button
                key={name}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveIngredientFromPot(name);
                }}
                title={`点击从${activeCookwareMeta.name}移出${name}`}
                className="inline-flex items-center gap-0.5 px-1 py-[1px] rounded-full bg-white/90 hover:bg-[#FDF0EA] border border-[#DCE5D5] text-[#42483F] text-[8.5px] font-bold shadow-2xs cursor-pointer leading-tight"
              >
                <span>{getEmojiForName(name)}</span>
                <span className="max-w-[32px] truncate">{name}</span>
              </button>
            ))}
            {selectedIngredients.length > 4 && (
              <span className="px-1 rounded-full bg-[#42483F]/80 text-white text-[8.5px] font-bold tabular-nums">
                +{selectedIngredients.length - 4}
              </span>
            )}
          </div>
        )}

        {isCookingAnim && (
          <motion.div
            animate={{ y: [-2, -10, -2], opacity: [0.6, 1, 0.6] }}
            transition={{ repeat: Infinity, duration: 0.55 }}
            className="absolute -top-1 left-2 text-[16px]"
          >
            ✨
          </motion.div>
        )}
      </div>

      <span
        data-testid="active-cookware-name"
        className={`${
          compact ? 'text-[15px] -mt-0.5' : 'text-[17px] mt-0.5'
        } font-extrabold text-[#42483F] tracking-wide`}
      >
        {activeCookwareMeta.name}
      </span>
    </motion.div>
  );

  // 顶部浮动功能胶囊（调料提示 + 横屏/竖屏切换）
  const renderFloatingTopActions = (compact: boolean) => (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setActiveDiaryOpen(true)}
        aria-label="调料提示"
        className={`inline-flex items-center gap-1 rounded-full bg-[#6E8562] hover:bg-[#5E7453] text-white font-semibold shadow-xs cursor-pointer transition-colors ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        }`}
      >
        <BookOpen className="w-3 h-3" />
        <span>调料提示</span>
      </button>

      <button
        type="button"
        onClick={onToggleOrientation}
        className={`inline-flex items-center gap-1 rounded-full bg-white/90 hover:bg-[#E8EFE3] border border-[#D4DFCD] text-[#5B7350] font-semibold shadow-2xs cursor-pointer transition-colors ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        }`}
      >
        <RotateCw className="w-3 h-3" />
        <span>{isLandscape ? '竖屏' : '横屏'}</span>
      </button>
    </div>
  );

  return (
    <div
      className="h-full flex flex-col overflow-hidden bg-gradient-to-b from-[#E7EEE2] via-[#EFF3EB] to-[#E9EFE4] p-1.5 relative select-none"
      aria-label="厨房烹饪工坊"
    >
      {/* 外层柔和白边圆角工作室画框（对照两张参考图） */}
      <div className="flex-1 min-h-0 rounded-[24px] bg-gradient-to-b from-[#F4F7F0] to-[#F8F8F2] border-2 border-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_18px_rgba(66,72,63,0.06)] flex flex-col overflow-hidden relative">
        {isLandscape ? (
          /* ================= 横屏模式布局（1:1 复刻横屏参考图布局与色彩） ================= */
          <div
            data-testid="cooking-lab-landscape"
            className="flex-1 min-h-0 px-3 pt-2.5 pb-2 flex flex-col justify-between gap-1.5 overflow-hidden relative"
          >
            {/* 右上角极简浮动按钮（调料提示 + 切回竖屏） */}
            <div className="absolute top-2 right-3 z-20">{renderFloatingTopActions(true)}</div>

            {/* 上半区：左上返回箭头 + 左侧分类食材框 + 右侧双层调料架 */}
            <div className="flex-1 min-h-0 flex items-stretch gap-2.5">
              {/* 左侧胖圆返回箭头（完全对照横屏图左上角） */}
              <div className="pt-1 shrink-0">
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="返回上一页"
                  className="w-7 h-7 rounded-full bg-[#F7CF5B] hover:bg-[#f0c244] border border-[#DFAD42] text-[#7A5114] shadow-[0_2px_0_#C9962B] flex items-center justify-center cursor-pointer active:translate-y-0.5 transition-transform"
                >
                  <ChevronLeft className="w-4.5 h-4.5" strokeWidth={3} />
                </button>
              </div>

              {/* 食材选择卡片：左侧纵向分类条 + 右侧 7 列方格 */}
              <div className="flex-1 min-w-0 bg-[#FAFBF7] rounded-[16px] border border-[#E3E9DE] shadow-[0_2px_8px_rgba(66,72,63,0.04)] flex overflow-hidden min-h-0">
                {/* 纵向分类标签栏 */}
                <div className="w-[54px] shrink-0 bg-[#F4F6F0] border-r border-[#E4EAE0] flex flex-col overflow-y-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setSourceTab('selected')}
                    className={`px-1 py-1.5 text-[10px] leading-tight text-center border-b border-[#E7ECE3] cursor-pointer transition-colors ${
                      sourceTab === 'selected'
                        ? 'bg-[#FAFBF7] text-[#42483F] font-bold'
                        : 'text-[#687063] font-medium hover:bg-white/60'
                    }`}
                  >
                    我的
                    <br />
                    食材
                  </button>
                  {filterCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSourceTab(cat)}
                      className={`px-1 py-1.5 text-[10px] text-center border-b border-[#E7ECE3] last:border-b-0 cursor-pointer transition-colors ${
                        sourceTab === cat
                          ? 'bg-[#FAFBF7] text-[#42483F] font-bold'
                          : 'text-[#687063] font-medium hover:bg-white/60'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* 右侧网格食材池（仅展示已录入+已选关联食材，可拖动多个至正中厨具） */}
                <div className="flex-1 min-w-0 p-2 overflow-y-auto no-scrollbar">
                  {displayedItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-3 py-4 gap-2">
                      <p className="text-[11px] text-[#7D8777]">
                        {poolNames.length === 0
                          ? '暂无关联食材，请先在「我的食材」录入或在「食材大全」选中食材'
                          : `暂无已录入或选中的「${sourceTab}」类食材`}
                      </p>
                      <button
                        type="button"
                        onClick={
                          poolNames.length === 0 ? onBack : () => setSourceTab('selected')
                        }
                        className="px-3 py-1 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[10.5px] font-semibold cursor-pointer"
                      >
                        {poolNames.length === 0 ? '去添加或选食材' : `查看全部 (${poolNames.length})`}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 content-start">
                      {displayedItems.map((item) => {
                        const active = selectedIngredients.includes(item.name);
                        const sourceBadge =
                          item.fromBasket && item.fromPantry
                            ? '已选'
                            : item.fromBasket
                              ? '大全'
                              : '录入';
                        return (
                          <button
                            key={item.name}
                            type="button"
                            onPointerDown={(e) => handleIngredientPointerDown(e, item)}
                            onPointerMove={handleIngredientPointerMove}
                            onPointerUp={handleIngredientPointerUp}
                            onPointerCancel={handleIngredientPointerUp}
                            data-ingredient-name={item.name}
                            data-source={
                              item.fromBasket && item.fromPantry
                                ? 'both'
                                : item.fromBasket
                                  ? 'basket'
                                  : 'pantry'
                            }
                            title={`${item.name}（${
                              item.fromBasket && item.fromPantry
                                ? '已录入且已在菜篮选中'
                                : item.fromBasket
                                  ? '来自食材大全选中'
                                  : `来自我的食材录入${item.amountText ? ` · ${item.amountText}` : ''}`
                            }）`}
                            className={`relative rounded-[11px] py-1.5 px-1 bg-white flex flex-col items-center justify-center cursor-grab active:cursor-grabbing touch-none transition-all ${
                              active
                                ? 'border-2 border-[#E6BE6C] shadow-[0_2px_0_#E9D6A9]'
                                : 'border border-[#E8ECE4] shadow-[0_1.5px_0_#E6EAE0] hover:border-[#91A982]'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 left-0.5 px-1 py-[1px] rounded-full text-[7px] font-bold leading-none ${
                                item.fromBasket
                                  ? 'bg-[#FDF1DC] text-[#A46828]'
                                  : 'bg-[#E8EFE3] text-[#5B7350]'
                              }`}
                            >
                              {sourceBadge}
                            </span>
                            {active && (
                              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#89A77A] text-white flex items-center justify-center shadow-2xs">
                                <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                              </span>
                            )}
                            <span className="text-[18px] leading-none mt-1">{item.emoji}</span>
                            <span className="text-[9.5px] font-medium text-[#42483F] truncate w-full text-center mt-1">
                              {item.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* 右上区：双层立体调料架 */}
              <div className="w-[248px] shrink-0 pt-5 pr-4 flex items-center justify-center">
                {renderSeasoningRack(true)}
              </div>
            </div>

            {/* 下半区：纯净台面，左上方用餐人数 + 正中三厨具（左 / < / 中 / > / 右）+ 右下金黄开始烹饪 */}
            <div className="shrink-0 h-[142px] relative flex items-end justify-between gap-2 px-1 pb-0.5">
              {dropWarning && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#A45D41] text-white text-[10.5px] font-semibold shadow-md whitespace-nowrap z-30">
                  {dropWarning}
                </div>
              )}

              {/* 左上角：用餐人数步进器 */}
              <div className="self-start pt-1 shrink-0 flex flex-col items-start gap-1">
                <span className="text-[11px] font-bold text-[#42483F]">用餐人数</span>
                <div className="inline-flex items-center gap-0.5 tabular-nums">
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    aria-label="减少用餐人数"
                    className="w-5 h-5 rounded-[5px] bg-[#9BB689] hover:bg-[#8aa678] text-white flex items-center justify-center cursor-pointer shadow-[0_1.5px_0_#799468]"
                  >
                    <Minus className="w-3 h-3" strokeWidth={2.8} />
                  </button>
                  <span className="w-6 h-5 rounded-[5px] bg-[#F6E3B6] border border-[#E4CB90] text-[11px] font-bold text-[#42483F] flex items-center justify-center">
                    {servings}
                  </span>
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.min(8, s + 1))}
                    aria-label="增加用餐人数"
                    className="w-5 h-5 rounded-[5px] bg-[#9BB689] hover:bg-[#8aa678] text-white flex items-center justify-center cursor-pointer shadow-[0_1.5px_0_#799468]"
                  >
                    <Plus className="w-3 h-3" strokeWidth={2.8} />
                  </button>
                </div>
              </div>

              {/* 正中三厨具轮转排布：左厨具 | < | 正中主厨具 | > | 右厨具 */}
              <div className="flex-1 min-w-0 flex items-center justify-center gap-3 pb-0.5">
                {(() => {
                  const leftType = cookwareOrder[0];
                  const leftMeta = COOKWARE_LIST.find((c) => c.id === leftType)!;
                  return (
                    <div
                      ref={leftCookwareRef}
                      data-testid="left-cookware-slot"
                      onClick={rotateCookwareClockwise}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') rotateCookwareClockwise();
                      }}
                      className="hidden sm:flex flex-col items-center cursor-pointer hover:scale-[1.03] transition-transform relative"
                      title={`点击将${leftMeta.name}旋入正中`}
                    >
                      <SparkleCluster className="pointer-events-none absolute -left-2 top-5 w-3.5 h-3.5" />
                      <CookwareGraphic type={leftType} className="w-[100px] h-[88px]" />
                      <span className="text-[15px] font-extrabold text-[#42483F] mt-0.5">
                        {leftMeta.name}
                      </span>
                    </div>
                  );
                })()}

                {/* 左侧逆时针三角符号 */}
                <button
                  type="button"
                  onClick={rotateCookwareCounterClockwise}
                  aria-label="逆时针切换厨具"
                  title="点击使三个厨具逆时针转换位置"
                  className="w-8 h-8 rounded-full bg-transparent hover:bg-[#F7E9C8]/70 text-[#DF9F45] flex items-center justify-center cursor-pointer shrink-0 active:scale-90 transition-transform"
                >
                  <ChevronLeft className="w-6 h-6 drop-shadow-[0_1px_0_#B37825]" strokeWidth={3.5} />
                </button>

                {/* 正中主厨具 */}
                {renderCenterCookwareZone(true)}

                {/* 右侧顺时针三角符号 */}
                <button
                  type="button"
                  onClick={rotateCookwareClockwise}
                  aria-label="顺时针切换厨具"
                  title="点击使三个厨具顺时针转换位置"
                  className="w-8 h-8 rounded-full bg-transparent hover:bg-[#F7E9C8]/70 text-[#DF9F45] flex items-center justify-center cursor-pointer shrink-0 active:scale-90 transition-transform"
                >
                  <ChevronRight className="w-6 h-6 drop-shadow-[0_1px_0_#B37825]" strokeWidth={3.5} />
                </button>

                {(() => {
                  const rightType = cookwareOrder[2];
                  const rightMeta = COOKWARE_LIST.find((c) => c.id === rightType)!;
                  return (
                    <div
                      ref={rightCookwareRef}
                      data-testid="right-cookware-slot"
                      onClick={rotateCookwareCounterClockwise}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') rotateCookwareCounterClockwise();
                      }}
                      className="hidden sm:flex flex-col items-center cursor-pointer hover:scale-[1.03] transition-transform relative"
                      title={`点击将${rightMeta.name}旋入正中`}
                    >
                      <SparkleCluster className="pointer-events-none absolute -right-1 top-3 w-3.5 h-3.5" />
                      <CookwareGraphic type={rightType} className="w-[100px] h-[88px]" />
                      <span className="text-[15px] font-extrabold text-[#42483F] mt-0.5">
                        {rightMeta.name}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* 右下角：立体金黄“开始烹饪”按钮 */}
              <button
                type="button"
                onClick={handleStartCooking}
                disabled={isCookingAnim}
                className="shrink-0 mb-1 px-4 py-2 rounded-[11px] bg-gradient-to-b from-[#F9D566] to-[#E6B03A] hover:brightness-105 border border-[#D49D2D] shadow-[0_3px_0_#BD8822,0_4px_10px_rgba(66,72,63,0.12)] text-white text-[13.5px] font-extrabold tracking-wide cursor-pointer active:translate-y-0.5 transition-all"
                style={{ textShadow: '0 1px 1px rgba(130, 86, 15, 0.45)' }}
              >
                {isCookingAnim ? '烹制中...' : '开始烹饪'}
              </button>
            </div>
          </div>
        ) : (
          /* ================= 竖屏模式布局（1:1 复刻竖屏参考图布局与色彩，单厨具轮转） ================= */
          <div
            data-testid="cooking-lab-portrait"
            className="flex-1 min-h-0 px-3 pt-2.5 pb-2.5 flex flex-col justify-between gap-2 overflow-y-auto no-scrollbar relative"
          >
            {/* 1. 顶部：左上圆角返回箭头 + 居中双层调料架 + 右上绿色胶囊动作按钮 */}
            <div className="shrink-0 relative pt-6 pb-1 flex items-center justify-center">
              <button
                type="button"
                onClick={onBack}
                aria-label="返回上一页"
                className="absolute top-0 left-0 w-7 h-7 rounded-full bg-[#879282]/85 hover:bg-[#6E7A69] text-white shadow-2xs flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4.5 h-4.5" strokeWidth={2.8} />
              </button>

              <div className="absolute top-0 right-0 z-20">{renderFloatingTopActions(false)}</div>

              {renderSeasoningRack(false)}
            </div>

            {/* 2. 中部：顶部横向分类标签栏 + 4列可拖拽圆角白卡片食材池 */}
            <section className="flex-1 min-h-[240px] bg-[#F7F8F3] rounded-[18px] border border-[#DDE5D7] shadow-[0_2px_8px_rgba(66,72,63,0.04)] flex flex-col overflow-hidden">
              {/* 横向分类栏（对齐竖屏参考图标签排布） */}
              <div className="shrink-0 bg-[#EFF2EB] border-b border-[#E2E8DC] px-2 pt-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSourceTab('selected')}
                  className={`px-2 py-1.5 rounded-t-[10px] text-[11.5px] whitespace-nowrap cursor-pointer transition-colors ${
                    sourceTab === 'selected'
                      ? 'bg-[#F7F8F3] text-[#42483F] font-extrabold border-t border-x border-[#DDE5D7] -mb-[1px]'
                      : 'text-[#687063] font-medium hover:text-[#42483F]'
                  }`}
                >
                  我的食材
                </button>
                {filterCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSourceTab(cat)}
                    className={`px-2 py-1.5 rounded-t-[10px] text-[11.5px] whitespace-nowrap cursor-pointer transition-colors ${
                      sourceTab === cat
                        ? 'bg-[#F7F8F3] text-[#42483F] font-extrabold border-t border-x border-[#DDE5D7] -mb-[1px]'
                        : 'text-[#687063] font-medium hover:text-[#42483F]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* 4列食材方块网格（仅展示已录入+已选关联食材） */}
              <div className="flex-1 min-h-0 p-2.5 overflow-y-auto no-scrollbar">
                {displayedItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-4 py-6 gap-2.5">
                    <p className="text-[12px] text-[#7D8777] leading-relaxed">
                      {poolNames.length === 0
                        ? '暂无关联食材，请先在「我的食材」录入或在「食材大全」选中食材'
                        : `暂无已录入或选中的「${sourceTab}」类食材`}
                    </p>
                    <button
                      type="button"
                      onClick={
                        poolNames.length === 0 ? onBack : () => setSourceTab('selected')
                      }
                      className="px-3.5 py-1.5 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[11.5px] font-semibold cursor-pointer"
                    >
                      {poolNames.length === 0 ? '去添加或选食材' : `查看全部 (${poolNames.length})`}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 content-start">
                    {displayedItems.map((item) => {
                      const active = selectedIngredients.includes(item.name);
                      const sourceBadge =
                        item.fromBasket && item.fromPantry
                          ? '已选'
                          : item.fromBasket
                            ? '大全'
                            : '录入';
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onPointerDown={(e) => handleIngredientPointerDown(e, item)}
                          onPointerMove={handleIngredientPointerMove}
                          onPointerUp={handleIngredientPointerUp}
                          onPointerCancel={handleIngredientPointerUp}
                          data-ingredient-name={item.name}
                          data-source={
                            item.fromBasket && item.fromPantry
                              ? 'both'
                              : item.fromBasket
                                ? 'basket'
                                : 'pantry'
                          }
                          title={`${item.name}（${
                            item.fromBasket && item.fromPantry
                              ? '已录入且已在菜篮选中'
                              : item.fromBasket
                                ? '来自食材大全选中'
                                : `来自我的食材录入${item.amountText ? ` · ${item.amountText}` : ''}`
                          }）`}
                          className={`relative rounded-[13px] py-2 px-1 bg-white flex flex-col items-center justify-center cursor-grab active:cursor-grabbing touch-none transition-all ${
                            active
                              ? 'border-2 border-[#E6BE6C] shadow-[0_2px_0_#E9D6A9]'
                              : 'border border-[#E5EAE0] shadow-[0_1.5px_0_#E5EAE0] hover:border-[#91A982]'
                          }`}
                        >
                          <span
                            className={`absolute top-1 left-1 px-1 py-[1px] rounded-full text-[7.5px] font-bold leading-none ${
                              item.fromBasket
                                ? 'bg-[#FDF1DC] text-[#A46828]'
                                : 'bg-[#E8EFE3] text-[#5B7350]'
                            }`}
                          >
                            {sourceBadge}
                          </span>
                          {active && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#89A77A] text-white flex items-center justify-center shadow-2xs">
                              <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                            </span>
                          )}
                          <span className="text-[22px] leading-none mt-1.5">{item.emoji}</span>
                          <span className="text-[11px] font-semibold text-[#42483F] mt-1.5 truncate w-full text-center">
                            {item.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* 3. 底部烹饪台：左上方用餐人数 + 中间单锅具及左右切换三角 + 右下角开始烹饪 */}
            <section className="shrink-0 pt-1 pb-0.5 px-0.5 flex flex-col relative">
              {dropWarning && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#A45D41] text-white text-[10.5px] font-semibold shadow-md whitespace-nowrap z-30">
                  {dropWarning}
                </div>
              )}
              {/* 顶部行：左用餐人数 + 右重置调料提示 */}
              <div className="flex items-start justify-between">
                <div className="flex flex-col items-start gap-1">
                  <span className="text-[11.5px] font-bold text-[#42483F]">用餐人数</span>
                  <div className="inline-flex items-center bg-[#E4ECE0] rounded-[7px] p-0.5 border border-[#D4DFCD] tabular-nums">
                    <button
                      type="button"
                      onClick={() => setServings((s) => Math.max(1, s - 1))}
                      aria-label="减少用餐人数"
                      className="w-5 h-5 rounded-[5px] bg-[#D6E1CF] hover:bg-[#c8d6bf] text-[#566450] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" strokeWidth={2.5} />
                    </button>
                    <span className="min-w-[24px] px-1 text-center text-[12px] font-bold text-[#42483F]">
                      {servings}
                    </span>
                    <button
                      type="button"
                      onClick={() => setServings((s) => Math.min(8, s + 1))}
                      aria-label="增加用餐人数"
                      className="w-5 h-5 rounded-[5px] bg-[#A5BD96] hover:bg-[#95af85] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                {addedSeasoningsSummary.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSeasoningCounts({})}
                    className="inline-flex items-center gap-1 text-[10.5px] text-[#7D8777] hover:text-[#A45D41] cursor-pointer pt-0.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>重置调料</span>
                  </button>
                )}
              </div>

              {/* 单锅具左右三角轮转区（竖屏画面小仅显示当前正中1个厨具） */}
              <div className="flex items-center justify-center gap-5 -mt-2">
                <button
                  type="button"
                  onClick={rotateCookwareCounterClockwise}
                  aria-label="逆时针切换厨具"
                  className="w-9 h-9 rounded-full bg-transparent hover:bg-[#E8EFE3]/80 text-[#5C6358] flex items-center justify-center cursor-pointer shrink-0 active:scale-90 transition-transform"
                >
                  <ChevronLeft className="w-6 h-6" strokeWidth={3.2} />
                </button>

                {renderCenterCookwareZone(false)}

                <button
                  type="button"
                  onClick={rotateCookwareClockwise}
                  aria-label="顺时针切换厨具"
                  className="w-9 h-9 rounded-full bg-transparent hover:bg-[#E8EFE3]/80 text-[#5C6358] flex items-center justify-center cursor-pointer shrink-0 active:scale-90 transition-transform"
                >
                  <ChevronRight className="w-6 h-6" strokeWidth={3.2} />
                </button>
              </div>

              {/* 右下角立体金黄“开始烹饪”按钮 */}
              <div className="flex items-center justify-between mt-0.5">
                <span className="text-[10.5px] text-[#7F887A] tabular-nums">
                  已入锅 {selectedIngredients.length} 样 · {servings}人份
                </span>

                <button
                  type="button"
                  onClick={handleStartCooking}
                  disabled={isCookingAnim}
                  className="px-4 py-2 rounded-[11px] bg-gradient-to-b from-[#F9D566] to-[#E6B03A] hover:brightness-105 border border-[#D49D2D] shadow-[0_3px_0_#BD8822,0_4px_10px_rgba(66,72,63,0.12)] text-white text-[13.5px] font-extrabold tracking-wide cursor-pointer active:translate-y-0.5 transition-all"
                  style={{ textShadow: '0 1px 1px rgba(130, 86, 15, 0.45)' }}
                >
                  {isCookingAnim ? '烹制中...' : '开始烹饪'}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* 食材拖拽随行浮标 */}
      {dragState?.moved && (
        <div
          style={{ left: dragState.x - 22, top: dragState.y - 22 }}
          className="fixed z-50 pointer-events-none px-2.5 py-1.5 rounded-full bg-white border-2 border-[#E6BE6C] shadow-lg flex items-center gap-1 text-[13px] font-bold text-[#42483F]"
        >
          <span className="text-[18px] leading-none">{dragState.emoji}</span>
          <span>{dragState.name}</span>
        </div>
      )}

      {/* 调料提示：食谱日记本完整页面 */}
      <AnimatePresence>
        {activeDiaryOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-40 bg-[#FAF6EC] flex flex-col overflow-hidden"
            role="dialog"
            aria-label="调料用量食谱日记"
          >
            {/* 日记本装订页眉 */}
            <header className="shrink-0 px-3.5 py-2.5 bg-[#F2EBD9] border-b border-[#DFD4BC] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveDiaryOpen(false)}
                className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#42483F] flex items-center justify-center cursor-pointer"
                aria-label="返回厨房"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#A45D41]" />
                <h2 className="text-[15px] font-bold text-[#42483F]">小厨调料手账 · 用量日记</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveDiaryOpen(false)}
                className="px-2.5 py-1 rounded-full bg-[#91A982] text-white text-[11.5px] font-semibold cursor-pointer"
              >
                合上日记
              </button>
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3">
              {/* 手账书签索引 */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {SEASONING_JARS.map((jar) => {
                  const active = diaryJarId === jar.id;
                  const count = seasoningCounts[jar.id] ?? 0;
                  return (
                    <button
                      key={jar.id}
                      type="button"
                      onClick={() => setDiaryJarId(jar.id)}
                      className={`px-3 py-1.5 rounded-t-xl rounded-b-md text-[12px] font-semibold whitespace-nowrap border cursor-pointer transition-colors flex items-center gap-1 ${
                        active
                          ? 'bg-white border-[#DFD4BC] text-[#42483F] shadow-2xs'
                          : 'bg-[#F2EBD9]/70 border-transparent text-[#687063] hover:bg-white/60'
                      }`}
                    >
                      <span>{jar.emoji}</span>
                      <span>{jar.name}</span>
                      {count > 0 && (
                        <span className="text-[10px] text-[#E99A68] font-bold tabular-nums">
                          ({count}次)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* 手账内页主体（信笺线条 + 装订孔装饰） */}
              {(() => {
                const activeJar =
                  SEASONING_JARS.find((j) => j.id === diaryJarId) ?? SEASONING_JARS[0];
                const currentCount = seasoningCounts[activeJar.id] ?? 0;

                return (
                  <div className="bg-white rounded-[20px] border border-[#DFD4BC] shadow-[0_4px_16px_rgba(66,72,63,0.06)] overflow-hidden">
                    <div className="px-4 py-2 bg-[#F8F3E6] border-b border-[#EFE6D2] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {Array.from({ length: 6 }).map((_, idx) => (
                          <span
                            key={idx}
                            className="w-2.5 h-2.5 rounded-full bg-[#DFD4BC]/80 border border-[#C6BBA6]"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold text-[#A45D41]">
                        {activeJar.name}控量备忘录
                      </span>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[#E6DEC8]">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-10 h-10 rounded-2xl flex items-center justify-center text-[22px] border border-[#E8EFE3]"
                            style={{ backgroundColor: activeJar.jarColor }}
                          >
                            {activeJar.emoji}
                          </span>
                          <div>
                            <div className="text-[15.5px] font-bold text-[#42483F]">
                              {activeJar.name}用量指南
                            </div>
                            <div className="text-[11px] text-[#8A9185]">
                              每次点击右上角调料罐即加 1 次，可随时调整
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-[10.5px] text-[#8A9185]">当前锅中</div>
                          <div className="text-[12.5px] font-bold text-[#5B7350] tabular-nums">
                            {currentCount > 0
                              ? `${currentCount}次 · ${activeJar.tiers[currentCount - 1]?.level}`
                              : '暂未添加'}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {activeJar.tiers.map((tier, idx) => {
                          const tapCount = idx + 1;
                          const isCurrent = currentCount === tapCount;
                          return (
                            <div
                              key={tier.level}
                              className={`rounded-xl px-3 py-2.5 border flex items-center justify-between gap-2 transition-colors ${
                                isCurrent
                                  ? 'bg-[#E8EFE3]/75 border-[#91A982]'
                                  : 'bg-[#FAF8F2] border-[#EFE6D2]'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded-full bg-[#F2EBD9] text-[#42483F] text-[10.5px] font-bold tabular-nums">
                                    加 {tapCount} 次
                                  </span>
                                  <span className="text-[13.5px] font-bold text-[#42483F]">
                                    {tier.level}
                                  </span>
                                </div>
                                <p className="text-[11.5px] text-[#687063] mt-1">
                                  {tier.hint}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setSeasoningCounts((prev) => ({
                                    ...prev,
                                    [activeJar.id]: tapCount,
                                  }));
                                  setActiveDiaryOpen(false);
                                }}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 ${
                                  isCurrent
                                    ? 'bg-[#91A982] text-white'
                                    : 'bg-white border border-[#DFD4BC] text-[#42483F] hover:bg-[#E8EFE3]'
                                }`}
                              >
                                {isCurrent ? '已选此档' : '直接选用'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 生成食谱结果弹窗（马上学习 / 点赞 / 收藏） */}
      <AnimatePresence>
        {generatedRecipe && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-3">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGeneratedRecipe(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="relative z-10 w-full max-w-[345px] max-h-full overflow-y-auto no-scrollbar bg-[#FAFAF6] rounded-[24px] p-3.5 shadow-2xl border border-[#E8EFE3] space-y-2.5"
              role="dialog"
              aria-label="生成专属食谱"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#5B7350] bg-[#E8EFE3] px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#E99A68]" />
                  <span>专属食谱已出锅</span>
                </div>
                <button
                  type="button"
                  onClick={() => setGeneratedRecipe(null)}
                  aria-label="关闭食谱结果"
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <img
                src={generatedRecipe.image}
                alt={generatedRecipe.title}
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/10] rounded-[16px] object-cover"
              />

              <div>
                <h3 className="text-[16px] font-bold text-[#42483F]">{generatedRecipe.title}</h3>
                <p className="text-[12px] text-[#8A9185] mt-0.5">{generatedRecipe.subtitle}</p>
                <div className="flex items-center gap-2 text-[11.5px] text-[#687063] mt-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#E99A68]" />
                  <span>
                    {generatedRecipe.duration} · {generatedRecipe.difficulty}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleLikeRecipe(generatedRecipe.id)}
                  className={`px-3 py-2 rounded-full border text-[12px] inline-flex items-center gap-1 cursor-pointer ${
                    likedRecipeIds.includes(generatedRecipe.id)
                      ? 'bg-[#FDF0EA] border-[#E99A68] text-[#E99A68]'
                      : 'bg-white border-[#E8EFE3] text-[#687063]'
                  }`}
                >
                  <Heart
                    className="w-3.5 h-3.5"
                    fill={likedRecipeIds.includes(generatedRecipe.id) ? 'currentColor' : 'none'}
                  />
                  <span>点赞</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSaveRecipe(generatedRecipe.id)}
                  className={`px-3 py-2 rounded-full border text-[12px] inline-flex items-center gap-1 cursor-pointer ${
                    savedRecipeIds.includes(generatedRecipe.id)
                      ? 'bg-[#E8EFE3] border-[#91A982] text-[#5B7350]'
                      : 'bg-white border-[#E8EFE3] text-[#687063]'
                  }`}
                >
                  <Star
                    className="w-3.5 h-3.5"
                    fill={savedRecipeIds.includes(generatedRecipe.id) ? 'currentColor' : 'none'}
                  />
                  <span>收藏</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = generatedRecipe;
                    setGeneratedRecipe(null);
                    onLearnGeneratedRecipe(target);
                  }}
                  className="flex-1 py-2 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[12.5px] font-semibold cursor-pointer"
                >
                  马上学习
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
