import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  Heart,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CATALOG_INGREDIENTS,
  INGREDIENT_CATEGORIES,
  getRecipesForIngredient,
} from '../../data/scene2Data';
import type {
  CatalogIngredient,
  IngredientCategory,
  PantryIngredient,
} from '../../types/kitchen';

interface IngredientsHubPageProps {
  pantry: PantryIngredient[];
  basketNames: string[];
  basketRef: React.RefObject<HTMLButtonElement | null>;
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  onAddPantryItems: (items: PantryIngredient[]) => void;
  onUpdatePantryAmount: (id: string, delta: number) => void;
  onDeletePantryItem: (id: string) => void;
  onAddToBasket: (ingredientName: string) => void;
  onRemoveFromBasket: (ingredientName: string) => void;
  onBasketHoverChange: (hover: boolean) => void;
  onTriggerBasketBounce: () => void;
  onOpenCookingLab: () => void;
  onOpenRecipeDetail: (recipeId: string) => void;
  onToggleLikeRecipe: (id: string) => void;
  onToggleSaveRecipe: (id: string) => void;
  onViewMoreRecipesForIngredient: (ingredientName: string) => void;
}

interface DraftEntry {
  tempId: string;
  name: string;
  category: IngredientCategory;
  emoji: string;
  amount: number;
  unit: string;
  daysLeft: number;
  isCondiment: boolean;
  productionDate: string;
  shelfLifeDays: number;
}

function calcDaysLeftFromDate(prodDate: string, shelfLifeDays: number): number {
  const start = new Date(prodDate);
  if (Number.isNaN(start.getTime())) return shelfLifeDays;
  const end = start.getTime() + shelfLifeDays * 24 * 60 * 60 * 1000;
  const diff = Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000));
  return Math.max(1, diff);
}

export const IngredientsHubPage: React.FC<IngredientsHubPageProps> = ({
  pantry,
  basketNames,
  basketRef,
  likedRecipeIds,
  savedRecipeIds,
  onAddPantryItems,
  onUpdatePantryAmount,
  onDeletePantryItem,
  onAddToBasket,
  onRemoveFromBasket,
  onBasketHoverChange,
  onTriggerBasketBounce,
  onOpenCookingLab,
  onOpenRecipeDetail,
  onToggleLikeRecipe,
  onToggleSaveRecipe,
  onViewMoreRecipesForIngredient,
}) => {
  const [subTab, setSubTab] = useState<'my' | 'catalog'>('my');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'全部' | IngredientCategory>('全部');
  const [onlyExpiring, setOnlyExpiring] = useState(false);

  // 2-2 食材对应食谱弹窗
  const [modalIngredient, setModalIngredient] = useState<CatalogIngredient | null>(null);

  // 2-7 食材录入弹窗
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addSearch, setAddSearch] = useState('');
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState<IngredientCategory>('鲜蔬');
  const [drafts, setDrafts] = useState<DraftEntry[]>([
    {
      tempId: 'd-init-1',
      name: '西红柿',
      category: '鲜蔬',
      emoji: '🍅',
      amount: 2,
      unit: '个',
      daysLeft: 3,
      isCondiment: false,
      productionDate: '2026-12-01',
      shelfLifeDays: 3,
    },
  ]);

  // Drag-to-basket state (tracks dynamic basket position via shared basketRef)
  const [dragGhost, setDragGhost] = useState<{
    name: string;
    emoji: string;
    x: number;
    y: number;
  } | null>(null);
  const [returningGhost, setReturningGhost] = useState<{
    name: string;
    emoji: string;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
  } | null>(null);

  const dragMetaRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    isDragging: boolean;
    openModalOnTap: boolean;
    item: { name: string; emoji: string; catalogItem?: CatalogIngredient } | null;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    isDragging: false,
    openModalOnTap: false,
    item: null,
  });

  useEffect(() => {
    return () => {
      onBasketHoverChange(false);
    };
  }, [onBasketHoverChange]);

  const expiringItems = pantry.filter((p) => p.daysLeft <= 2);

  const filteredPantry = pantry.filter((item) => {
    const matchCat = categoryFilter === '全部' || item.category === categoryFilter;
    const matchQuery = !query.trim() || item.name.includes(query.trim());
    const matchExp = !onlyExpiring || item.daysLeft <= 2;
    return matchCat && matchQuery && matchExp;
  });

  const filteredCatalog = CATALOG_INGREDIENTS.filter((item) => {
    const matchCat = categoryFilter === '全部' || item.category === categoryFilter;
    const matchQuery = !query.trim() || item.name.includes(query.trim());
    return matchCat && matchQuery;
  });

  const triggerBasketBounce = () => {
    onTriggerBasketBounce();
  };

  const isOverBasket = (clientX: number, clientY: number): boolean => {
    const rect = basketRef.current?.getBoundingClientRect();
    if (!rect) return false;
    const pad = 18;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  };

  const handleIngredientPointerDown = (
    e: React.PointerEvent<HTMLElement>,
    payload: { name: string; emoji: string; catalogItem?: CatalogIngredient },
    openModalOnTap: boolean
  ) => {
    if ((e.target as HTMLElement).closest('[data-quick-basket="true"]')) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragMetaRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      isDragging: false,
      openModalOnTap,
      item: payload,
    };
  };

  const handleIngredientPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const meta = dragMetaRef.current;
    if (!meta.active || meta.pointerId !== e.pointerId || !meta.item) return;
    const dist = Math.hypot(e.clientX - meta.startX, e.clientY - meta.startY);
    if (!meta.isDragging && dist > 8) {
      meta.isDragging = true;
    }
    if (meta.isDragging) {
      setDragGhost({
        name: meta.item.name,
        emoji: meta.item.emoji,
        x: e.clientX,
        y: e.clientY,
      });
      onBasketHoverChange(isOverBasket(e.clientX, e.clientY));
    }
  };

  const handleIngredientPointerUp = (
    e: React.PointerEvent<HTMLElement>,
    cancelled = false
  ) => {
    const meta = dragMetaRef.current;
    if (!meta.active || meta.pointerId !== e.pointerId || !meta.item) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    const dragged = meta.isDragging;
    const item = meta.item;
    const openModalOnTap = meta.openModalOnTap;
    const originX = meta.startX;
    const originY = meta.startY;
    dragMetaRef.current = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      isDragging: false,
      openModalOnTap: false,
      item: null,
    };
    setDragGhost(null);
    onBasketHoverChange(false);

    if (cancelled) return;

    if (dragged) {
      if (isOverBasket(e.clientX, e.clientY)) {
        onAddToBasket(item.name);
        triggerBasketBounce();
      } else {
        // 拖放未命中菜篮子：平滑返回原位置
        setReturningGhost({
          name: item.name,
          emoji: item.emoji,
          fromX: e.clientX,
          fromY: e.clientY,
          toX: originX,
          toY: originY,
        });
        window.setTimeout(() => setReturningGhost(null), 240);
      }
      return;
    }

    if (openModalOnTap && item.catalogItem) {
      // Clean single click -> open 2-2 食材对应食谱弹窗
      setModalIngredient(item.catalogItem);
    }
  };

  const handleAddDraftFromCatalog = (cat: CatalogIngredient) => {
    if (drafts.some((d) => d.name === cat.name)) return;
    const isCond = Boolean(cat.isCondiment || cat.category === '调料');
    setDrafts((prev) => [
      ...prev,
      {
        tempId: `d-${Date.now()}-${cat.id}`,
        name: cat.name,
        category: cat.category,
        emoji: cat.emoji,
        amount: 1,
        unit: isCond ? '瓶' : '份',
        daysLeft: isCond ? 180 : 3, // PDF p.4: 蔬菜默认放三天，调料按保质期
        isCondiment: isCond,
        productionDate: '2026-11-01',
        shelfLifeDays: isCond ? 180 : 3,
      },
    ]);
  };

  const handleAddCustomDraft = () => {
    if (!customName.trim()) return;
    const isCond = customCategory === '调料';
    setDrafts((prev) => [
      ...prev,
      {
        tempId: `d-custom-${Date.now()}`,
        name: customName.trim(),
        category: customCategory,
        emoji: isCond ? '🫙' : customCategory === '肉蛋' ? '🥩' : '🥬',
        amount: 1,
        unit: isCond ? '瓶' : '份',
        daysLeft: isCond ? 180 : 3,
        isCondiment: isCond,
        productionDate: '2026-11-01',
        shelfLifeDays: isCond ? 180 : 3,
      },
    ]);
    setCustomName('');
  };

  const handleConfirmAddPantry = (e: React.FormEvent) => {
    e.preventDefault();
    if (drafts.length === 0) return;

    const newItems: PantryIngredient[] = drafts.map((d) => ({
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: d.name,
      amount: d.amount,
      unit: d.unit,
      category: d.category,
      daysLeft: d.isCondiment
        ? calcDaysLeftFromDate(d.productionDate, d.shelfLifeDays)
        : d.daysLeft,
      isCondiment: d.isCondiment,
      productionDate: d.isCondiment ? d.productionDate : undefined,
      shelfLifeDays: d.isCondiment ? d.shelfLifeDays : undefined,
      emoji: d.emoji,
      inStock: true,
    }));

    onAddPantryItems(newItems);
    setDrafts([]);
    setIsAddOpen(false);
    setSubTab('my');
  };

  const modalRecipes = modalIngredient
    ? getRecipesForIngredient(modalIngredient.name)
    : [];

  return (
    <div className="px-4 pt-2 pb-28 space-y-3.5 relative min-h-full">
      {/* Top 2-6 / 2-1 Switcher matching PDF p.3 & p.4 */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="inline-flex bg-[#E8EFE3] p-1 rounded-full">
          <button
            type="button"
            onClick={() => setSubTab('my')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
              subTab === 'my'
                ? 'bg-white text-[#42483F] shadow-xs'
                : 'text-[#687063] hover:text-[#42483F]'
            }`}
          >
            我的食材
          </button>
          <button
            type="button"
            onClick={() => setSubTab('catalog')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
              subTab === 'catalog'
                ? 'bg-white text-[#42483F] shadow-xs'
                : 'text-[#687063] hover:text-[#42483F]'
            }`}
          >
            食材大全
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenCookingLab}
          className="px-3 py-1.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[12px] font-semibold cursor-pointer transition-colors"
        >
          去烹饪工坊
        </button>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={subTab === 'my' ? '搜索我的冰箱食材...' : '搜索食材大全...'}
          className="w-full bg-white border border-[#E8EFE3] rounded-full pl-9 pr-4 py-2 text-[13px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982]"
        />
      </div>

      {/* Expiring Reminder Banner on 2-6 我的食材 */}
      {subTab === 'my' && expiringItems.length > 0 && (
        <button
          type="button"
          onClick={() => setOnlyExpiring((v) => !v)}
          className={`w-full text-left rounded-[14px] px-3.5 py-2.5 border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
            onlyExpiring
              ? 'bg-[#FDF0EA] border-[#E99A68]'
              : 'bg-[#F7EFE8] border-[#E99A68]/35'
          }`}
        >
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#A45D41]">
            <AlertTriangle className="w-4 h-4 text-[#E99A68] shrink-0" />
            <span>注意：{expiringItems.length} 样食材快过期了</span>
          </div>
          <span className="text-[11px] text-[#8A9185]">
            {onlyExpiring ? '显示全部' : '点击筛选'}
          </span>
        </button>
      )}

      {/* Category tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {INGREDIENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1 rounded-full text-[12px] whitespace-nowrap cursor-pointer transition-colors ${
              categoryFilter === cat
                ? 'bg-[#42483F] text-white font-medium'
                : 'bg-[#E8EFE3]/80 text-[#5C6657] hover:bg-[#dce7d5]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 2-6 我的食材列表 */}
      {subTab === 'my' && (
        <div className="space-y-2.5">
          {filteredPantry.length === 0 ? (
            <div className="bg-white rounded-[18px] p-6 text-center text-[13px] text-[#8A9185] border border-[#E8EFE3]">
              没有找到匹配的冰箱食材，点击下方「录入食材」添加吧。
            </div>
          ) : (
            filteredPantry.map((item) => {
              const isExpiring = item.daysLeft <= 2;
              const inBasket = basketNames.includes(item.name);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] flex items-center justify-between gap-2.5 shadow-[0_2px_8px_rgba(66,72,63,0.03)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      onPointerDown={(e) =>
                        handleIngredientPointerDown(
                          e,
                          { name: item.name, emoji: item.emoji },
                          false
                        )
                      }
                      onPointerMove={handleIngredientPointerMove}
                      onPointerUp={(e) => handleIngredientPointerUp(e, false)}
                      onPointerCancel={(e) => handleIngredientPointerUp(e, true)}
                      title="按住拖动到悬浮菜篮子"
                      className="w-10 h-10 rounded-[12px] bg-[#E8EFE3]/65 flex items-center justify-center text-[20px] shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
                    >
                      {item.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14.5px] font-bold text-[#42483F] truncate">
                          {item.name}
                        </span>
                        <span
                          className={`text-[10.5px] px-1.5 py-0.5 rounded-full tabular-nums ${
                            isExpiring
                              ? 'bg-[#FDF0EA] text-[#C8643B] font-semibold'
                              : 'bg-[#E8EFE3] text-[#5B7350]'
                          }`}
                        >
                          保质期剩 {item.daysLeft} 天
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#8A9185] mt-0.5">
                        {item.category}
                        {item.productionDate ? ` · 生产日期 ${item.productionDate}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center bg-[#FAFAF6] border border-[#E8EFE3] rounded-full px-1.5 py-0.5 text-[12px] tabular-nums">
                      <button
                        type="button"
                        onClick={() => onUpdatePantryAmount(item.id, -1)}
                        className="w-5 h-5 flex items-center justify-center text-[#687063] cursor-pointer"
                        aria-label="减少数量"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-1.5 font-semibold text-[#42483F]">
                        {item.amount}
                        {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdatePantryAmount(item.id, 1)}
                        className="w-5 h-5 flex items-center justify-center text-[#687063] cursor-pointer"
                        aria-label="增加数量"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (inBasket) {
                          onRemoveFromBasket(item.name);
                        } else {
                          onAddToBasket(item.name);
                          triggerBasketBounce();
                        }
                      }}
                      className={`px-2 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                        inBasket
                          ? 'bg-[#91A982] text-white'
                          : 'bg-[#E8EFE3] text-[#5B7350] hover:bg-[#dce7d5]'
                      }`}
                    >
                      {inBasket ? '已在篮' : '+菜篮'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeletePantryItem(item.id)}
                      className="w-7 h-7 rounded-full text-[#8A9185] hover:text-[#DF6D51] flex items-center justify-center cursor-pointer"
                      aria-label={`删除${item.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* Bottom 录入食材 button matching PDF 2-6 */}
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="w-full py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors mt-2"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>录入食材</span>
          </button>
        </div>
      )}

      {/* 2-1 食材大全网格 + 拖动到悬浮菜篮子 */}
      {subTab === 'catalog' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11.5px] text-[#8A9185]">
            <span>单击食材查可做菜谱 · 拖动食材到悬浮菜篮子</span>
            <span className="tabular-nums">共 {filteredCatalog.length} 种</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {filteredCatalog.map((item) => {
              const inBasket = basketNames.includes(item.name);
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onPointerDown={(e) =>
                    handleIngredientPointerDown(
                      e,
                      { name: item.name, emoji: item.emoji, catalogItem: item },
                      true
                    )
                  }
                  onPointerMove={handleIngredientPointerMove}
                  onPointerUp={(e) => handleIngredientPointerUp(e, false)}
                  onPointerCancel={(e) => handleIngredientPointerUp(e, true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setModalIngredient(item);
                    }
                  }}
                  className={`relative rounded-[16px] p-2 border flex flex-col items-center justify-center text-center touch-none select-none cursor-grab active:cursor-grabbing transition-all ${
                    inBasket
                      ? 'bg-[#E8EFE3] border-[#91A982]'
                      : 'bg-white border-[#E8EFE3] hover:border-[#91A982]/50'
                  }`}
                >
                  <button
                    type="button"
                    data-quick-basket="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (inBasket) {
                        onRemoveFromBasket(item.name);
                      } else {
                        onAddToBasket(item.name);
                        triggerBasketBounce();
                      }
                    }}
                    className={`absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] cursor-pointer transition-colors ${
                      inBasket
                        ? 'bg-[#91A982] text-white'
                        : 'bg-[#FAFAF6] text-[#8A9185] hover:bg-[#E8EFE3]'
                    }`}
                    aria-label={inBasket ? `从菜篮移除${item.name}` : `将${item.name}加入菜篮`}
                  >
                    {inBasket ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  </button>

                  <span className="text-[24px] leading-none mt-1">{item.emoji}</span>
                  <span className="text-[11.5px] font-medium text-[#42483F] mt-1.5 truncate w-full">
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dragging ghost pill following pointer */}
      {dragGhost && (
        <div
          style={{ left: dragGhost.x - 28, top: dragGhost.y - 28 }}
          className="fixed z-50 pointer-events-none px-3 py-2 rounded-full bg-[#E8EFE3] border-2 border-[#91A982] shadow-lg flex items-center gap-1.5 text-[12px] font-bold text-[#42483F]"
        >
          <span>{dragGhost.emoji}</span>
          <span>{dragGhost.name}</span>
        </div>
      )}

      {/* Returning ghost snap-back animation when dropped outside basket */}
      {returningGhost && (
        <motion.div
          initial={{
            left: returningGhost.fromX - 28,
            top: returningGhost.fromY - 28,
            opacity: 0.95,
            scale: 1,
          }}
          animate={{
            left: returningGhost.toX - 28,
            top: returningGhost.toY - 28,
            opacity: 0.25,
            scale: 0.82,
          }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="fixed z-50 pointer-events-none px-3 py-2 rounded-full bg-white border border-[#E8EFE3] shadow-md flex items-center gap-1.5 text-[12px] font-bold text-[#42483F]"
        >
          <span>{returningGhost.emoji}</span>
          <span>{returningGhost.name}</span>
        </motion.div>
      )}

      {/* 2-2 食材对应食谱弹窗 */}
      <AnimatePresence>
        {modalIngredient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalIngredient(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[350px] bg-[#FAFAF6] rounded-[24px] p-4 shadow-2xl border border-[#E8EFE3] space-y-3"
              role="dialog"
              aria-label="食材对应食谱"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[26px]">{modalIngredient.emoji}</span>
                  <div>
                    <h3 className="text-[16px] font-bold text-[#42483F]">
                      {modalIngredient.name}
                    </h3>
                    <p className="text-[11.5px] text-[#8A9185]">
                      可以用 {modalIngredient.name} 做的菜有：
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalIngredient(null)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 max-h-[260px] overflow-y-auto no-scrollbar">
                {modalRecipes.map((r) => {
                  const isLiked = likedRecipeIds.includes(r.id);
                  const isSaved = savedRecipeIds.includes(r.id);
                  return (
                    <div
                      key={r.id}
                      className="bg-white rounded-[14px] p-2 border border-[#E8EFE3] flex items-center gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setModalIngredient(null);
                          onOpenRecipeDetail(r.id);
                        }}
                        className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <img
                          src={r.image}
                          alt={r.title}
                          referrerPolicy="no-referrer"
                          className="w-14 h-12 rounded-[10px] object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                            {r.title}
                          </div>
                          <div className="text-[11px] text-[#8A9185] truncate">
                            {r.duration} · {r.difficulty}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleLikeRecipe(r.id)}
                          className={`p-1.5 rounded-full cursor-pointer ${
                            isLiked ? 'text-[#E99A68]' : 'text-[#8A9185]'
                          }`}
                        >
                          <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSaveRecipe(r.id)}
                          className={`p-1.5 rounded-full cursor-pointer ${
                            isSaved ? 'text-[#5B7350]' : 'text-[#8A9185]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onAddToBasket(modalIngredient.name);
                    triggerBasketBounce();
                    setModalIngredient(null);
                  }}
                  className="flex-1 py-2 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12.5px] font-semibold cursor-pointer"
                >
                  + 加入菜篮子
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const name = modalIngredient.name;
                    setModalIngredient(null);
                    onViewMoreRecipesForIngredient(name);
                  }}
                  className="flex-1 py-2 rounded-full bg-[#91A982] text-white text-[12.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>查看更多</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2-7 食材录入 Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              onSubmit={handleConfirmAddPantry}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] max-h-[88%] flex flex-col overflow-hidden border-t border-[#E8EFE3]"
            >
              <div className="px-4 py-3.5 border-b border-[#E8EFE3] flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F]">食材录入</h3>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5 no-scrollbar">
                <p className="text-[11.5px] text-[#8A9185] bg-[#E8EFE3]/60 rounded-xl px-3 py-2">
                  提示：蔬菜等生鲜默认保质期 3 天（可自由修改）；调味料需填写生产日期与保质期。
                </p>

                {/* Quick search & pick from catalog */}
                <div className="space-y-2">
                  <input
                    type="text"
                    value={addSearch}
                    onChange={(e) => setAddSearch(e.target.value)}
                    placeholder="录入冰箱食材... 点击下方快捷添加"
                    className="w-full bg-white border border-[#E8EFE3] rounded-full px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {CATALOG_INGREDIENTS.filter(
                      (c) => !addSearch.trim() || c.name.includes(addSearch.trim())
                    )
                      .slice(0, 10)
                      .map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleAddDraftFromCatalog(c)}
                          className="px-2.5 py-1 rounded-full bg-white border border-[#E8EFE3] hover:border-[#91A982] text-[12px] text-[#42483F] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{c.emoji}</span>
                          <span>{c.name}</span>
                        </button>
                      ))}
                  </div>
                </div>

                {/* Custom manual entry */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="或输入自定义食材名"
                    className="flex-1 bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#91A982]"
                  />
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as IngredientCategory)}
                    className="bg-white border border-[#E8EFE3] rounded-xl px-2 py-2 text-[12.5px] text-[#42483F]"
                  >
                    {INGREDIENT_CATEGORIES.slice(1).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddCustomDraft}
                    className="px-3 py-2 rounded-xl bg-[#91A982] text-white text-[12px] font-medium cursor-pointer shrink-0"
                  >
                    添加
                  </button>
                </div>

                {/* Draft rows */}
                <div className="space-y-2.5">
                  {drafts.map((d) => (
                    <div
                      key={d.tempId}
                      className="bg-white rounded-[16px] p-3 border border-[#E8EFE3] space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[20px]">{d.emoji}</span>
                          <span className="text-[14px] font-bold text-[#42483F]">{d.name}</span>
                          <span className="text-[11px] bg-[#E8EFE3] text-[#5B7350] px-2 py-0.5 rounded-full">
                            {d.category}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDrafts((prev) => prev.filter((item) => item.tempId !== d.tempId))
                          }
                          className="text-[#8A9185] hover:text-[#DF6D51] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#8A9185]">数量:</span>
                          <button
                            type="button"
                            onClick={() =>
                              setDrafts((prev) =>
                                prev.map((it) =>
                                  it.tempId === d.tempId
                                    ? { ...it, amount: Math.max(1, it.amount - 1) }
                                    : it
                                )
                              )
                            }
                            className="w-6 h-6 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-semibold tabular-nums">
                            {d.amount} {d.unit}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setDrafts((prev) =>
                                prev.map((it) =>
                                  it.tempId === d.tempId
                                    ? { ...it, amount: it.amount + 1 }
                                    : it
                                )
                              )
                            }
                            className="w-6 h-6 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        {!d.isCondiment && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#8A9185]">存放天数:</span>
                            <input
                              type="number"
                              min={1}
                              max={90}
                              value={d.daysLeft}
                              onChange={(e) =>
                                setDrafts((prev) =>
                                  prev.map((it) =>
                                    it.tempId === d.tempId
                                      ? { ...it, daysLeft: Math.max(1, Number(e.target.value) || 3) }
                                      : it
                                  )
                                )
                              }
                              className="w-14 bg-[#FAFAF6] border border-[#E8EFE3] rounded-lg px-2 py-1 text-center tabular-nums"
                            />
                            <span>天</span>
                          </div>
                        )}
                      </div>

                      {d.isCondiment && (
                        <div className="grid grid-cols-2 gap-2 pt-1 text-[12px]">
                          <label className="block">
                            <span className="text-[#8A9185] block mb-0.5">生产日期</span>
                            <input
                              type="date"
                              value={d.productionDate}
                              onChange={(e) =>
                                setDrafts((prev) =>
                                  prev.map((it) =>
                                    it.tempId === d.tempId
                                      ? { ...it, productionDate: e.target.value }
                                      : it
                                  )
                                )
                              }
                              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-lg px-2 py-1"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[#8A9185] block mb-0.5">保质期</span>
                            <select
                              value={d.shelfLifeDays}
                              onChange={(e) =>
                                setDrafts((prev) =>
                                  prev.map((it) =>
                                    it.tempId === d.tempId
                                      ? { ...it, shelfLifeDays: Number(e.target.value) }
                                      : it
                                  )
                                )
                              }
                              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-lg px-2 py-1"
                            >
                              <option value={180}>6 个月（180天）</option>
                              <option value={365}>12 个月（365天）</option>
                              <option value={540}>18 个月（540天）</option>
                            </select>
                          </label>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-white border-t border-[#E8EFE3]">
                <button
                  type="submit"
                  disabled={drafts.length === 0}
                  className="w-full py-2.5 rounded-full bg-[#91A982] disabled:opacity-45 text-white text-[14px] font-semibold cursor-pointer"
                >
                  确认录入（{drafts.length} 项）
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
