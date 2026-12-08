import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Heart,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Star,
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
  Recipe,
} from '../../types/kitchen';
import { AiIngredientEntryPage } from './AiIngredientEntryPage';
import { IngredientRecipesPage } from './IngredientRecipesPage';

interface IngredientsHubPageProps {
  pantry: PantryIngredient[];
  allRecipes: Recipe[];
  basketNames: string[];
  basketRef: React.RefObject<HTMLButtonElement | null>;
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  onAddPantryItems: (items: PantryIngredient[]) => void;
  onUpdatePantryShelfLife: (
    id: string,
    update: { daysLeft: number; shelfLifeDays?: number; productionDate?: string }
  ) => void;
  onDeletePantryItem: (id: string) => void;
  onAddToBasket: (ingredientName: string) => void;
  onRemoveFromBasket: (ingredientName: string) => void;
  onBasketHoverChange: (hover: boolean) => void;
  onTriggerBasketBounce: () => void;
  onOpenRecipeDetail: (recipeId: string) => void;
  onToggleLikeRecipe: (id: string) => void;
  onToggleSaveRecipe: (id: string) => void;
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
  allRecipes,
  basketNames,
  basketRef,
  likedRecipeIds,
  savedRecipeIds,
  onAddPantryItems,
  onUpdatePantryShelfLife,
  onDeletePantryItem,
  onAddToBasket,
  onRemoveFromBasket,
  onBasketHoverChange,
  onTriggerBasketBounce,
  onOpenRecipeDetail,
  onToggleLikeRecipe,
  onToggleSaveRecipe,
}) => {
  const [subTab, setSubTab] = useState<'my' | 'catalog'>('my');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'全部' | IngredientCategory>('全部');
  const [onlyExpiring, setOnlyExpiring] = useState(false);

  // 2-2 食材对应食谱弹窗 & 全屏查看更多页面
  const [modalIngredient, setModalIngredient] = useState<CatalogIngredient | null>(null);
  const [isMoreRecipesOpen, setIsMoreRecipesOpen] = useState(false);

  // AI 对话式录入页面
  const [isAiEntryOpen, setIsAiEntryOpen] = useState(false);

  // 保质期编辑轻量弹窗
  const [editingShelfItem, setEditingShelfItem] = useState<PantryIngredient | null>(null);
  const [editShelfLifeDays, setEditShelfLifeDays] = useState(3);
  const [editDaysLeft, setEditDaysLeft] = useState(3);
  const [editProductionDate, setEditProductionDate] = useState('');

  // 删除食材二次确认弹窗
  const [deletingItem, setDeletingItem] = useState<PantryIngredient | null>(null);

  // 2-7 手动食材录入弹窗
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

  // 加入菜篮子统一反馈提示
  const [basketToast, setBasketToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // 拖拽加入菜篮子状态（跟随、靠近反馈、飞入动画、失败回弹）
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [isHoveringBasket, setIsHoveringBasket] = useState(false);
  const [dragGhost, setDragGhost] = useState<{
    name: string;
    emoji: string;
    x: number;
    y: number;
  } | null>(null);
  const [flyingGhost, setFlyingGhost] = useState<{
    name: string;
    emoji: string;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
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
    pointerType: string;
    startX: number;
    startY: number;
    originCenterX: number;
    originCenterY: number;
    isDragging: boolean;
    readyForDrag: boolean;
    openModalOnTap: boolean;
    holdTimer: number | null;
    dragKey: string | null;
    sourceEl: HTMLElement | null;
    item: { name: string; emoji: string; catalogItem?: CatalogIngredient } | null;
  }>({
    active: false,
    pointerId: null,
    pointerType: 'mouse',
    startX: 0,
    startY: 0,
    originCenterX: 0,
    originCenterY: 0,
    isDragging: false,
    readyForDrag: false,
    openModalOnTap: false,
    holdTimer: null,
    dragKey: null,
    sourceEl: null,
    item: null,
  });

  useEffect(() => {
    return () => {
      if (dragMetaRef.current.holdTimer) {
        window.clearTimeout(dragMetaRef.current.holdTimer);
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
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

  const showBasketToast = (msg: string) => {
    setBasketToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setBasketToast(null), 1800);
  };

  // 快捷点击与拖拽共用同一套菜篮子添加逻辑
  const addIngredientToBasket = (ingredientName: string) => {
    onAddToBasket(ingredientName);
    onTriggerBasketBounce();
    showBasketToast(`已加入菜篮子：${ingredientName}`);
  };

  const getBasketHitMetrics = (clientX: number, clientY: number) => {
    const rect = basketRef.current?.getBoundingClientRect();
    if (!rect) return { over: false, centerX: clientX, centerY: clientY };
    const pad = 24;
    const over =
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad;
    return {
      over,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
    };
  };

  const clearDragHoldTimer = () => {
    if (dragMetaRef.current.holdTimer) {
      window.clearTimeout(dragMetaRef.current.holdTimer);
      dragMetaRef.current.holdTimer = null;
    }
  };

  const handleIngredientPointerDown = (
    e: React.PointerEvent<HTMLElement>,
    payload: { name: string; emoji: string; catalogItem?: CatalogIngredient },
    options: {
      dragKey: string;
      openModalOnTap: boolean;
      requireTouchHold?: boolean;
    }
  ) => {
    const targetEl = e.target as HTMLElement;
    if (
      targetEl.closest('[data-quick-basket="true"]') ||
      targetEl.closest('[data-no-drag="true"]')
    ) {
      return;
    }

    clearDragHoldTimer();
    const rect = e.currentTarget.getBoundingClientRect();
    const isTouch = e.pointerType !== 'mouse';
    const immediateDragAllowed = !isTouch || !options.requireTouchHold;

    dragMetaRef.current = {
      active: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      originCenterX: rect.left + rect.width / 2,
      originCenterY: rect.top + rect.height / 2,
      isDragging: false,
      readyForDrag: immediateDragAllowed,
      openModalOnTap: options.openModalOnTap,
      holdTimer: null,
      dragKey: options.dragKey,
      sourceEl: e.currentTarget,
      item: payload,
    };

    if (immediateDragAllowed) {
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
    } else {
      // 触屏网格卡片：短按约 170ms 后进入拖拽，避免影响正常垂直滚动
      const capturedEl = e.currentTarget;
      const pointerId = e.pointerId;
      const cx = e.clientX;
      const cy = e.clientY;
      dragMetaRef.current.holdTimer = window.setTimeout(() => {
        const meta = dragMetaRef.current;
        if (!meta.active || meta.pointerId !== pointerId || !meta.item) return;
        meta.readyForDrag = true;
        meta.isDragging = true;
        try {
          capturedEl.setPointerCapture(pointerId);
        } catch {
          // ignore
        }
        setDraggingKey(meta.dragKey);
        setDragGhost({
          name: meta.item.name,
          emoji: meta.item.emoji,
          x: cx,
          y: cy,
        });
        const hit = getBasketHitMetrics(cx, cy);
        setIsHoveringBasket(hit.over);
        onBasketHoverChange(hit.over);
      }, 170);
    }
  };

  const handleIngredientPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const meta = dragMetaRef.current;
    if (!meta.active || meta.pointerId !== e.pointerId || !meta.item) return;
    const dist = Math.hypot(e.clientX - meta.startX, e.clientY - meta.startY);

    if (!meta.readyForDrag) {
      // 触屏在长按生效前若发生明显滑动，判定为页面正常滚动，取消本次拖拽
      if (dist > 8) {
        clearDragHoldTimer();
        meta.active = false;
      }
      return;
    }

    if (!meta.isDragging && dist > 6) {
      meta.isDragging = true;
      setDraggingKey(meta.dragKey);
    }

    if (meta.isDragging) {
      setDragGhost({
        name: meta.item.name,
        emoji: meta.item.emoji,
        x: e.clientX,
        y: e.clientY,
      });
      const hit = getBasketHitMetrics(e.clientX, e.clientY);
      setIsHoveringBasket(hit.over);
      onBasketHoverChange(hit.over);
    }
  };

  const handleIngredientPointerUp = (
    e: React.PointerEvent<HTMLElement>,
    cancelled = false
  ) => {
    clearDragHoldTimer();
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
    const originX = meta.originCenterX || meta.startX;
    const originY = meta.originCenterY || meta.startY;

    dragMetaRef.current = {
      active: false,
      pointerId: null,
      pointerType: 'mouse',
      startX: 0,
      startY: 0,
      originCenterX: 0,
      originCenterY: 0,
      isDragging: false,
      readyForDrag: false,
      openModalOnTap: false,
      holdTimer: null,
      dragKey: null,
      sourceEl: null,
      item: null,
    };

    setDraggingKey(null);
    setDragGhost(null);
    setIsHoveringBasket(false);
    onBasketHoverChange(false);

    if (cancelled) return;

    if (dragged) {
      const hit = getBasketHitMetrics(e.clientX, e.clientY);
      if (hit.over) {
        // 飞入菜篮子吸附动画 + 统一菜篮子添加逻辑
        setFlyingGhost({
          name: item.name,
          emoji: item.emoji,
          fromX: e.clientX,
          fromY: e.clientY,
          toX: hit.centerX,
          toY: hit.centerY,
        });
        window.setTimeout(() => setFlyingGhost(null), 230);
        addIngredientToBasket(item.name);
      } else {
        // 未命中有效区域：平滑回弹至原位置，不修改菜篮子与食材数据
        setReturningGhost({
          name: item.name,
          emoji: item.emoji,
          fromX: e.clientX,
          fromY: e.clientY,
          toX: originX,
          toY: originY,
        });
        window.setTimeout(() => setReturningGhost(null), 250);
      }
      return;
    }

    if (openModalOnTap && item.catalogItem) {
      setIsMoreRecipesOpen(false);
      setModalIngredient(item.catalogItem);
    }
  };

  const openShelfLifeEditor = (item: PantryIngredient) => {
    setEditingShelfItem(item);
    setEditShelfLifeDays(item.shelfLifeDays ?? item.daysLeft);
    setEditDaysLeft(item.daysLeft);
    setEditProductionDate(item.productionDate ?? '');
  };

  const handleSaveShelfLife = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShelfItem) return;
    onUpdatePantryShelfLife(editingShelfItem.id, {
      daysLeft: Math.max(0, editDaysLeft),
      shelfLifeDays: Math.max(1, editShelfLifeDays),
      productionDate: editingShelfItem.isCondiment && editProductionDate ? editProductionDate : undefined,
    });
    setEditingShelfItem(null);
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
        daysLeft: isCond ? 180 : cat.defaultDays,
        isCondiment: isCond,
        productionDate: '2026-12-01',
        shelfLifeDays: isCond ? 180 : cat.defaultDays,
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
        productionDate: '2026-12-01',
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
      shelfLifeDays: d.shelfLifeDays,
      emoji: d.emoji,
      inStock: true,
    }));

    onAddPantryItems(newItems);
    setDrafts([]);
    setIsAddOpen(false);
    setSubTab('my');
  };

  const modalRecipes = modalIngredient
    ? getRecipesForIngredient(modalIngredient.name, allRecipes)
    : [];

  return (
    <div className="px-4 pt-2 pb-28 space-y-3.5 relative min-h-full">
      {/* 顶部切换栏：我的食材 | 食材大全 + AI 录入食材入口（已移除「去烹饪工坊」） */}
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

        {subTab === 'my' && (
          <button
            type="button"
            onClick={() => setIsAiEntryOpen(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[12px] font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI 录入食材</span>
          </button>
        )}
      </div>

      {/* 搜索框 */}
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

      {/* 我的食材临期提醒横幅 */}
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

      {/* 分类标签 */}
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

      {/* 2-6 我的食材列表（已移除 + / - 数量加减控件，保留数量展示、铅笔编辑保质期与二次确认删除） */}
      {subTab === 'my' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5 text-[11.5px] text-[#8A9185]">
            <span>按住食材图标拖入悬浮菜篮子</span>
            <span className="tabular-nums">
              共 {filteredPantry.length} 样{categoryFilter === '全部' && !query && !onlyExpiring ? '' : ` / 库存 ${pantry.length} 样`}
            </span>
          </div>

          {filteredPantry.length === 0 ? (
            <div className="bg-white rounded-[18px] p-6 text-center text-[13px] text-[#8A9185] border border-[#E8EFE3]">
              没有找到匹配的冰箱食材，试试下方「AI 录入食材」或「手动录入」添加吧。
            </div>
          ) : (
            filteredPantry.map((item) => {
              const isExpiring = item.daysLeft <= 2;
              const inBasket = basketNames.includes(item.name);
              const dragId = `my-${item.id}`;
              const isBeingDragged = draggingKey === dragId;
              const shelfTotal = item.shelfLifeDays ?? item.daysLeft;

              return (
                <div
                  key={item.id}
                  onPointerDown={(e) => {
                    const targetEl = e.target as HTMLElement;
                    const fromHandle = Boolean(targetEl.closest('[data-drag-handle="true"]'));
                    if (e.pointerType !== 'mouse' && !fromHandle) return;
                    handleIngredientPointerDown(
                      e,
                      { name: item.name, emoji: item.emoji },
                      { dragKey: dragId, openModalOnTap: false, requireTouchHold: false }
                    );
                  }}
                  onPointerMove={handleIngredientPointerMove}
                  onPointerUp={(e) => handleIngredientPointerUp(e, false)}
                  onPointerCancel={(e) => handleIngredientPointerUp(e, true)}
                  className={`bg-white rounded-[18px] p-3 border border-[#E8EFE3] flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(66,72,63,0.03)] transition-all ${
                    isBeingDragged ? 'opacity-40 scale-[0.97]' : 'opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      data-drag-handle="true"
                      title="按住拖动到悬浮菜篮子"
                      className="w-10 h-10 rounded-[12px] bg-[#E8EFE3]/65 flex items-center justify-center text-[20px] shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
                    >
                      {item.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[14px] font-bold text-[#42483F] truncate">
                          {item.name}
                        </span>
                        <span className="text-[11px] font-semibold text-[#42483F] bg-[#FAFAF6] border border-[#E8EFE3] px-1.5 py-0.5 rounded-full tabular-nums">
                          {item.amount}
                          {item.unit}
                        </span>
                        <span
                          className={`text-[10.5px] px-1.5 py-0.5 rounded-full tabular-nums ${
                            isExpiring
                              ? 'bg-[#FDF0EA] text-[#C8643B] font-semibold'
                              : 'bg-[#E8EFE3] text-[#5B7350]'
                          }`}
                        >
                          {item.daysLeft === 0 ? '今日到期' : `剩 ${item.daysLeft} 天`}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#8A9185] mt-0.5 truncate tabular-nums">
                        {item.category} · 保质期 {shelfTotal} 天
                        {item.productionDate ? ` · 生产 ${item.productionDate}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" data-no-drag="true">
                    <button
                      type="button"
                      data-no-drag="true"
                      onClick={() => openShelfLifeEditor(item)}
                      aria-label={`编辑${item.name}保质期`}
                      title="编辑保质期"
                      className="w-7 h-7 rounded-full bg-[#FAFAF6] hover:bg-[#E8EFE3] text-[#5C6657] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      data-quick-basket="true"
                      data-no-drag="true"
                      onClick={() => {
                        if (inBasket) {
                          onRemoveFromBasket(item.name);
                        } else {
                          addIngredientToBasket(item.name);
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
                      data-no-drag="true"
                      onClick={() => setDeletingItem(item)}
                      className="w-7 h-7 rounded-full text-[#8A9185] hover:text-[#DF6D51] flex items-center justify-center cursor-pointer"
                      aria-label={`删除${item.name}`}
                      title="删除食材"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* 底部录入操作栏：AI 录入食材 + 手动录入食材 */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAiEntryOpen(true)}
              className="py-3 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI 录入食材</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span>手动录入</span>
            </button>
          </div>
        </div>
      )}

      {/* 2-1 食材大全网格 + 拖动到悬浮菜篮子 */}
      {subTab === 'catalog' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11.5px] text-[#8A9185]">
            <span>点击查菜谱 · 鼠标拖动或触屏长按拖入菜篮子</span>
            <span className="tabular-nums">共 {filteredCatalog.length} 种</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {filteredCatalog.map((item) => {
              const inBasket = basketNames.includes(item.name);
              const dragId = `cat-${item.id}`;
              const isBeingDragged = draggingKey === dragId;

              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onPointerDown={(e) =>
                    handleIngredientPointerDown(
                      e,
                      { name: item.name, emoji: item.emoji, catalogItem: item },
                      { dragKey: dragId, openModalOnTap: true, requireTouchHold: true }
                    )
                  }
                  onPointerMove={handleIngredientPointerMove}
                  onPointerUp={(e) => handleIngredientPointerUp(e, false)}
                  onPointerCancel={(e) => handleIngredientPointerUp(e, true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setIsMoreRecipesOpen(false);
                      setModalIngredient(item);
                    }
                  }}
                  className={`relative rounded-[16px] p-2 border flex flex-col items-center justify-center text-center touch-pan-y select-none cursor-grab active:cursor-grabbing transition-all ${
                    isBeingDragged
                      ? 'opacity-40 scale-95'
                      : inBasket
                        ? 'bg-[#E8EFE3] border-[#91A982]'
                        : 'bg-white border-[#E8EFE3] hover:border-[#91A982]/50'
                  }`}
                >
                  <button
                    type="button"
                    data-quick-basket="true"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (inBasket) {
                        onRemoveFromBasket(item.name);
                      } else {
                        addIngredientToBasket(item.name);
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

      {/* 拖拽中的跟随悬浮气泡（轻微放大与阴影，接近菜篮子时高亮反馈） */}
      {dragGhost && (
        <div
          style={{ left: dragGhost.x - 32, top: dragGhost.y - 32 }}
          className={`fixed z-50 pointer-events-none px-3.5 py-2 rounded-full border-2 shadow-[0_12px_28px_rgba(66,72,63,0.22)] flex items-center gap-1.5 text-[12.5px] font-bold text-[#42483F] transition-transform duration-100 scale-110 ${
            isHoveringBasket
              ? 'bg-[#DCE8D4] border-[#5B7350]'
              : 'bg-[#E8EFE3] border-[#91A982]'
          }`}
        >
          <span className="text-[16px] leading-none">{dragGhost.emoji}</span>
          <span>{dragGhost.name}</span>
        </div>
      )}

      {/* 拖入菜篮子成功后的飞入吸附动画 */}
      {flyingGhost && (
        <motion.div
          initial={{
            left: flyingGhost.fromX - 30,
            top: flyingGhost.fromY - 30,
            opacity: 1,
            scale: 1.08,
          }}
          animate={{
            left: flyingGhost.toX - 18,
            top: flyingGhost.toY - 18,
            opacity: 0.15,
            scale: 0.28,
          }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed z-50 pointer-events-none px-3 py-1.5 rounded-full bg-[#DCE8D4] border-2 border-[#5B7350] shadow-lg flex items-center gap-1 text-[12px] font-bold text-[#42483F]"
        >
          <span>{flyingGhost.emoji}</span>
          <span>{flyingGhost.name}</span>
        </motion.div>
      )}

      {/* 未拖到有效区域时：平滑回弹至原位置 */}
      {returningGhost && (
        <motion.div
          initial={{
            left: returningGhost.fromX - 28,
            top: returningGhost.fromY - 28,
            opacity: 0.95,
            scale: 1.04,
          }}
          animate={{
            left: returningGhost.toX - 28,
            top: returningGhost.toY - 28,
            opacity: 0.15,
            scale: 0.78,
          }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="fixed z-50 pointer-events-none px-3 py-2 rounded-full bg-white border border-[#E8EFE3] shadow-md flex items-center gap-1.5 text-[12px] font-bold text-[#42483F]"
        >
          <span>{returningGhost.emoji}</span>
          <span>{returningGhost.name}</span>
        </motion.div>
      )}

      {/* 菜篮子加入成功轻提示 */}
      <AnimatePresence>
        {basketToast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-[94px] left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-[#42483F]/90 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-lg pointer-events-none whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#91A982]" />
            <span>{basketToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 保质期简洁编辑小窗（非半悬浮大面板） */}
      <AnimatePresence>
        {editingShelfItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingShelfItem(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleSaveShelfLife}
              role="dialog"
              aria-label={`编辑${editingShelfItem.name}保质期`}
              className="relative z-10 w-full max-w-[320px] bg-[#FAFAF6] rounded-[22px] p-4 border border-[#E8EFE3] shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[22px]">{editingShelfItem.emoji}</span>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold text-[#42483F] truncate">
                      {editingShelfItem.name}
                    </h3>
                    <p className="text-[11px] text-[#8A9185] tabular-nums">
                      当前保质期 {editingShelfItem.shelfLifeDays ?? editingShelfItem.daysLeft} 天 · 剩余 {editingShelfItem.daysLeft} 天
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingShelfItem(null)}
                  aria-label="关闭保质期编辑"
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-[12px]">
                <label className="block space-y-1">
                  <span className="text-[#687063] font-medium block">保质期（天）</span>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={editShelfLifeDays}
                    onChange={(e) => {
                      const nextShelf = Math.max(1, Number(e.target.value) || 1);
                      const delta = nextShelf - editShelfLifeDays;
                      setEditShelfLifeDays(nextShelf);
                      setEditDaysLeft((prev) => Math.max(0, Math.min(nextShelf, prev + delta)));
                    }}
                    className="w-full bg-white border border-[#E8EFE3] rounded-xl px-2.5 py-1.5 text-[#42483F] font-semibold tabular-nums focus:outline-none focus:border-[#91A982]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[#687063] font-medium block">剩余保存天数</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={editDaysLeft}
                    onChange={(e) => setEditDaysLeft(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full bg-white border border-[#E8EFE3] rounded-xl px-2.5 py-1.5 text-[#42483F] font-semibold tabular-nums focus:outline-none focus:border-[#91A982]"
                  />
                </label>
              </div>

              {editingShelfItem.isCondiment && (
                <label className="block space-y-1 text-[12px]">
                  <span className="text-[#687063] font-medium block">生产日期</span>
                  <input
                    type="date"
                    value={editProductionDate}
                    onChange={(e) => setEditProductionDate(e.target.value)}
                    className="w-full bg-white border border-[#E8EFE3] rounded-xl px-2.5 py-1.5 text-[#42483F] focus:outline-none focus:border-[#91A982]"
                  />
                </label>
              )}

              <div className="flex items-center gap-1.5 flex-wrap">
                {[2, 3, 7, 15, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setEditDaysLeft(d);
                      if (editShelfLifeDays < d) setEditShelfLifeDays(d);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer transition-colors ${
                      editDaysLeft === d
                        ? 'bg-[#91A982] text-white font-semibold'
                        : 'bg-white border border-[#E8EFE3] text-[#5C6657]'
                    }`}
                  >
                    剩 {d} 天
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingShelfItem(null)}
                  className="flex-1 py-2 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12.5px] font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[12.5px] font-bold cursor-pointer"
                >
                  保存
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* 删除食材二次确认弹窗 */}
      <AnimatePresence>
        {deletingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeletingItem(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              role="alertdialog"
              aria-label="确认删除食材"
              className="relative z-10 w-full max-w-[300px] bg-[#FAFAF6] rounded-[22px] p-4 border border-[#E8EFE3] shadow-2xl space-y-3 text-center"
            >
              <h3 className="text-[15px] font-bold text-[#42483F]">
                确定移除「{deletingItem.name}」吗？
              </h3>
              <p className="text-[12px] text-[#687063] leading-relaxed">
                移除后该食材将从「我的食材」库存列表和临期统计中同步删除。
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
                  className="flex-1 py-2 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12.5px] font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeletePantryItem(deletingItem.id);
                    setDeletingItem(null);
                  }}
                  className="flex-1 py-2 rounded-full bg-[#C8643B] text-white text-[12.5px] font-bold cursor-pointer"
                >
                  确认删除
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2-2 食材详情弹窗（最多展示 3 道相关菜谱，已移除底部加入菜篮子按钮，保留「查看更多」全屏入口） */}
      <AnimatePresence>
        {modalIngredient && !isMoreRecipesOpen && (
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
                      可以用 {modalIngredient.name} 做的推荐菜谱（最多展示 3 道）
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalIngredient(null)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                  aria-label="关闭食材详情"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 max-h-[260px] overflow-y-auto no-scrollbar">
                {modalRecipes.slice(0, 3).map((r) => {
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
                            {r.duration} · {r.difficulty} · {r.calories}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleLikeRecipe(r.id)}
                          aria-label={isLiked ? `取消点赞${r.title}` : `点赞${r.title}`}
                          className={`p-1.5 rounded-full cursor-pointer ${
                            isLiked ? 'text-[#E99A68]' : 'text-[#8A9185]'
                          }`}
                        >
                          <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSaveRecipe(r.id)}
                          aria-label={isSaved ? `取消收藏${r.title}` : `收藏${r.title}`}
                          className={`p-1.5 rounded-full cursor-pointer ${
                            isSaved ? 'text-[#5B7350]' : 'text-[#8A9185]'
                          }`}
                        >
                          <Star className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsMoreRecipesOpen(true)}
                className="w-full py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>查看更多菜谱（共 {modalRecipes.length} 道）</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 独立全屏：该食材全部相关菜谱页（返回时恢复之前的食材详情弹窗） */}
      <AnimatePresence>
        {modalIngredient && isMoreRecipesOpen && (
          <IngredientRecipesPage
            ingredient={modalIngredient}
            recipes={modalRecipes}
            likedRecipeIds={likedRecipeIds}
            savedRecipeIds={savedRecipeIds}
            onBack={() => setIsMoreRecipesOpen(false)}
            onOpenRecipeDetail={(recipeId) => onOpenRecipeDetail(recipeId)}
            onToggleLikeRecipe={onToggleLikeRecipe}
            onToggleSaveRecipe={onToggleSaveRecipe}
          />
        )}
      </AnimatePresence>

      {/* 独立全屏：AI 对话式食材录入界面 */}
      <AnimatePresence>
        {isAiEntryOpen && (
          <AiIngredientEntryPage
            onClose={() => setIsAiEntryOpen(false)}
            onConfirmAddItems={(items) => {
              onAddPantryItems(items);
              setSubTab('my');
            }}
          />
        )}
      </AnimatePresence>

      {/* 2-7 手动食材录入 Modal */}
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
                <h3 className="text-[16px] font-bold text-[#42483F]">手动食材录入</h3>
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

                <div className="space-y-2">
                  <input
                    type="text"
                    value={addSearch}
                    onChange={(e) => setAddSearch(e.target.value)}
                    placeholder="搜索常见食材... 点击下方快捷添加"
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
