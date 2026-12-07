import React from 'react';
import { Bell, Bookmark, ChevronRight, Heart, MapPin, Sun, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CREATIVE_CATEGORIES,
  DAILY_CHALLENGE_STEPS,
  FOOD_IMAGES,
  MOOD_OPTIONS,
  RECIPES,
} from '../data/kitchenData';
import type {
  CitySeasonalInfo,
  CreativeCategoryId,
  MoodId,
} from '../types/kitchen';
import { MoodFaceIcon, TomatoIllustration } from './MoodFaceIcon';

interface HomeViewProps {
  cityInfo: CitySeasonalInfo;
  unreadNotifications: number;
  selectedMood: MoodId | null;
  completedChallengeSteps: string[];
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  onOpenNotifications: () => void;
  onOpenCityPicker: () => void;
  onOpenContest: () => void;
  onSelectMood: (mood: MoodId) => void;
  onToggleLikeRecipe: (id: string) => void;
  onToggleSaveRecipe: (id: string) => void;
  onOpenChallenge: () => void;
  onOpenCreativeCategory: (catId: CreativeCategoryId) => void;
  onOpenWhatToEat: () => void;
  onOpenRecipe: (recipeId: string) => void;
  onAskChefWithPrompt: (prompt: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  cityInfo,
  unreadNotifications,
  selectedMood,
  completedChallengeSteps,
  likedRecipeIds,
  savedRecipeIds,
  onOpenNotifications,
  onOpenCityPicker,
  onOpenContest,
  onSelectMood,
  onToggleLikeRecipe,
  onToggleSaveRecipe,
  onOpenChallenge,
  onOpenCreativeCategory,
  onOpenWhatToEat,
  onOpenRecipe,
  onAskChefWithPrompt,
}) => {
  const activeMood = MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? null;
  const moodRecipes = activeMood
    ? activeMood.matchedRecipeIds
        .map((id) => RECIPES.find((r) => r.id === id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
    : [];
  const totalSteps = DAILY_CHALLENGE_STEPS.length;
  const completedCount = completedChallengeSteps.length;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  return (
    <div className="px-4 pt-2 pb-28 space-y-4">
      {/* 1. 顶部信息区域 */}
      <header className="flex items-start justify-between gap-2 pt-1">
        <div className="min-w-0">
          <h1 className="text-[26px] font-bold tracking-tight text-[#42483F] leading-tight">
            掌饭小厨
          </h1>
          <p className="text-[12.5px] text-[#8A9185] mt-1 leading-snug">
            发现好味道，认真过好每一餐
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="text-right group rounded-xl px-1.5 py-1 hover:bg-[#E8EFE3]/60 transition-colors cursor-pointer"
            aria-label="切换城市与查看天气"
          >
            <div className="flex items-center justify-end gap-1 text-[12.5px] font-medium text-[#42483F] tabular-nums">
              <Sun className="w-3.5 h-3.5 text-[#D88246]" strokeWidth={2.2} />
              <span>
                {cityInfo.weather} {cityInfo.temp}
              </span>
            </div>
            <div className="flex items-center justify-end gap-0.5 text-[11.5px] text-[#8A9185] mt-0.5 group-hover:text-[#42483F] transition-colors">
              <MapPin className="w-3 h-3" strokeWidth={2} />
              <span>{cityInfo.city}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative w-11 h-11 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] flex items-center justify-center text-[#42483F] transition-colors cursor-pointer active:scale-95"
            aria-label="消息通知"
          >
            <Bell className="w-[19px] h-[19px]" strokeWidth={1.9} />
            {unreadNotifications > 0 && (
              <span
                className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#E99A68] ring-2 ring-[#E8EFE3]"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </header>

      {/* 2. 秋日美食大赛 */}
      <section aria-label="秋日美食大赛">
        <div
          onClick={onOpenContest}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenContest();
            }
          }}
          className="relative rounded-[20px] overflow-hidden h-[156px] bg-[#EED9C0] shadow-[0_4px_16px_rgba(66,72,63,0.06)] cursor-pointer group"
        >
          <img
            src={FOOD_IMAGES.contestBanner}
            alt="秋日美食大赛烤南瓜板栗美食"
            referrerPolicy="no-referrer"
            className="absolute right-0 top-0 h-full w-[66%] object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#EED9C0] via-[#EED9C0]/95 via-[44%] to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 h-full flex flex-col justify-center items-start px-4 py-3.5 max-w-[65%]">
            <span className="inline-block bg-[#F8F0E5]/90 text-[#8D6540] text-[11px] font-medium px-2.5 py-0.5 rounded-full">
              秋日限定
            </span>
            <h2 className="text-[22px] font-bold text-[#42483F] mt-1.5 leading-tight tracking-tight">
              秋日美食大赛
            </h2>
            <p className="text-[12px] text-[#6E6356] mt-1">
              快来发表你制作的美食吧！
            </p>
            <span className="mt-3 inline-flex items-center gap-1 bg-[#E99A68] group-hover:bg-[#e18d58] text-[#42483F] text-[12.5px] font-semibold px-3.5 py-1.5 rounded-full shadow-xs transition-colors">
              <span>立即参与</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.3} />
            </span>
          </div>
        </div>
      </section>

      {/* 3. 今日心情 */}
      <section
        aria-label="今日心情"
        className="bg-[#E8EFE3] rounded-[20px] px-3.5 py-3.5"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-bold text-[#42483F]">今日心情</h2>
          <span className="text-[11.5px] text-[#8A9185]">选一个，记录此刻</span>
        </div>

        <div className="grid grid-cols-5 gap-1.5 mt-3">
          {MOOD_OPTIONS.map((mood) => {
            const isSelected = selectedMood === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => onSelectMood(mood.id)}
                className="flex flex-col items-center justify-center min-h-[44px] py-0.5 cursor-pointer group focus:outline-none"
                aria-pressed={isSelected}
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
                    isSelected
                      ? 'scale-105 shadow-sm ring-2 ring-[#91A982] ring-offset-2 ring-offset-[#E8EFE3]'
                      : 'group-hover:scale-105'
                  }`}
                  style={{ backgroundColor: mood.circleBg }}
                >
                  <MoodFaceIcon mood={mood.id} className="w-6 h-6" />
                </div>
                <span
                  className={`text-[12px] mt-1.5 transition-colors ${
                    isSelected
                      ? 'font-semibold text-[#42483F]'
                      : 'font-normal text-[#687063]'
                  }`}
                >
                  {mood.label}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence initial={false}>
          {activeMood && (
            <motion.div
              key={activeMood.id}
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="bg-[#FAFAF6] rounded-[14px] p-3 border border-[#91A982]/25 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11.5px] text-[#687063] leading-relaxed flex-1">
                    {activeMood.moodNote}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onAskChefWithPrompt(
                        `我今天心情有点「${activeMood.label}」，结合现在${cityInfo.city}${cityInfo.weather}${cityInfo.temp}，能为我定制一道菜吗？`
                      )
                    }
                    className="px-2.5 py-1 rounded-full bg-[#91A982] hover:bg-[#829b72] text-[11px] font-medium text-white transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>问小厨</span>
                  </button>
                </div>

                {/* 1-2 心情匹配多张食谱卡片 */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {moodRecipes.map((recipe) => {
                    const isLiked = likedRecipeIds.includes(recipe.id);
                    const isSaved = savedRecipeIds.includes(recipe.id);
                    return (
                      <div
                        key={recipe.id}
                        className="bg-white rounded-[12px] p-1.5 border border-[#E8EFE3] flex flex-col justify-between"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(recipe.id)}
                          className="text-left cursor-pointer group"
                        >
                          <div className="aspect-[4/3] rounded-[8px] overflow-hidden bg-[#E8EFE3]">
                            <img
                              src={recipe.image}
                              alt={recipe.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="text-[11.5px] font-semibold text-[#42483F] truncate mt-1.5">
                            {recipe.title}
                          </div>
                        </button>
                        <div className="flex items-center justify-between mt-1 pt-1 border-t border-[#FAFAF6] text-[#8A9185]">
                          <button
                            type="button"
                            onClick={() => onToggleLikeRecipe(recipe.id)}
                            className={`p-0.5 cursor-pointer ${
                              isLiked ? 'text-[#E99A68]' : 'hover:text-[#42483F]'
                            }`}
                            aria-label="点赞推荐食谱"
                          >
                            <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSaveRecipe(recipe.id)}
                            className={`p-0.5 cursor-pointer ${
                              isSaved ? 'text-[#5B7350]' : 'hover:text-[#42483F]'
                            }`}
                            aria-label="收藏推荐食谱"
                          >
                            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 4. 今日挑战 */}
      <section aria-label="今日挑战">
        <button
          type="button"
          onClick={onOpenChallenge}
          className="w-full text-left bg-[#F7EFE8] hover:bg-[#f4e8de] rounded-[18px] px-3.5 py-3 transition-colors cursor-pointer flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-full bg-[#F1DBD0] flex items-center justify-center shrink-0">
            <TomatoIllustration className="w-6 h-6" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-[#A45D41] shrink-0">
                今日挑战
              </span>
              <span className="text-[14.5px] font-bold text-[#42483F] truncate">
                用番茄做一道菜
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 h-1.5 bg-[#EBDCD1] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#E99A68] rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(progressPercent, 8)}%` }}
                />
              </div>
              <span className="text-[11px] text-[#8A9185] tabular-nums shrink-0">
                {completedCount}/{totalSteps} 步
              </span>
            </div>
          </div>

          <div className="flex items-center gap-0.5 text-[12px] font-medium text-[#7C685B] shrink-0 pl-1">
            {completedCount === totalSteps ? (
              <span className="inline-flex items-center gap-1 text-[#688759]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                已完成
              </span>
            ) : (
              <>
                <span>去挑战</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            )}
          </div>
        </button>
      </section>

      {/* 5. 创意厨房 */}
      <section aria-label="创意厨房">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#42483F]">创意厨房</h2>
          <span className="text-[11.5px] text-[#8A9185]">给三餐一点新意</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mt-2.5">
          {CREATIVE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onOpenCreativeCategory(cat.id)}
              className="text-left group cursor-pointer focus:outline-none"
            >
              <div className="aspect-[4/3] rounded-[13px] overflow-hidden bg-[#E8EFE3]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between mt-1.5 px-0.5">
                <span className="text-[13px] font-medium text-[#42483F] group-hover:text-[#698459] transition-colors">
                  {cat.title}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#8A9185]" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. 地区美食推荐 */}
      <section aria-label="地区美食推荐">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#42483F]">
            {cityInfo.city}秋日吃点啥
          </h2>
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350] text-[11.5px] font-medium px-2.5 py-1 rounded-full transition-colors cursor-pointer"
          >
            {cityInfo.seasonalTag}
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenWhatToEat}
          className="w-full text-left mt-2.5 bg-white rounded-[18px] p-2.5 shadow-[0_2px_12px_rgba(66,72,63,0.05)] border border-[#E8EFE3] hover:border-[#91A982]/50 transition-all flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-[100px] h-[78px] rounded-[12px] overflow-hidden bg-[#F4EFE6] shrink-0">
            <img
              src={cityInfo.featuredImage}
              alt={cityInfo.featuredTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[15.5px] font-bold text-[#42483F]">
              {cityInfo.featuredTitle}
            </h3>
            <p className="text-[12px] text-[#8A9185] mt-1 line-clamp-2">
              {cityInfo.featuredSubtitle}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8A9185] shrink-0 mr-1 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </section>
    </div>
  );
};
