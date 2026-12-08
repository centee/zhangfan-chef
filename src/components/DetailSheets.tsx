import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  Sparkles,
  Star,
  Store,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CITY_SEASONALS,
  CREATIVE_CATEGORIES,
  DAILY_CHALLENGE_STEPS,
  FOOD_IMAGES,
  RECIPES,
} from '../data/kitchenData';
import type {
  CitySeasonalInfo,
  ContestEntry,
  CreativeCategoryId,
  NotificationItem,
  Recipe,
} from '../types/kitchen';
import { TomatoIllustration } from './MoodFaceIcon';

interface SheetWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const SheetWrapper: React.FC<SheetWrapperProps> = ({ isOpen, onClose, title, children }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex flex-col justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#42483F]/30 backdrop-blur-[2px]"
        />
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] max-h-[82%] flex flex-col shadow-[0_-10px_32px_rgba(66,72,63,0.16)] border-t border-[#E8EFE3]"
          role="dialog"
          aria-label={title}
        >
          <div className="w-10 h-1 rounded-full bg-[#D5DDD0] mx-auto mt-2.5 shrink-0" />
          <div className="px-4 py-3 flex items-center justify-between border-b border-[#E8EFE3] shrink-0">
            <h3 className="text-[16px] font-bold text-[#42483F]">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#E8EFE3]/80 hover:bg-[#dce7d5] flex items-center justify-center text-[#42483F] cursor-pointer"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3.5 no-scrollbar">{children}</div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export const RecipeDetailSheet: React.FC<{
  recipe: Recipe | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onAskChef: (prompt: string) => void;
  onStartLearning?: (recipe: Recipe) => void;
}> = ({ recipe, isSaved, onToggleSave, onClose, onAskChef, onStartLearning }) => {
  const [mediaIdx, setMediaIdx] = useState(0);

  useEffect(() => {
    setMediaIdx(0);
  }, [recipe?.id]);

  const gallery =
    recipe?.mediaGallery && recipe.mediaGallery.length > 0
      ? recipe.mediaGallery
      : recipe
        ? [
            ...(recipe.videoUrl
              ? [
                  {
                    id: `${recipe.id}-video`,
                    type: 'video' as const,
                    url: recipe.videoUrl,
                    name: `${recipe.title}视频`,
                  },
                ]
              : []),
            ...(recipe.image && (!recipe.videoUrl || recipe.image !== recipe.videoUrl)
              ? [
                  {
                    id: `${recipe.id}-cover`,
                    type: 'image' as const,
                    url: recipe.image,
                    name: recipe.title,
                  },
                ]
              : []),
          ]
        : [];

  const safeIdx = gallery.length > 0 ? Math.min(mediaIdx, gallery.length - 1) : 0;
  const activeMedia = gallery[safeIdx];
  const preserveOriginalAspect = Boolean(
    recipe?.isLocalDemo ||
      recipe?.merchantName ||
      recipe?.videoUrl ||
      (recipe?.mediaGallery && recipe.mediaGallery.length > 0)
  );

  return (
    <SheetWrapper isOpen={Boolean(recipe)} onClose={onClose} title={recipe?.title ?? '食谱详情'}>
      {recipe && (
        <div className="space-y-4 pb-3">
          {recipe.merchantName && (
            <div className="bg-[#F7EFE8] border border-[#E99A68]/35 rounded-[14px] px-3 py-2 flex items-center justify-between gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#A45D41] min-w-0">
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">商家认证菜谱 · {recipe.merchantName}</span>
              </span>
              {recipe.city && (
                <span className="px-2 py-0.5 rounded-full bg-white text-[#7C5B44] text-[11px] font-medium shrink-0">
                  {recipe.city}
                </span>
              )}
            </div>
          )}

          {activeMedia && (
            <div className="space-y-2">
              <div
                className={`relative rounded-[18px] overflow-hidden ${
                  preserveOriginalAspect
                    ? 'bg-[#262B24]/5 border border-[#E8EFE3]'
                    : 'aspect-[16/10] bg-[#E8EFE3]'
                }`}
              >
                {activeMedia.type === 'video' ? (
                  <video
                    key={activeMedia.url}
                    src={activeMedia.url}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-auto max-h-[62dvh] object-contain mx-auto bg-black"
                  />
                ) : (
                  <img
                    src={activeMedia.url}
                    alt={`${recipe.title} 展示图 ${safeIdx + 1}`}
                    referrerPolicy="no-referrer"
                    className={
                      preserveOriginalAspect
                        ? 'w-full h-auto max-h-[62dvh] object-contain mx-auto'
                        : 'w-full h-full object-cover'
                    }
                  />
                )}

                <button
                  type="button"
                  onClick={() => onToggleSave(recipe.id)}
                  className={`absolute top-2.5 right-2.5 px-3 py-1.5 rounded-full text-[12px] font-medium flex items-center gap-1 shadow-sm cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-[#E99A68] text-white'
                      : 'bg-[#FAFAF6]/90 text-[#42483F] hover:bg-white'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                  <span>{isSaved ? '已收藏' : '收藏'}</span>
                </button>

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setMediaIdx((idx) => (idx - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="上一张媒体"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaIdx((idx) => (idx + 1) % gallery.length)}
                      aria-label="下一张媒体"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <span className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-full bg-black/55 text-white text-[11px] tabular-nums">
                      {safeIdx + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {gallery.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMediaIdx(idx)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 cursor-pointer border transition-colors ${
                        idx === safeIdx
                          ? 'bg-[#E8EFE3] border-[#91A982] text-[#42483F] font-semibold'
                          : 'bg-white border-[#E8EFE3] text-[#7A8375]'
                      }`}
                    >
                      {m.type === 'video' ? `视频 ${idx + 1}` : `图片 ${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}

              {recipe.isLocalDemo && (
                <p className="text-[11px] text-[#8A9185]">
                  提示：本地上传的图片与视频仅在当前浏览器会话内有效，刷新页面后不保证保留。
                </p>
              )}
            </div>
          )}

          <div>
            <p className="text-[13px] text-[#8A9185]">{recipe.subtitle}</p>
            <div className="flex items-center gap-4 mt-2.5 text-[12px] text-[#42483F] tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#91A982]" />
                {recipe.duration}
              </span>
              <span>·</span>
              <span>{recipe.difficulty}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#E99A68]" />
                {recipe.calories}
              </span>
            </div>
          </div>

        <div className="bg-[#E8EFE3]/65 rounded-[16px] p-3.5">
          <h4 className="text-[14px] font-bold text-[#42483F] mb-2">所需食材</h4>
          <div className="grid grid-cols-2 gap-1.5 text-[12.5px] text-[#42483F]">
            {recipe.ingredients.map((item) => (
              <div key={item} className="bg-white/80 rounded-lg px-2.5 py-1.5">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[14px] font-bold text-[#42483F]">制作步骤</h4>
          {recipe.steps.map((step, idx) => (
            <div key={step} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#91A982] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {idx + 1}
              </span>
              <p className="text-[13px] text-[#42483F] leading-relaxed">{step}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#F7EFE8] rounded-[14px] p-3 text-[12px] text-[#6E5C4E] leading-relaxed">
          <span className="font-bold text-[#A45D41]">小厨贴士：</span>
          {recipe.chefTip}
        </div>

          <div className="flex items-center gap-2">
            {onStartLearning && (
              <button
                type="button"
                onClick={() => {
                  const current = recipe;
                  onClose();
                  onStartLearning(current);
                }}
                className="flex-1 py-2.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13.5px] font-bold cursor-pointer transition-colors"
              >
                进入视频跟学
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onAskChef(`我想做「${recipe.title}」，如果手头缺某样食材可以怎么替代？`);
              }}
              className="flex-1 py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>问 AI 小厨</span>
            </button>
          </div>
        </div>
      )}
    </SheetWrapper>
  );
};

export const ChallengeSheet: React.FC<{
  isOpen: boolean;
  completedSteps: string[];
  onToggleStep: (stepId: string) => void;
  onOpenTomatoRecipe: () => void;
  onClose: () => void;
}> = ({ isOpen, completedSteps, onToggleStep, onOpenTomatoRecipe, onClose }) => {
  const pct = Math.round((completedSteps.length / DAILY_CHALLENGE_STEPS.length) * 100);

  return (
    <SheetWrapper isOpen={isOpen} onClose={onClose} title="今日下厨挑战">
      <div className="space-y-4 pb-3">
        <div className="bg-[#F7EFE8] rounded-[18px] p-3.5 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#F1DBD0] flex items-center justify-center shrink-0">
            <TomatoIllustration className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-bold text-[#42483F]">用番茄做一道菜</div>
            <div className="text-[12px] text-[#8A9185] mt-0.5 tabular-nums">
              当前完成进度 {pct}%（{completedSteps.length}/{DAILY_CHALLENGE_STEPS.length}）
            </div>
            <div className="h-2 bg-[#E9DBD0] rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-[#E99A68] rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {DAILY_CHALLENGE_STEPS.map((step) => {
            const done = completedSteps.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onToggleStep(step.id)}
                className={`w-full text-left rounded-[16px] p-3 border transition-colors flex items-start gap-3 cursor-pointer ${
                  done
                    ? 'bg-[#E8EFE3]/85 border-[#91A982]/45'
                    : 'bg-white border-[#E8EFE3] hover:border-[#91A982]/40'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    done ? 'bg-[#91A982] text-white' : 'border-2 border-[#C8D2C2]'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                </span>
                <div>
                  <div
                    className={`text-[13.5px] font-semibold ${
                      done ? 'line-through text-[#7B8376]' : 'text-[#42483F]'
                    }`}
                  >
                    {step.title}
                  </div>
                  <p className="text-[11.5px] text-[#8A9185] mt-0.5">{step.hint}</p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenTomatoRecipe();
          }}
          className="w-full py-2.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13.5px] font-semibold cursor-pointer transition-colors"
        >
          查看推荐菜谱：金汤番茄滑蛋盖饭
        </button>
      </div>
    </SheetWrapper>
  );
};

export const ContestSheet: React.FC<{
  isOpen: boolean;
  entries: ContestEntry[];
  likedIds: string[];
  onToggleLike: (id: string) => void;
  onAddEntry: (title: string, story: string) => void;
  onClose: () => void;
}> = ({ isOpen, entries, likedIds, onToggleLike, onAddEntry, onClose }) => {
  const [dishTitle, setDishTitle] = useState('');
  const [story, setStory] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishTitle.trim()) return;
    onAddEntry(dishTitle.trim(), story.trim() || '刚出锅的秋日好味道，分享给大家！');
    setDishTitle('');
    setStory('');
    setShowForm(false);
  };

  return (
    <SheetWrapper isOpen={isOpen} onClose={onClose} title="秋日美食大赛">
      <div className="space-y-4 pb-3">
        <div className="bg-[#EED9C0]/60 rounded-[18px] p-3.5 flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#8D6540]">
              <Trophy className="w-3.5 h-3.5 text-[#E99A68]" />
              <span>秋日限定创作征集</span>
            </div>
            <p className="text-[12.5px] text-[#42483F] mt-1">
              用南瓜、板栗、秋梨或任意时令食材做一道秋味料理吧！
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="px-3.5 py-2 rounded-full bg-[#E99A68] text-[#42483F] text-[12px] font-semibold shrink-0 cursor-pointer"
          >
            {showForm ? '收起' : '发表作品'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handlePublish} className="bg-white rounded-[16px] p-3 border border-[#E8EFE3] space-y-2.5">
            <input
              type="text"
              value={dishTitle}
              onChange={(e) => setDishTitle(e.target.value)}
              placeholder="输入你的参赛菜品名称（如：栗子红烧肉）"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
            />
            <textarea
              value={story}
              onChange={(e) => setStory(e.target.value)}
              rows={2}
              placeholder="写一句下厨心得或小故事..."
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px] focus:outline-none focus:border-[#91A982] resize-none"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-full bg-[#91A982] text-white text-[13px] font-semibold cursor-pointer"
            >
              确认参赛发表
            </button>
          </form>
        )}

        <div className="space-y-3">
          {entries.map((item) => {
            const liked = likedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-[18px] p-2.5 border border-[#E8EFE3] flex gap-3 items-center"
              >
                <img
                  src={item.image || FOOD_IMAGES.contestBanner}
                  alt={item.dishTitle}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-[12px] object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-bold text-[#42483F] truncate">
                    {item.dishTitle}
                  </div>
                  <div className="text-[11px] text-[#8A9185] mt-0.5">
                    {item.author} · {item.city}
                  </div>
                  <p className="text-[12px] text-[#687063] mt-1 line-clamp-2">{item.story}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleLike(item.id)}
                  className={`flex flex-col items-center justify-center px-2 py-1.5 rounded-xl cursor-pointer shrink-0 transition-colors ${
                    liked ? 'bg-[#FDF0EA] text-[#E99A68]' : 'bg-[#FAFAF6] text-[#8A9185]'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
                  <span className="text-[11px] tabular-nums mt-0.5">
                    {item.likes + (liked ? 1 : 0)}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </SheetWrapper>
  );
};

export const CreativeCategorySheet: React.FC<{
  categoryId: CreativeCategoryId | null;
  onSelectRecipe: (recipeId: string) => void;
  onClose: () => void;
}> = ({ categoryId, onSelectRecipe, onClose }) => {
  const cat = CREATIVE_CATEGORIES.find((c) => c.id === categoryId) ?? null;
  const catRecipes = RECIPES.filter((r) => r.category === categoryId);

  return (
    <SheetWrapper isOpen={Boolean(cat)} onClose={onClose} title={cat?.title ?? '创意厨房'}>
      {cat && (
        <div className="space-y-3 pb-3">
          <p className="text-[13px] text-[#8A9185]">{cat.subtitle}</p>
          {catRecipes.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              onClick={() => {
                onClose();
                onSelectRecipe(recipe.id);
              }}
              className="w-full text-left bg-white rounded-[18px] p-2.5 border border-[#E8EFE3] hover:border-[#91A982] transition-colors flex items-center gap-3 cursor-pointer"
            >
              <img
                src={recipe.image}
                alt={recipe.title}
                referrerPolicy="no-referrer"
                className="w-24 h-[72px] rounded-[12px] object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-bold text-[#42483F]">{recipe.title}</div>
                <div className="text-[12px] text-[#8A9185] mt-0.5 line-clamp-1">
                  {recipe.subtitle}
                </div>
                <div className="text-[11px] text-[#6D875E] mt-1.5 tabular-nums">
                  {recipe.duration} · {recipe.difficulty}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </SheetWrapper>
  );
};

export const NotificationsSheet: React.FC<{
  isOpen: boolean;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClose: () => void;
}> = ({ isOpen, notifications, onMarkAllRead, onClose }) => (
  <SheetWrapper isOpen={isOpen} onClose={onClose} title="厨房消息">
    <div className="space-y-3 pb-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onMarkAllRead}
          className="text-[12px] text-[#6D875E] font-medium hover:underline cursor-pointer"
        >
          全部标为已读
        </button>
      </div>
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`rounded-[16px] p-3.5 border ${
            n.unread ? 'bg-[#E8EFE3]/60 border-[#91A982]/35' : 'bg-white border-[#E8EFE3]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] text-[#5B7350] shrink-0">
                {n.category}
              </span>
              <span className="text-[14px] font-bold text-[#42483F] truncate">{n.title}</span>
            </div>
            <span className="text-[11px] text-[#8A9185] shrink-0">{n.time}</span>
          </div>
          <p className="text-[12.5px] text-[#687063] mt-1.5 leading-relaxed">{n.desc}</p>
        </div>
      ))}
    </div>
  </SheetWrapper>
);

export const CityPickerSheet: React.FC<{
  isOpen: boolean;
  currentCity: CitySeasonalInfo;
  onSelectCity: (city: CitySeasonalInfo) => void;
  onClose: () => void;
}> = ({ isOpen, currentCity, onSelectCity, onClose }) => (
  <SheetWrapper isOpen={isOpen} onClose={onClose} title="切换城市 · 查看时令美食">
    <div className="space-y-2.5 pb-3">
      {CITY_SEASONALS.map((c) => {
        const active = c.city === currentCity.city;
        return (
          <button
            key={c.city}
            type="button"
            onClick={() => {
              onSelectCity(c);
              onClose();
            }}
            className={`w-full text-left rounded-[18px] p-3.5 border transition-colors flex items-center justify-between cursor-pointer ${
              active
                ? 'bg-[#E8EFE3] border-[#91A982]'
                : 'bg-white border-[#E8EFE3] hover:border-[#91A982]/50'
            }`}
          >
            <div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#91A982]" />
                <span className="text-[15px] font-bold text-[#42483F]">{c.city}</span>
                <span className="text-[12px] text-[#8A9185] ml-1 tabular-nums">
                  <Sun className="w-3.5 h-3.5 text-[#D88246] inline mr-0.5" />
                  {c.weather} {c.temp}
                </span>
              </div>
              <p className="text-[12px] text-[#687063] mt-1">
                推荐时令：{c.featuredTitle} — {c.featuredSubtitle}
              </p>
            </div>
            {active && <Check className="w-4.5 h-4.5 text-[#6D875E] shrink-0" />}
          </button>
        );
      })}
    </div>
  </SheetWrapper>
);
