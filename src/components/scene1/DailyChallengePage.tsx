import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  ExternalLink,
  Flame,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DAILY_CHALLENGE_ID,
  DAILY_CHALLENGE_STEPS,
  DAILY_CHALLENGE_TITLE,
  FOOD_IMAGES,
  RECIPES,
} from '../../data/kitchenData';
import type { CommunityPost, RecipeCheckIn } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';
import { TomatoIllustration } from '../MoodFaceIcon';

interface DailyChallengePageProps {
  completedSteps: string[];
  checkIns: RecipeCheckIn[];
  posts: CommunityPost[];
  recentFeedback?: string | null;
  onDismissFeedback?: () => void;
  onBack: () => void;
  onToggleStep: (stepId: string) => void;
  onOpenRecommendedRecipe: () => void;
  onStartCheckIn: () => void;
  onOpenPostDetail?: (postId: string) => void;
}

export const DailyChallengePage: React.FC<DailyChallengePageProps> = ({
  completedSteps,
  checkIns,
  posts,
  recentFeedback,
  onDismissFeedback,
  onBack,
  onToggleStep,
  onOpenRecommendedRecipe,
  onStartCheckIn,
  onOpenPostDetail,
}) => {
  const [selectedCheckIn, setSelectedCheckIn] = useState<RecipeCheckIn | null>(null);

  const totalSteps = DAILY_CHALLENGE_STEPS.length;
  const completedCount = completedSteps.length;
  const isAllCompleted = totalSteps > 0 && completedCount === totalSteps;
  const progressPct = Math.round((completedCount / totalSteps) * 100);

  const recommendedRecipe =
    RECIPES.find((r) => r.id === 'tomato-challenge-dish') ?? RECIPES[0];
  const challengeCheckIns = checkIns.filter(
    (item) => item.challengeId === DAILY_CHALLENGE_ID
  );

  const todayLabel = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      <SubPageHeader
        title="今日下厨挑战"
        onBack={onBack}
        rightSlot={
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F7EFE8] text-[#A45D41] tabular-nums">
            {completedCount}/{totalSteps} 步
          </span>
        }
      />

      <div className="flex-1 px-4 pt-3 pb-28 space-y-4">
        {/* 打卡成功反馈提示 */}
        {recentFeedback && (
          <div
            role="status"
            className="rounded-[18px] bg-[#E8EFE3] border border-[#91A982]/45 px-3.5 py-3 flex items-start gap-2.5 shadow-2xs"
          >
            <CheckCircle2 className="w-4.5 h-4.5 text-[#5B7350] shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0 text-[12.5px] text-[#42483F] leading-relaxed">
              {recentFeedback}
            </div>
            {onDismissFeedback && (
              <button
                type="button"
                onClick={onDismissFeedback}
                className="w-6 h-6 rounded-full hover:bg-white/70 flex items-center justify-center text-[#687063] cursor-pointer shrink-0"
                aria-label="关闭提示"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* 今日挑战主卡片 */}
        <section className="bg-white rounded-[22px] overflow-hidden border border-[#E8EFE3] shadow-[0_3px_14px_rgba(66,72,63,0.05)]">
          <div className="relative aspect-[16/9] bg-[#F7EFE8]">
            <img
              src={FOOD_IMAGES.contestBanner}
              alt={DAILY_CHALLENGE_TITLE}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2F352C]/70 via-transparent to-transparent" />
            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-full bg-[#FAFAF6]/95 text-[#A45D41] text-[11px] font-bold inline-flex items-center gap-1 shadow-2xs">
                <TomatoIllustration className="w-3.5 h-3.5" />
                <span>今日挑战</span>
              </span>
              <span className="px-2 py-1 rounded-full bg-[#42483F]/65 text-white text-[10.5px] backdrop-blur-xs">
                {DAILY_CHALLENGE_ID}
              </span>
            </div>
            <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
              <h2 className="text-[20px] font-bold tracking-tight leading-snug">
                {DAILY_CHALLENGE_TITLE}
              </h2>
              <p className="text-[12px] text-white/90 mt-0.5 line-clamp-2">
                挑两颗自然熟透的红番茄，用 15 分钟做出酸甜浓郁的家常好味。
              </p>
            </div>
          </div>

          <div className="p-3.5 space-y-3">
            {/* 挑战日期 / 目标 / 参与人数 */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#FAFAF6] rounded-xl px-2 py-2 border border-[#E8EFE3]">
                <div className="inline-flex items-center gap-1 text-[10.5px] text-[#8A9185]">
                  <Calendar className="w-3 h-3 text-[#91A982]" />
                  <span>挑战日期</span>
                </div>
                <div className="text-[11.5px] font-semibold text-[#42483F] mt-0.5 truncate">
                  {todayLabel}
                </div>
              </div>
              <div className="bg-[#FAFAF6] rounded-xl px-2 py-2 border border-[#E8EFE3]">
                <div className="inline-flex items-center gap-1 text-[10.5px] text-[#8A9185]">
                  <Target className="w-3 h-3 text-[#E99A68]" />
                  <span>挑战目标</span>
                </div>
                <div className="text-[11.5px] font-semibold text-[#42483F] mt-0.5">
                  完成 3 个步骤
                </div>
              </div>
              <div className="bg-[#FAFAF6] rounded-xl px-2 py-2 border border-[#E8EFE3]">
                <div className="inline-flex items-center gap-1 text-[10.5px] text-[#8A9185]">
                  <Users className="w-3 h-3 text-[#91A982]" />
                  <span>今日参与</span>
                </div>
                <div className="text-[11.5px] font-semibold text-[#42483F] mt-0.5 tabular-nums">
                  {328 + challengeCheckIns.length} 人（演示）
                </div>
              </div>
            </div>

            {/* 挑战任务进度条 */}
            <div className="bg-[#F7EFE8]/85 rounded-[16px] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold text-[#42483F]">
                  {isAllCompleted ? '挑战全部完成！' : '当前挑战任务进度'}
                </span>
                <span
                  className={`text-[12px] font-bold tabular-nums ${
                    isAllCompleted ? 'text-[#5B7350]' : 'text-[#A45D41]'
                  }`}
                >
                  {progressPct}%（{completedCount}/{totalSteps}）
                </span>
              </div>
              <div className="h-2 bg-[#E9DBD0] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isAllCompleted ? 'bg-[#91A982]' : 'bg-[#E99A68]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11.5px] text-[#7C685B] leading-relaxed">
                {isAllCompleted
                  ? '你已手动完成今日挑战全部步骤，可以随时记录打卡或在下方回看心得。'
                  : '请按实际下厨情况逐项手动勾选步骤；提交打卡不会自动标记任务完成。'}
              </p>
            </div>
          </div>
        </section>

        {/* 挑战任务步骤清单 */}
        <section className="space-y-2.5" aria-label="挑战任务步骤">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[15px] font-bold text-[#42483F]">挑战任务步骤</h3>
            <span className="text-[11.5px] text-[#8A9185]">点击步骤可勾选或取消</span>
          </div>

          <div className="space-y-2">
            {DAILY_CHALLENGE_STEPS.map((step, index) => {
              const done = completedSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onToggleStep(step.id)}
                  aria-pressed={done}
                  className={`w-full text-left rounded-[18px] p-3.5 border transition-colors flex items-start gap-3 cursor-pointer ${
                    done
                      ? 'bg-[#E8EFE3]/85 border-[#91A982]/50'
                      : 'bg-white border-[#E8EFE3] hover:border-[#91A982]/45'
                  }`}
                >
                  <span
                    className={`w-5.5 h-5.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      done ? 'bg-[#91A982] text-white' : 'border-2 border-[#C8D2C2] bg-white'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5" strokeWidth={2.6} />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-[#8A9185] tabular-nums">
                        步骤 {index + 1}
                      </span>
                      {done && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white text-[#5B7350] font-semibold">
                          已完成
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[13.5px] font-semibold mt-0.5 ${
                        done ? 'line-through text-[#7B8376]' : 'text-[#42483F]'
                      }`}
                    >
                      {step.title}
                    </div>
                    <p className="text-[11.5px] text-[#8A9185] mt-1 leading-relaxed">
                      {step.hint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 挑战完成状态横幅（仅全部手动勾选后出现） */}
        {isAllCompleted && (
          <section className="rounded-[20px] bg-gradient-to-r from-[#E8EFE3] to-[#F7EFE8] border border-[#91A982]/45 p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 text-[#5B7350]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-bold text-[#42483F]">
                今日挑战已全部完成
              </div>
              <p className="text-[11.5px] text-[#687063] mt-0.5">
                3 个步骤均已确认完成，欢迎点击下方按钮记录本次做菜打卡。
              </p>
            </div>
          </section>
        )}

        {/* 推荐食谱卡片 */}
        <section className="space-y-2" aria-label="今日挑战推荐食谱">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[15px] font-bold text-[#42483F]">推荐挑战食谱</h3>
            <span className="text-[11.5px] text-[#8A9185]">可查看完整步骤与用料</span>
          </div>

          <button
            type="button"
            onClick={onOpenRecommendedRecipe}
            className="w-full text-left bg-white rounded-[18px] p-3 border border-[#E8EFE3] hover:border-[#91A982]/60 transition-colors flex items-center gap-3 cursor-pointer shadow-[0_2px_10px_rgba(66,72,63,0.04)]"
          >
            <img
              src={recommendedRecipe.image}
              alt={recommendedRecipe.title}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-[13px] object-cover shrink-0 bg-[#E8EFE3]"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <ChefHat className="w-3.5 h-3.5 text-[#E99A68] shrink-0" />
                <span className="text-[14.5px] font-bold text-[#42483F] truncate">
                  {recommendedRecipe.title}
                </span>
              </div>
              <p className="text-[12px] text-[#8A9185] mt-1 line-clamp-1">
                {recommendedRecipe.subtitle}
              </p>
              <div className="flex items-center gap-3 mt-2 text-[11.5px] text-[#687063] tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#91A982]" />
                  {recommendedRecipe.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Flame className="w-3 h-3 text-[#E99A68]" />
                  {recommendedRecipe.calories}
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[11px] font-semibold shrink-0">
              看食谱
            </span>
          </button>
        </section>

        {/* 本挑战的个人打卡记录 */}
        <section className="space-y-2.5" aria-label="今日挑战打卡记录">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[15px] font-bold text-[#42483F]">
              我的挑战打卡记录（{challengeCheckIns.length}）
            </h3>
            <span className="text-[11.5px] text-[#8A9185]">同步至个人主页</span>
          </div>

          {challengeCheckIns.length === 0 ? (
            <div className="bg-white rounded-[18px] p-4 border border-dashed border-[#D3DEC9] text-center space-y-1">
              <p className="text-[13px] font-medium text-[#687063]">
                还没有今日挑战的打卡记录
              </p>
              <p className="text-[11.5px] text-[#8A9185]">
                做好番茄料理后，点击下方「开始打卡」记录味道和照片吧。
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {challengeCheckIns.map((record) => {
                const mediaList =
                  record.images && record.images.length > 0
                    ? record.images
                    : record.image
                      ? [record.image]
                      : [];
                const linkedPost = record.linkedPostId
                  ? posts.find((p) => p.id === record.linkedPostId)
                  : undefined;

                return (
                  <article
                    key={record.id}
                    className="bg-white rounded-[18px] p-3.5 border border-[#E8EFE3] hover:border-[#91A982]/60 transition-colors space-y-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCheckIn(record)}
                      className="w-full text-left space-y-2.5 cursor-pointer block focus:outline-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#42483F] truncate">
                          {record.recipeTitle}
                        </span>
                        <span className="text-[11px] text-[#8A9185] shrink-0">
                          {record.dateStr}
                        </span>
                      </div>

                      <p className="text-[12.5px] text-[#5C6657] leading-relaxed whitespace-pre-wrap">
                        {record.note}
                      </p>

                      {mediaList.length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                          {mediaList.map((url, idx) => (
                            <div
                              key={`${record.id}-img-${idx}`}
                              className="aspect-square rounded-xl overflow-hidden bg-[#E8EFE3]"
                            >
                              <img
                                src={url}
                                alt={`${record.recipeTitle} 打卡图 ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setSelectedCheckIn(record)}
                        className="text-[#8A9185] hover:text-[#42483F] cursor-pointer"
                      >
                        {record.isLocalMedia
                          ? '本地图片仅当前会话有效 · 查看详情'
                          : '查看打卡详情'}
                      </button>
                      {linkedPost && onOpenPostDetail ? (
                        <button
                          type="button"
                          onClick={() => onOpenPostDetail(linkedPost.id)}
                          className="inline-flex items-center gap-1 text-[#5B7350] font-semibold hover:underline cursor-pointer"
                        >
                          <span>查看同步社区作品</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-[#8A9185]">
                          {record.linkedPostId
                            ? '关联社区作品已移除'
                            : '仅个人打卡'}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* 今日挑战打卡详情弹窗 */}
      <AnimatePresence>
        {selectedCheckIn && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCheckIn(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              role="dialog"
              aria-label="今日挑战打卡详情"
              className="relative z-10 w-full max-w-[375px] max-h-[82dvh] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 border border-[#E8EFE3] shadow-2xl flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-[16px] font-bold text-[#42483F] truncate">
                    {selectedCheckIn.recipeTitle}
                  </h3>
                  <div className="text-[11px] text-[#8A9185] mt-0.5">
                    打卡时间：{selectedCheckIn.dateStr}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCheckIn(null)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="关闭挑战打卡详情"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
                <div className="rounded-xl bg-[#F7EFE8] px-3 py-2 flex items-center gap-1.5 text-[12px] text-[#A45D41] font-semibold">
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    所属挑战：{selectedCheckIn.challengeTitle ?? DAILY_CHALLENGE_TITLE}（{selectedCheckIn.challengeId ?? DAILY_CHALLENGE_ID}）
                  </span>
                </div>

                {(() => {
                  const detailImages =
                    selectedCheckIn.images && selectedCheckIn.images.length > 0
                      ? selectedCheckIn.images
                      : selectedCheckIn.image
                        ? [selectedCheckIn.image]
                        : [];
                  if (detailImages.length === 0) return null;
                  return (
                    <div className="space-y-2">
                      {detailImages.map((url, idx) => (
                        <div
                          key={`${selectedCheckIn.id}-modal-img-${idx}`}
                          className="rounded-[16px] overflow-hidden bg-[#E8EFE3]/50 border border-[#E8EFE3]"
                        >
                          <img
                            src={url}
                            alt={`${selectedCheckIn.recipeTitle} 详细图 ${idx + 1}`}
                            className="w-full h-auto max-h-[260px] object-contain mx-auto"
                          />
                        </div>
                      ))}
                      {selectedCheckIn.isLocalMedia && (
                        <p className="text-[11px] text-[#8A9185]">
                          提示：本地上传图片仅在当前会话有效，页面刷新后不会保留。
                        </p>
                      )}
                    </div>
                  );
                })()}

                <div className="bg-white rounded-[16px] p-3 border border-[#E8EFE3] text-[13px] text-[#42483F] leading-relaxed whitespace-pre-wrap">
                  {selectedCheckIn.note}
                </div>

                {(() => {
                  const linkedPost = selectedCheckIn.linkedPostId
                    ? posts.find((p) => p.id === selectedCheckIn.linkedPostId)
                    : undefined;
                  if (linkedPost && onOpenPostDetail) {
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCheckIn(null);
                          onOpenPostDetail(linkedPost.id);
                        }}
                        className="w-full py-2 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350] text-[12.5px] font-semibold cursor-pointer"
                      >
                        查看关联社区作品「{linkedPost.title}」
                      </button>
                    );
                  }
                  return (
                    <div className="text-[11.5px] text-[#8A9185] text-center">
                      {selectedCheckIn.linkedPostId
                        ? '关联社区作品已被移除（个人打卡记录保留）'
                        : '仅保存为个人打卡记录，未同步社区'}
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 底部固定「开始打卡」按钮 */}
      <div className="sticky bottom-0 left-0 right-0 z-20 p-3.5 bg-gradient-to-t from-[#FAFAF6] via-[#FAFAF6] to-transparent">
        <button
          type="button"
          onClick={onStartCheckIn}
          className="w-full py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14.5px] font-bold shadow-[0_6px_18px_rgba(233,154,104,0.32)] cursor-pointer transition-colors"
        >
          开始打卡
        </button>
      </div>
    </div>
  );
};
