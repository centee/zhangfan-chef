import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Minus,
  Pause,
  Play,
  Plus,
  Sparkles,
  Star,
  Store,
  Volume2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { scaleIngredientLine } from '../../data/scene3Data';
import type { CommunityMediaItem, Recipe } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface RecipeLearningPageProps {
  recipe: Recipe;
  isLiked: boolean;
  isSaved: boolean;
  onBack: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onCompleteLearning: (recipe: Recipe, note: string) => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const RecipeLearningPage: React.FC<RecipeLearningPageProps> = ({
  recipe,
  isLiked,
  isSaved,
  onBack,
  onToggleLike,
  onToggleSave,
  onCompleteLearning,
}) => {
  const totalSec = recipe.videoDurationSec ?? 150;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [mediaIdx, setMediaIdx] = useState(0);

  const [servings, setServings] = useState(1);
  const [activeTab, setActiveTab] = useState<'ingredients' | 'steps'>('steps');
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  // 分步跟学引导模式
  const [isGuidedMode, setIsGuidedMode] = useState(false);
  const [guidedIndex, setGuidedIndex] = useState(0);
  const [checkInNote, setCheckInNote] = useState('');
  const [justCompleted, setJustCompleted] = useState(false);

  useEffect(() => {
    setMediaIdx(0);
    setJustCompleted(false);
    setIsGuidedMode(false);
    setGuidedIndex(0);
    setCheckedIngredients([]);
    setCheckedSteps([]);
  }, [recipe.id]);

  const isRecipeMissing = recipe.hasRecipe === false;

  const learningGallery: CommunityMediaItem[] = React.useMemo(() => {
    const combined: CommunityMediaItem[] = [];
    const seen = new Set<string>();
    const pushUnique = (item: CommunityMediaItem) => {
      if (!item.url || seen.has(item.url)) return;
      seen.add(item.url);
      combined.push(item);
    };

    if (recipe.recipeMediaGallery) {
      recipe.recipeMediaGallery.forEach(pushUnique);
    }
    if (recipe.mediaGallery) {
      recipe.mediaGallery.forEach(pushUnique);
    }
    if (recipe.videoUrl) {
      pushUnique({
        id: `${recipe.id}-video`,
        type: 'video',
        url: recipe.videoUrl,
        name: `${recipe.title}视频`,
      });
    }
    if (recipe.isLocalDemo && recipe.image && recipe.image !== recipe.videoUrl) {
      pushUnique({
        id: `${recipe.id}-cover`,
        type: 'image',
        url: recipe.image,
        name: recipe.title,
      });
    }
    return combined;
  }, [recipe]);

  const safeMediaIdx =
    learningGallery.length > 0 ? Math.min(mediaIdx, learningGallery.length - 1) : 0;
  const activeLearningMedia = learningGallery[safeMediaIdx];

  // Simulated video timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 1 >= totalSec) {
          setIsPlaying(false);
          return totalSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSec]);

  const currentStepFromVideo = Math.min(
    recipe.steps.length - 1,
    Math.floor((currentSec / Math.max(1, totalSec)) * recipe.steps.length)
  );

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const jumpVideoToStep = (idx: number) => {
    const targetSec = Math.floor((idx / Math.max(1, recipe.steps.length)) * totalSec);
    setCurrentSec(targetSec);
    setIsPlaying(true);
  };

  const handleFinishLearning = () => {
    setJustCompleted(true);
    setIsGuidedMode(false);
    setCheckedSteps(recipe.steps.map((_, i) => i));
    onCompleteLearning(
      recipe,
      checkInNote.trim() || `完成「${recipe.title}」（${servings}人份）跟学制作！`
    );
  };

  if (isRecipeMissing) {
    return (
      <div className="flex flex-col min-h-full bg-[#FAFAF6]">
        <SubPageHeader title={recipe.title} onBack={onBack} />

        <div className="px-4 pt-4 pb-10 space-y-4">
          {activeLearningMedia && (
            <section className="relative rounded-[22px] overflow-hidden border border-[#E8EFE3] bg-[#FAFAF6] shadow-sm">
              {activeLearningMedia.type === 'video' ? (
                <video
                  key={activeLearningMedia.url}
                  src={activeLearningMedia.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-auto max-h-[52dvh] object-contain mx-auto bg-black"
                />
              ) : (
                <img
                  src={activeLearningMedia.url}
                  alt={activeLearningMedia.name || recipe.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[52dvh] object-contain mx-auto"
                />
              )}
            </section>
          )}

          <section
            role="status"
            className="bg-[#FDF0EA] border border-[#E99A68]/50 rounded-[22px] p-5 text-center space-y-3"
          >
            <div className="w-12 h-12 rounded-full bg-white text-[#A45D41] mx-auto flex items-center justify-center shadow-xs">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-[16.5px] font-bold text-[#42483F]">
                该菜品暂时没有制作方法
              </h2>
              <p className="text-[12.5px] text-[#6E5C4E] leading-relaxed">
                {recipe.merchantName
                  ? `推荐店铺「${recipe.merchantName}」`
                  : '推荐者'}
                暂未上传这道菜的食材配方、制作步骤或教学图文视频，目前仅作为门店菜品推荐展示。
              </p>
            </div>

            {recipe.locationCoords && (
              <div className="bg-white/85 rounded-[14px] px-3 py-2 text-[11.5px] text-[#5C6657] tabular-nums inline-flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[#A45D41]" />
                <span>
                  门店位置：纬度 {recipe.locationCoords.lat.toFixed(4)}，经度{' '}
                  {recipe.locationCoords.lng.toFixed(4)}
                </span>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={onBack}
                className="w-full py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>返回菜品详情</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      {/* 3-3 顶部导航：《 返回 + 食谱标题 + 点赞收藏 */}
      <SubPageHeader
        title={recipe.title}
        onBack={onBack}
        rightSlot={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleLike(recipe.id)}
              className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                isLiked ? 'bg-[#FDF0EA] text-[#E99A68]' : 'bg-[#E8EFE3] text-[#5C6657]'
              }`}
              aria-label="点赞食谱"
            >
              <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(recipe.id)}
              className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                isSaved ? 'bg-[#91A982] text-white' : 'bg-[#E8EFE3] text-[#5C6657]'
              }`}
              aria-label="收藏食谱"
            >
              <Star className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>
        }
      />

      <div className="px-4 pt-3 pb-28 space-y-3.5">
        {/* 食谱教学视频/媒体区（商家上传过程图文与视频保持原始比例并支持切换播放） */}
        {activeLearningMedia ? (
          <section className="space-y-2">
            <div className="relative rounded-[22px] overflow-hidden border border-[#E8EFE3] bg-[#262B24]/5 shadow-sm">
              {activeLearningMedia.type === 'video' ? (
                <video
                  key={activeLearningMedia.url}
                  src={activeLearningMedia.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-auto max-h-[58dvh] object-contain mx-auto bg-black"
                />
              ) : (
                <img
                  src={activeLearningMedia.url}
                  alt={activeLearningMedia.name || recipe.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[58dvh] object-contain mx-auto bg-[#FAFAF6]"
                />
              )}

              {learningGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setMediaIdx((i) => (i - 1 + learningGallery.length) % learningGallery.length)
                    }
                    aria-label="上一项教学素材"
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaIdx((i) => (i + 1) % learningGallery.length)}
                    aria-label="下一项教学素材"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-full bg-black/55 text-white text-[11px] tabular-nums">
                    {safeMediaIdx + 1} / {learningGallery.length}
                  </span>
                </>
              )}
            </div>

            {learningGallery.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {learningGallery.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMediaIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 cursor-pointer border transition-colors ${
                      idx === safeMediaIdx
                        ? 'bg-[#E8EFE3] border-[#91A982] text-[#42483F] font-semibold'
                        : 'bg-white border-[#E8EFE3] text-[#7A8375]'
                    }`}
                  >
                    {m.type === 'video' ? `视频 ${idx + 1}` : `图片 ${idx + 1}`}
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="relative rounded-[22px] overflow-hidden border border-[#E8EFE3] bg-[#2D332B] aspect-[16/10] shadow-sm">
            <img
              src={recipe.image}
              alt={recipe.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-700 ${
                isPlaying ? 'scale-105 opacity-85' : 'opacity-90'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#262B24]/80 via-[#262B24]/15 to-transparent" />

            {/* Top-left live step indicator when playing */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-xs text-white text-[10.5px] font-medium">
                {isPlaying
                  ? `教学讲解中 · 第 ${currentStepFromVideo + 1} 步`
                  : `教学视频 · ${recipe.categoryLabel}`}
              </span>
              <span className="w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center">
                <Volume2 className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Center Play / Pause Button */}
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-white/90 hover:bg-white text-[#42483F] shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              aria-label={isPlaying ? '暂停食谱视频' : '播放食谱视频'}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>

            {/* Bottom Scrubber & Live Subtitle */}
            <div className="absolute bottom-2.5 left-3 right-3 space-y-1.5">
              {isPlaying && (
                <div className="bg-black/55 backdrop-blur-xs text-white text-[11px] px-2.5 py-1 rounded-lg line-clamp-1">
                  {recipe.steps[currentStepFromVideo]}
                </div>
              )}
              <div className="flex items-center gap-2 text-white text-[10.5px] tabular-nums">
                <span>{formatSeconds(currentSec)}</span>
                <input
                  type="range"
                  min={0}
                  max={totalSec}
                  value={currentSec}
                  onChange={(e) => setCurrentSec(Number(e.target.value))}
                  className="flex-1 accent-[#E99A68] h-1.5 cursor-pointer"
                  aria-label="视频进度"
                />
                <span>{formatSeconds(totalSec)}</span>
              </div>
            </div>
          </section>
        )}

        {/* 耗时 · 难度 · 份量 */}
        <section className="bg-white rounded-[18px] px-3 py-2.5 border border-[#E8EFE3] grid grid-cols-3 items-center divide-x divide-[#E8EFE3]">
          <div className="text-center pr-2">
            <div className="text-[10.5px] text-[#8A9185]">耗时</div>
            <div className="text-[13px] font-bold text-[#42483F] mt-0.5">{recipe.duration}</div>
          </div>
          <div className="text-center px-2">
            <div className="text-[10.5px] text-[#8A9185]">难度</div>
            <div className="text-[13px] font-bold text-[#42483F] mt-0.5">
              {recipe.difficultyTier ?? recipe.difficulty}
            </div>
          </div>
          <div className="text-center pl-2">
            <div className="text-[10.5px] text-[#8A9185]">份量</div>
            <div className="inline-flex items-center gap-1.5 mt-0.5">
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                aria-label="减少份量"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-[12.5px] font-bold text-[#42483F] tabular-nums">
                {servings}人份
              </span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.min(8, s + 1))}
                className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                aria-label="增加份量"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </section>

        {/* 食材 / 步骤 切换区（呼应 3-3 线框中的「食材 | 步骤」） */}
        <section className="bg-white rounded-[22px] border border-[#E8EFE3] overflow-hidden">
          <div className="grid grid-cols-2 border-b border-[#E8EFE3] bg-[#FAFAF6]">
            <button
              type="button"
              onClick={() => setActiveTab('ingredients')}
              className={`py-2.5 text-[14px] font-bold transition-colors cursor-pointer relative ${
                activeTab === 'ingredients' ? 'text-[#42483F]' : 'text-[#8A9185]'
              }`}
            >
              <span>食材（{recipe.ingredients.length}）</span>
              {activeTab === 'ingredients' && (
                <span className="absolute bottom-0 left-6 right-6 h-[2.5px] rounded-full bg-[#91A982]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('steps')}
              className={`py-2.5 text-[14px] font-bold transition-colors cursor-pointer relative ${
                activeTab === 'steps' ? 'text-[#42483F]' : 'text-[#8A9185]'
              }`}
            >
              <span>步骤（{recipe.steps.length}）</span>
              {activeTab === 'steps' && (
                <span className="absolute bottom-0 left-6 right-6 h-[2.5px] rounded-full bg-[#91A982]" />
              )}
            </button>
          </div>

          <div className="p-3.5">
            {activeTab === 'ingredients' ? (
              <div className="space-y-2">
                {recipe.ingredients.length === 0 ? (
                  <p className="text-[12.5px] text-[#7A8375] py-3 text-center">
                    暂未填写文字食材明细，请结合上方制作过程图文或视频参考制作。
                  </p>
                ) : (
                  <>
                    <div className="text-[11px] text-[#8A9185] flex items-center justify-between">
                      <span>已自动按 {servings} 人份换算用量，勾选表示已备齐</span>
                      <span className="tabular-nums text-[#5B7350] font-semibold">
                        {checkedIngredients.length}/{recipe.ingredients.length}
                      </span>
                    </div>
                    {recipe.ingredients.map((line, idx) => {
                      const checked = checkedIngredients.includes(idx);
                      return (
                        <button
                          key={`${line}-${idx}`}
                          type="button"
                          onClick={() => toggleIngredient(idx)}
                          className={`w-full text-left px-3 py-2.5 rounded-[14px] border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#E8EFE3]/70 border-[#91A982]/50 text-[#687063]'
                              : 'bg-[#FAFAF6] border-[#E8EFE3] text-[#42483F]'
                          }`}
                        >
                          <span className={`text-[13px] ${checked ? 'line-through' : 'font-medium'}`}>
                            {scaleIngredientLine(line, servings)}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#91A982] text-white'
                                : 'border border-[#C9D4C2] bg-white'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {recipe.steps.length === 0 ? (
                  <p className="text-[12.5px] text-[#7A8375] py-3 text-center">
                    暂未填写文字制作步骤，请结合上方制作过程图文或视频参考制作。
                  </p>
                ) : (
                  recipe.steps.map((step, idx) => {
                    const done = checkedSteps.includes(idx);
                    return (
                      <div
                        key={idx}
                        className={`rounded-[15px] p-3 border transition-colors ${
                          done
                            ? 'bg-[#E8EFE3]/55 border-[#91A982]/50'
                            : 'bg-[#FAFAF6] border-[#E8EFE3]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggleStep(idx)}
                            className={`w-6 h-6 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5 cursor-pointer ${
                              done
                                ? 'bg-[#91A982] text-white'
                                : 'bg-[#E99A68] text-white'
                            }`}
                            aria-label={`标记步骤 ${idx + 1}`}
                          >
                            {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-[13px] leading-relaxed ${
                                done ? 'text-[#687063] line-through' : 'text-[#42483F]'
                              }`}
                            >
                              {step}
                            </p>
                            {!recipe.isLocalDemo && !recipe.videoUrl && (
                              <button
                                type="button"
                                onClick={() => jumpVideoToStep(idx)}
                                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#5B7350] hover:text-[#42483F] cursor-pointer"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>定位视频第 {idx + 1} 步</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </section>

        {/* 小厨贴士 */}
        <section className="bg-[#E8EFE3]/65 rounded-[18px] p-3.5 flex items-start gap-2.5">
          <ChefHat className="w-4.5 h-4.5 text-[#5B7350] shrink-0 mt-0.5" />
          <div>
            <div className="text-[12.5px] font-bold text-[#42483F]">掌饭小贴士</div>
            <p className="text-[12px] text-[#5C6657] leading-relaxed mt-0.5">{recipe.chefTip}</p>
          </div>
        </section>

        {/* 完成学习提示条 */}
        {justCompleted && (
          <div className="bg-[#FDF0EA] border border-[#E99A68]/45 rounded-[18px] p-3 flex items-center gap-2.5 text-[#42483F]">
            <CheckCircle2 className="w-5 h-5 text-[#E99A68] shrink-0" />
            <div className="text-[12px]">
              <div className="font-bold">已记录本次下厨学习！</div>
              <div className="text-[#687063]">本菜谱已提升至食谱广场「最近常做」前列并记入我的打卡。</div>
            </div>
          </div>
        )}

        {/* 底部 CTA：开始学习 */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              if (recipe.steps.length === 0) {
                handleFinishLearning();
              } else {
                setGuidedIndex(0);
                setIsGuidedMode(true);
              }
            }}
            className="w-full py-3 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[14.5px] font-bold shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {recipe.steps.length === 0
                ? justCompleted
                  ? '已打卡记录'
                  : '标记完成学习'
                : justCompleted
                  ? '再次跟学一遍'
                  : '开始学习'}
            </span>
          </button>
        </div>
      </div>

      {/* 分步沉浸跟学弹窗 */}
      <AnimatePresence>
        {isGuidedMode && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGuidedMode(false)}
              className="absolute inset-0 bg-[#42483F]/45 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="relative z-10 w-full max-w-[375px] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 shadow-2xl border border-[#E8EFE3] space-y-3.5"
              role="dialog"
              aria-label="分步跟学模式"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#5B7350] bg-[#E8EFE3] px-3 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    步骤 {guidedIndex + 1} / {recipe.steps.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGuidedMode(false)}
                  className="text-[12px] text-[#8A9185] hover:text-[#42483F] cursor-pointer"
                >
                  收起
                </button>
              </div>

              <div className="bg-white rounded-[18px] p-4 border border-[#E8EFE3] min-h-[120px] flex flex-col justify-between">
                <p className="text-[15px] font-medium text-[#42483F] leading-relaxed">
                  {recipe.steps[guidedIndex]}
                </p>
                <div className="text-[11px] text-[#8A9185] mt-3">
                  当前份量参考：{servings} 人份 · {recipe.title}
                </div>
              </div>

              {guidedIndex === recipe.steps.length - 1 && (
                <input
                  type="text"
                  value={checkInNote}
                  onChange={(e) => setCheckInNote(e.target.value)}
                  placeholder="写一句今天的下厨感受，顺便打个卡（选填）"
                  className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#91A982]"
                />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={guidedIndex === 0}
                  onClick={() => setGuidedIndex((i) => Math.max(0, i - 1))}
                  className="px-4 py-2.5 rounded-full bg-[#E8EFE3] disabled:opacity-45 text-[#42483F] text-[13px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>上一步</span>
                </button>

                {guidedIndex < recipe.steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (!checkedSteps.includes(guidedIndex)) toggleStep(guidedIndex);
                      setGuidedIndex((i) => Math.min(recipe.steps.length - 1, i + 1));
                    }}
                    className="flex-1 py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>完成这步，下一步</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinishLearning}
                    className="flex-1 py-2.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>完成制作并打卡</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
