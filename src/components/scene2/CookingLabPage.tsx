import React, { useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Minus,
  Plus,
  RotateCw,
  Sparkles,
  Utensils,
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
  SeasoningItem,
} from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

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

const CookwareGraphic: React.FC<{ type: CookwareType; className?: string }> = ({
  type,
  className = 'w-14 h-14',
}) => {
  if (type === 'oven') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <rect x="8" y="14" width="48" height="38" rx="8" fill="#E8EFE3" stroke="#42483F" strokeWidth="2.4" />
        <rect x="14" y="25" width="36" height="20" rx="4" fill="#F6E3BA" stroke="#42483F" strokeWidth="2" />
        <circle cx="18" cy="19.5" r="2" fill="#E99A68" />
        <circle cx="25" cy="19.5" r="2" fill="#91A982" />
        <path d="M22 35H42" stroke="#42483F" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'wok') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 28C12 40 20 48 32 48C44 48 52 40 52 28H12Z"
          fill="#DCE6EE"
          stroke="#42483F"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M51 28L60 22" stroke="#42483F" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M24 20C24 17 26 15 26 12" stroke="#E99A68" strokeWidth="2" strokeLinecap="round" />
        <path d="M34 19C34 16 36 14 36 11" stroke="#E99A68" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="14" y="24" width="36" height="24" rx="8" fill="#F7EFE8" stroke="#42483F" strokeWidth="2.4" />
      <path d="M8 31H14M50 31H56" stroke="#42483F" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M16 24C16 19 22 17 32 17C42 17 48 19 48 24" stroke="#42483F" strokeWidth="2.4" />
      <circle cx="32" cy="14" r="2.8" fill="#E99A68" stroke="#42483F" strokeWidth="1.8" />
    </svg>
  );
};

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
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(
    basketNames.length > 0 ? basketNames : ['西红柿', '土鸡蛋']
  );
  const [sourceTab, setSourceTab] = useState<'selected' | IngredientCategory>('selected');
  const filterCategories: IngredientCategory[] = INGREDIENT_CATEGORIES.filter(
    (cat): cat is IngredientCategory => cat !== '全部'
  );
  const [servings, setServings] = useState(1);
  const [cookware, setCookware] = useState<CookwareType>('wok');
  const [selectedSeasonings, setSelectedSeasonings] = useState<Record<string, string>>({
    'sea-salt': '家常适口',
  });

  // 2-5 调味料用量提示弹窗
  const [activeJarModal, setActiveJarModal] = useState<SeasoningItem | null>(null);

  // Draggable spoon state
  const jarRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [spoonGhost, setSpoonGhost] = useState<{ x: number; y: number } | null>(null);
  const [hoverJarId, setHoverJarId] = useState<string | null>(null);
  const spoonDragRef = useRef(false);

  // Cooking simulation & outcome
  const [isCookingAnim, setIsCookingAnim] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(null);

  // Merge basket + pantry + catalog items cleanly
  const poolNames = Array.from(
    new Set([
      ...basketNames,
      ...pantry.map((p) => p.name),
      ...CATALOG_INGREDIENTS.map((c) => c.name),
    ])
  );

  const displayedItems = poolNames
    .map((name) => {
      const catItem = CATALOG_INGREDIENTS.find((c) => c.name === name);
      const pantryItem = pantry.find((p) => p.name === name);
      return {
        name,
        emoji: catItem?.emoji ?? pantryItem?.emoji ?? '🥘',
        category: catItem?.category ?? pantryItem?.category ?? ('鲜蔬' as IngredientCategory),
      };
    })
    .filter((item) => {
      if (sourceTab === 'selected') {
        return selectedIngredients.includes(item.name) || basketNames.includes(item.name) || pantry.some((p) => p.name === item.name);
      }
      return item.category === sourceTab;
    });

  const toggleIngredient = (name: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const detectJarAtPoint = (clientX: number, clientY: number): string | null => {
    for (const jar of SEASONING_JARS) {
      const rect = jarRefs.current[jar.id]?.getBoundingClientRect();
      if (!rect) continue;
      if (
        clientX >= rect.left - 12 &&
        clientX <= rect.right + 12 &&
        clientY >= rect.top - 12 &&
        clientY <= rect.bottom + 12
      ) {
        return jar.id;
      }
    }
    return null;
  };

  const handleSpoonDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    spoonDragRef.current = true;
    setSpoonGhost({ x: e.clientX, y: e.clientY });
  };

  const handleSpoonMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!spoonDragRef.current) return;
    setSpoonGhost({ x: e.clientX, y: e.clientY });
    setHoverJarId(detectJarAtPoint(e.clientX, e.clientY));
  };

  const handleSpoonUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!spoonDragRef.current) return;
    spoonDragRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    const hitId = detectJarAtPoint(e.clientX, e.clientY);
    setSpoonGhost(null);
    setHoverJarId(null);

    if (hitId) {
      const hitJar = SEASONING_JARS.find((j) => j.id === hitId);
      if (hitJar) setActiveJarModal(hitJar);
    }
  };

  const handleCycleCookware = (dir: -1 | 1) => {
    const idx = COOKWARE_LIST.findIndex((c) => c.id === cookware);
    const nextIdx = (idx + dir + COOKWARE_LIST.length) % COOKWARE_LIST.length;
    setCookware(COOKWARE_LIST[nextIdx].id);
  };

  const handleStartCooking = () => {
    setIsCookingAnim(true);
    window.setTimeout(() => {
      const outcome = generateCookingOutcome({
        selectedIngredients,
        cookware,
        servings,
        selectedSeasonings,
      });
      setIsCookingAnim(false);
      setGeneratedRecipe(outcome);
    }, 550);
  };

  const currentCookwareObj =
    COOKWARE_LIST.find((c) => c.id === cookware) ?? COOKWARE_LIST[1];

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      <SubPageHeader
        title={isLandscape ? '厨房烹饪工坊 · 横屏' : '厨房烹饪工坊'}
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={onToggleOrientation}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#5B7350] bg-[#E8EFE3] hover:bg-[#dce7d5] px-2.5 py-1 rounded-full cursor-pointer transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>{isLandscape ? '竖屏' : '横屏'}</span>
          </button>
        }
      />

      {/* 2-3 横屏模式布局 vs 2-4 竖屏模式布局 */}
      {isLandscape ? (
        <div className="flex-1 p-3 grid grid-cols-[135px_1fr] gap-3 overflow-y-auto no-scrollbar">
          {/* Left sidebar: Ingredient categories & Servings */}
          <div className="bg-[#E8EFE3]/60 rounded-[18px] p-2.5 flex flex-col justify-between gap-2">
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-[#5B7350] px-1">食材筛选</div>
              <button
                type="button"
                onClick={() => setSourceTab('selected')}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[11.5px] font-medium cursor-pointer ${
                  sourceTab === 'selected' ? 'bg-[#91A982] text-white' : 'bg-white/80 text-[#42483F]'
                }`}
              >
                网选 + 冰箱
              </button>
              {filterCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSourceTab(cat)}
                  className={`w-full text-left px-2.5 py-1 rounded-xl text-[11.5px] cursor-pointer ${
                    sourceTab === cat ? 'bg-[#91A982] text-white font-medium' : 'bg-white/70 text-[#5C6657]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-xl p-2 text-center border border-[#E8EFE3]">
              <div className="text-[10.5px] text-[#8A9185]">用餐人数</div>
              <div className="flex items-center justify-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-[13px] font-bold tabular-nums">{servings}</span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(8, s + 1))}
                  className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Right workspace: Top ingredients + seasonings, Bottom 3 horizontal cookware + Cook CTA */}
          <div className="flex flex-col justify-between gap-2.5 min-w-0">
            <div className="grid grid-cols-[1.4fr_1fr] gap-2.5">
              {/* Selected ingredients grid */}
              <div className="bg-white rounded-[16px] p-2.5 border border-[#E8EFE3]">
                <div className="text-[11.5px] font-bold text-[#42483F] mb-1.5">
                  已选食材（{selectedIngredients.length}）
                </div>
                <div className="grid grid-cols-4 gap-1.5 max-h-[115px] overflow-y-auto no-scrollbar">
                  {displayedItems.map((item) => {
                    const active = selectedIngredients.includes(item.name);
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => toggleIngredient(item.name)}
                        className={`rounded-xl p-1.5 border text-center cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#E8EFE3] border-[#91A982]'
                            : 'bg-[#FAFAF6] border-[#E8EFE3]'
                        }`}
                      >
                        <div className="text-[18px] leading-none">{item.emoji}</div>
                        <div className="text-[10px] text-[#42483F] truncate mt-1">{item.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Seasonings shelf + draggable spoon */}
              <div className="bg-[#F7EFE8] rounded-[16px] p-2.5 border border-[#E99A68]/30 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#A45D41]">调料架</span>
                  <div
                    onPointerDown={handleSpoonDown}
                    onPointerMove={handleSpoonMove}
                    onPointerUp={handleSpoonUp}
                    onPointerCancel={handleSpoonUp}
                    className="px-2 py-0.5 rounded-full bg-white border border-[#E99A68]/50 text-[10.5px] font-medium cursor-grab touch-none select-none"
                  >
                    🥄 拖勺
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  {SEASONING_JARS.map((jar) => {
                    const chosen = selectedSeasonings[jar.id];
                    return (
                      <button
                        key={jar.id}
                        ref={(el) => {
                          jarRefs.current[jar.id] = el;
                        }}
                        type="button"
                        onClick={() => setActiveJarModal(jar)}
                        className={`rounded-xl px-1.5 py-1.5 border text-left cursor-pointer transition-all ${
                          hoverJarId === jar.id
                            ? 'ring-2 ring-[#E99A68] scale-105 bg-white'
                            : chosen
                              ? 'bg-white border-[#91A982]'
                              : 'bg-white/75 border-[#E8EFE3]'
                        }`}
                      >
                        <div className="flex items-center gap-1 text-[11px] font-bold text-[#42483F]">
                          <span>{jar.emoji}</span>
                          <span className="truncate">{jar.name}</span>
                        </div>
                        <div className="text-[9.5px] text-[#8A9185] truncate">
                          {chosen ?? '点选/拖勺'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom row: 烤箱 / 炒锅 / 汤锅 horizontally + 开始烹饪 */}
            <div className="bg-white rounded-[18px] p-2.5 border border-[#E8EFE3] flex items-center gap-2">
              <div className="flex-1 grid grid-cols-3 gap-2">
                {COOKWARE_LIST.map((cw) => {
                  const active = cookware === cw.id;
                  return (
                    <button
                      key={cw.id}
                      type="button"
                      onClick={() => setCookware(cw.id)}
                      className={`rounded-xl py-1.5 px-2 border flex items-center gap-2 cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#E8EFE3] border-[#91A982]'
                          : 'bg-[#FAFAF6] border-[#E8EFE3]'
                      }`}
                    >
                      <CookwareGraphic type={cw.id} className="w-8 h-8 shrink-0" />
                      <div className="text-left min-w-0">
                        <div className="text-[12px] font-bold text-[#42483F]">{cw.name}</div>
                        <div className="text-[9.5px] text-[#8A9185] truncate">{cw.highlightTag}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleStartCooking}
                disabled={isCookingAnim}
                className="px-4 py-3 rounded-xl bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13px] font-bold shrink-0 cursor-pointer"
              >
                {isCookingAnim ? '烹饪中...' : '开始烹饪'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 2-4 竖屏模式布局 */
        <div className="px-4 pt-3 pb-24 space-y-3.5">
          {/* Top Seasoning Shelf + Draggable Spoon */}
          <section className="bg-[#F7EFE8] rounded-[20px] p-3.5 border border-[#E99A68]/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[13.5px] font-bold text-[#42483F]">调料架</h2>
                <p className="text-[11px] text-[#8A9185]">
                  拖动小勺到调料罐，或单击调料罐查看用量挡位
                </p>
              </div>
              <div
                onPointerDown={handleSpoonDown}
                onPointerMove={handleSpoonMove}
                onPointerUp={handleSpoonUp}
                onPointerCancel={handleSpoonUp}
                className="px-3 py-1.5 rounded-full bg-white border border-[#E99A68]/55 shadow-xs text-[12px] font-semibold text-[#42483F] cursor-grab active:cursor-grabbing touch-none select-none"
              >
                🥄 拖动勺子
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {SEASONING_JARS.map((jar) => {
                const chosen = selectedSeasonings[jar.id];
                return (
                  <button
                    key={jar.id}
                    ref={(el) => {
                      jarRefs.current[jar.id] = el;
                    }}
                    type="button"
                    onClick={() => setActiveJarModal(jar)}
                    className={`rounded-[14px] p-2 border text-center cursor-pointer transition-all ${
                      hoverJarId === jar.id
                        ? 'ring-2 ring-[#E99A68] scale-105 bg-white'
                        : chosen
                          ? 'bg-white border-[#91A982]'
                          : 'bg-white/80 border-[#E8EFE3]'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-full mx-auto flex items-center justify-center text-[17px]"
                      style={{ backgroundColor: jar.jarColor }}
                    >
                      {jar.emoji}
                    </div>
                    <div className="text-[11.5px] font-bold text-[#42483F] mt-1">{jar.name}</div>
                    <div className="text-[10px] text-[#5B7350] truncate mt-0.5">
                      {chosen ?? '点选挡位'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Middle Ingredient Pool (Basket + Fridge) */}
          <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-bold text-[#42483F]">
                食材库（已选 {selectedIngredients.length} 样）
              </h2>
              <span className="text-[11px] text-[#8A9185]">点击增减入锅食材</span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setSourceTab('selected')}
                className={`px-2.5 py-1 rounded-full text-[11.5px] whitespace-nowrap cursor-pointer ${
                  sourceTab === 'selected'
                    ? 'bg-[#91A982] text-white font-medium'
                    : 'bg-[#E8EFE3]/80 text-[#5C6657]'
                }`}
              >
                网选 + 冰箱
              </button>
              {filterCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSourceTab(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11.5px] whitespace-nowrap cursor-pointer ${
                    sourceTab === cat
                      ? 'bg-[#91A982] text-white font-medium'
                      : 'bg-[#E8EFE3]/80 text-[#5C6657]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2 max-h-[190px] overflow-y-auto no-scrollbar">
              {displayedItems.map((item) => {
                const active = selectedIngredients.includes(item.name);
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => toggleIngredient(item.name)}
                    className={`rounded-[13px] p-2 border flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#E8EFE3] border-[#91A982]'
                        : 'bg-[#FAFAF6] border-[#E8EFE3] hover:border-[#91A982]/45'
                    }`}
                  >
                    <span className="text-[20px] leading-none">{item.emoji}</span>
                    <span className="text-[11px] font-medium text-[#42483F] mt-1 truncate w-full text-center">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Lower Controls: Servings & Cookware selector */}
          <section className="bg-[#E8EFE3]/65 rounded-[20px] p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#42483F]">用餐人数</span>
              <div className="flex items-center gap-2.5 bg-white px-2.5 py-1 rounded-full border border-[#E8EFE3] tabular-nums">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  className="w-6 h-6 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                  aria-label="减少用餐人数"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-[13.5px] font-bold text-[#42483F] min-w-[36px] text-center">
                  {servings} 人份
                </span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(8, s + 1))}
                  className="w-6 h-6 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                  aria-label="增加用餐人数"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[16px] p-3 border border-[#E8EFE3] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleCycleCookware(-1)}
                className="w-9 h-9 rounded-full bg-[#FAFAF6] hover:bg-[#E8EFE3] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="上一个锅具"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>

              <div className="flex items-center gap-3 min-w-0">
                <CookwareGraphic type={cookware} className="w-12 h-12 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-[#42483F]">
                    {currentCookwareObj.name}
                  </div>
                  <div className="text-[11px] text-[#8A9185] truncate">
                    {currentCookwareObj.desc}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCycleCookware(1)}
                className="w-9 h-9 rounded-full bg-[#FAFAF6] hover:bg-[#E8EFE3] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="下一个锅具"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleStartCooking}
              disabled={isCookingAnim}
              className="w-full py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14.5px] font-bold shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Utensils className="w-4 h-4" />
              <span>{isCookingAnim ? '正在热锅烹制中...' : '开始烹饪'}</span>
            </button>
          </section>
        </div>
      )}

      {/* Draggable Spoon Floating Ghost */}
      {spoonGhost && (
        <div
          style={{ left: spoonGhost.x - 18, top: spoonGhost.y - 18 }}
          className="fixed z-50 pointer-events-none w-10 h-10 rounded-full bg-white border-2 border-[#E99A68] shadow-lg flex items-center justify-center text-[20px]"
        >
          🥄
        </div>
      )}

      {/* 2-5 调味料用量提示弹窗 */}
      <AnimatePresence>
        {activeJarModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveJarModal(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[320px] bg-[#FAFAF6] rounded-[24px] p-4 shadow-2xl border border-[#E8EFE3] space-y-3"
              role="dialog"
              aria-label="调味料用量提示"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[20px]"
                    style={{ backgroundColor: activeJarModal.jarColor }}
                  >
                    {activeJarModal.emoji}
                  </span>
                  <div>
                    <h3 className="text-[15.5px] font-bold text-[#42483F]">
                      {activeJarModal.name}用量提示
                    </h3>
                    <p className="text-[11px] text-[#8A9185]">选择本次烹饪的用量挡位</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveJarModal(null)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {activeJarModal.tiers.map((tier) => {
                  const isCurrent = selectedSeasonings[activeJarModal.id] === tier.level;
                  return (
                    <button
                      key={tier.level}
                      type="button"
                      onClick={() => {
                        setSelectedSeasonings((prev) => ({
                          ...prev,
                          [activeJarModal.id]: tier.level,
                        }));
                        setActiveJarModal(null);
                      }}
                      className={`w-full text-left rounded-[14px] px-3 py-2.5 border transition-colors flex items-center justify-between cursor-pointer ${
                        isCurrent
                          ? 'bg-[#E8EFE3] border-[#91A982]'
                          : 'bg-white border-[#E8EFE3] hover:border-[#91A982]/50'
                      }`}
                    >
                      <div>
                        <div className="text-[13.5px] font-bold text-[#42483F]">{tier.level}</div>
                        <div className="text-[11px] text-[#8A9185]">{tier.hint}</div>
                      </div>
                      <div className="flex items-center gap-0.5 text-[14px] shrink-0">
                        {Array.from({ length: tier.spoons }).map((_, i) => (
                          <span key={i}>🥄</span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 生成食谱结果弹窗（马上学习 / 点赞 / 收藏） */}
      <AnimatePresence>
        {generatedRecipe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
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
              className="relative z-10 w-full max-w-[345px] bg-[#FAFAF6] rounded-[24px] p-4 shadow-2xl border border-[#E8EFE3] space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#5B7350] bg-[#E8EFE3] px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#E99A68]" />
                  <span>专属食谱已出锅</span>
                </div>
                <button
                  type="button"
                  onClick={() => setGeneratedRecipe(null)}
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
                  <span>{generatedRecipe.duration} · {generatedRecipe.difficulty}</span>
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
                  <Bookmark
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
