import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  LocateFixed,
  MapPin,
  MessageCircle,
  PenLine,
  Play,
  Share2,
  Star,
  Store,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CommunityMediaItem, RegionalDishItem } from '../../types/kitchen';

interface RegionalDishDetailPageProps {
  dish: RegionalDishItem;
  isLiked: boolean;
  isFavorited: boolean;
  onBack: () => void;
  onToggleLike: (dishId: string) => void;
  onToggleFavorite: (dishId: string) => void;
  onAddComment: (dishId: string, text: string) => void;
}

function isPlayableVideoAsset(url: string, declaredType: 'image' | 'video'): boolean {
  if (declaredType !== 'video') return false;
  return url.startsWith('blob:') || /\.(mp4|mov|webm|m4v|ogg)(\?|$)/i.test(url);
}

export const RegionalDishDetailPage: React.FC<RegionalDishDetailPageProps> = ({
  dish,
  isLiked,
  isFavorited,
  onBack,
  onToggleLike,
  onToggleFavorite,
  onAddComment,
}) => {
  const [mediaIndex, setMediaIndex] = useState(0);
  const [commentInput, setCommentInput] = useState('');
  const [shareFeedback, setShareFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    manualLink?: string;
  } | null>(null);
  const commentInputRef = useRef<HTMLInputElement | null>(null);
  const commentsSectionRef = useRef<HTMLElement | null>(null);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMediaIndex(0);
    setCommentInput('');
    setShareFeedback(null);
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [dish.id]);

  useEffect(() => {
    if (!shareFeedback || shareFeedback.manualLink) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  const totalComments = (dish.commentsList?.length ?? 0) + dish.comments;

  const tryCopyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}?dish=${encodeURIComponent(dish.id)}`
        : '';
    const shareTitle = `${dish.title} - 掌饭小厨`;
    const shareText = `推荐${dish.city}美食「${dish.title}」：${dish.subtitle}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setShareFeedback({ type: 'success', message: '已调起系统分享面板' });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    const copied = await tryCopyToClipboard(shareUrl);
    if (copied) {
      setShareFeedback({ type: 'success', message: '链接已复制（前端演示分享链接）' });
    } else {
      setShareFeedback({
        type: 'error',
        message: '自动复制失败，请手动复制下方演示链接：',
        manualLink: shareUrl,
      });
    }
  };

  const handleFocusComment = () => {
    commentsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => commentInputRef.current?.focus(), 180);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    onAddComment(dish.id, commentInput.trim());
    setCommentInput('');
  };

  const mediaList: CommunityMediaItem[] =
    dish.mediaGallery && dish.mediaGallery.length > 0
      ? dish.mediaGallery
      : [
          ...(dish.videoUrl
            ? [
                {
                  id: `${dish.id}-video`,
                  type: 'video' as const,
                  url: dish.videoUrl,
                  name: `${dish.title}视频`,
                },
              ]
            : []),
          ...(dish.image && (!dish.videoUrl || dish.image !== dish.videoUrl)
            ? [
                {
                  id: `${dish.id}-cover`,
                  type: 'image' as const,
                  url: dish.image,
                  name: dish.title,
                },
              ]
            : []),
        ];

  const safeIdx = mediaList.length > 0 ? Math.min(mediaIndex, mediaList.length - 1) : 0;
  const activeMedia = mediaList[safeIdx];

  const primaryStore = dish.restaurants[0];
  const storeName = dish.merchant || primaryStore?.name || dish.recommenderName;
  const coords = dish.locationCoords || primaryStore?.mockLatLng;
  const hasRecipe =
    dish.hasRecipe !== undefined
      ? dish.hasRecipe
      : Boolean(dish.canCookAtHome && dish.linkedRecipeId);

  return (
    <div
      className="flex flex-col h-full bg-[#FAFAF6]"
      aria-label={`菜品详情：${dish.title}`}
    >
      {/* 顶部栏：参考社区作品详情页结构 */}
      <header className="shrink-0 px-3.5 py-2.5 bg-[#FAFAF6] border-b border-[#E8EFE3] flex items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回"
            className="w-8 h-8 rounded-full bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#F7EFE8] text-[#A45D41] text-[13px] font-bold flex items-center justify-center shrink-0">
              {storeName.slice(0, 1)}
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                {storeName}
              </div>
              <div className="text-[10.5px] text-[#8A9185] truncate">
                {dish.city} ·{' '}
                {dish.recommenderType === 'merchant' ? '商家推荐' : dish.recommenderName}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleShare}
          aria-label="分享"
          className="w-8 h-8 rounded-full bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
        >
          <Share2 className="w-4 h-4 text-[#5B7350]" />
        </button>
      </header>

      {/* 主体纵向滚动区域（参考社区作品详情页：原图/原视频自适应比例完整展示） */}
      <div ref={bodyScrollRef} className="flex-1 overflow-y-auto no-scrollbar">
        {activeMedia && (
          <div className="bg-[#F2F5EE] relative">
            {isPlayableVideoAsset(activeMedia.url, activeMedia.type) ? (
              <video
                key={activeMedia.id}
                src={activeMedia.url}
                controls
                playsInline
                preload="metadata"
                className="w-full h-auto block max-w-full bg-black"
              />
            ) : (
              <div className="relative w-full">
                <img
                  src={activeMedia.url}
                  alt={activeMedia.name || dish.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-contain max-w-full"
                />
              </div>
            )}

            {mediaList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setMediaIndex((i) => (i - 1 + mediaList.length) % mediaList.length)
                  }
                  aria-label="上一项素材"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMediaIndex((i) => (i + 1) % mediaList.length)}
                  aria-label="下一项素材"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/55 text-white text-[11px] font-medium tabular-nums">
                  {safeIdx + 1}/{mediaList.length}
                </span>
              </>
            )}
          </div>
        )}

        {mediaList.length > 1 && (
          <div className="px-4 py-2.5 bg-white border-b border-[#E8EFE3] flex items-center gap-2 overflow-x-auto no-scrollbar">
            {mediaList.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMediaIndex(idx)}
                aria-label={`切换到第 ${idx + 1} 项素材`}
                className={`relative w-13 h-13 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer transition-all ${
                  idx === safeIdx
                    ? 'border-[#91A982] opacity-100 scale-[1.02]'
                    : 'border-transparent opacity-65 hover:opacity-90'
                }`}
              >
                {isPlayableVideoAsset(item.url, item.type) ? (
                  <video
                    src={item.url}
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover bg-black"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                {item.type === 'video' && (
                  <Play className="w-3.5 h-3.5 text-white fill-current absolute bottom-1 right-1 drop-shadow" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* 菜品名称、店铺与位置信息、制作方法状态 */}
        <div className="px-4 py-4 space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11.5px] text-[#A45D41] bg-[#F7EFE8] px-2.5 py-0.5 rounded-full font-medium">
                <Store className="w-3 h-3" />
                <span>
                  {dish.recommenderType === 'merchant' ? '商家推荐菜品' : dish.recommenderName}
                </span>
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11.5px] px-2.5 py-0.5 rounded-full font-medium ${
                  hasRecipe
                    ? 'bg-[#E8EFE3] text-[#5B7350]'
                    : 'bg-[#FAFAF6] border border-[#E8EFE3] text-[#7A8375]'
                }`}
              >
                <ChefHat className="w-3 h-3" />
                <span>{hasRecipe ? '已附制作方法' : '暂无制作方法'}</span>
              </span>
            </div>

            <h1 className="text-[19px] font-bold text-[#42483F] leading-snug">
              {dish.title}
            </h1>
            <p className="text-[13.5px] text-[#4C5548] leading-relaxed">
              {dish.subtitle}
            </p>
            {dish.recommendationReason && (
              <p className="text-[12.5px] text-[#6D875E] leading-relaxed">
                推荐理由：{dish.recommendationReason}
              </p>
            )}
          </div>

          {/* 店铺名称与地理位置卡片 */}
          <section className="bg-white rounded-[18px] p-3.5 border border-[#E8EFE3] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[13.5px] font-bold text-[#42483F] flex items-center gap-1.5 min-w-0">
                <Store className="w-4 h-4 text-[#A45D41] shrink-0" />
                <span className="truncate">推荐店铺：{storeName}</span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] text-[#687063] shrink-0">
                {dish.city}
              </span>
            </div>

            <div className="bg-[#FAFAF6] rounded-[13px] px-3 py-2.5 space-y-1 text-[12px] text-[#5C6657]">
              {coords ? (
                <div className="flex items-start gap-1.5">
                  <LocateFixed className="w-3.5 h-3.5 text-[#5B7350] shrink-0 mt-0.5" />
                  <span className="tabular-nums leading-relaxed">
                    店铺位置（浏览器定位）：纬度 {coords.lat.toFixed(4)}，经度{' '}
                    {coords.lng.toFixed(4)}
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#5B7350] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    {primaryStore?.address || `${dish.city}本地推荐门店`}
                  </span>
                </div>
              )}
              {primaryStore?.branch && (
                <div className="text-[11px] text-[#8A9185] pl-5">
                  门店信息：{primaryStore.branch}
                  {primaryStore.avgPrice ? ` · ${primaryStore.avgPrice}` : ''}
                </div>
              )}
            </div>
          </section>

          {/* 制作方法状态预览卡 */}
          <section
            className={`rounded-[18px] p-3.5 border space-y-1.5 ${
              hasRecipe
                ? 'bg-[#E8EFE3]/65 border-[#91A982]/40'
                : 'bg-[#F7EFE8]/70 border-[#E99A68]/35'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#42483F]">
              <ChefHat className="w-4 h-4 text-[#5B7350]" />
              <span>{hasRecipe ? '这道菜已关联家庭制作方法' : '这道菜暂未上传制作方法'}</span>
            </div>
            <p className="text-[12px] text-[#687063] leading-relaxed">
              {hasRecipe
                ? `已绑定食材与制作教学资料${
                    dish.recipeMediaGallery && dish.recipeMediaGallery.length > 0
                      ? `（含 ${dish.recipeMediaGallery.length} 项制作过程图文/视频）`
                      : ''
                  }，返回「吃点啥」卡片点击「自己做」即可进入学习制作。`
                : '推荐者仅分享了门店菜品推荐，未附带制作步骤与食材配方。'}
            </p>
          </section>

          {dish.isLocalDemo && (
            <p className="text-[11px] text-[#8A9185]">
              说明：本地上传的图片与视频仅在当前浏览器会话内有效，刷新页面后不保证保留。
            </p>
          )}

          {/* 评论列表（输入框已固定到底部操作栏，浏览到任意位置都能随时输入评论） */}
          <section
            ref={commentsSectionRef}
            aria-label="菜品评论区"
            className="pt-3 border-t border-[#E8EFE3] space-y-3"
          >
            <div className="text-[13.5px] font-bold text-[#42483F] flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-[#91A982]" />
              <span>全部评论（{totalComments}）</span>
            </div>

            {(dish.commentsList ?? []).length === 0 ? (
              <div className="bg-white rounded-[16px] p-4 text-center border border-[#E8EFE3] text-[12px] text-[#8A9185]">
                还没有厨友评论，在下方说点什么吧～
              </div>
            ) : (
              <div className="space-y-2">
                {(dish.commentsList ?? []).map((cm) => (
                  <div
                    key={cm.id}
                    className="bg-white rounded-[14px] px-3 py-2.5 border border-[#E8EFE3] text-[12.5px] space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#8A9185]">
                      <span className="font-bold text-[#42483F]">{cm.author}</span>
                      <span>{cm.timeAgo}</span>
                    </div>
                    <p className="text-[#5C6657] leading-relaxed">{cm.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* 分享反馈提示条（不遮挡底部操作栏） */}
      <AnimatePresence>
        {shareFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className={`shrink-0 mx-3.5 mb-2 rounded-[14px] px-3 py-2 border text-[12px] flex flex-col gap-1.5 ${
              shareFeedback.type === 'success'
                ? 'bg-[#E8EFE3] border-[#91A982] text-[#42483F]'
                : 'bg-[#FDF0EA] border-[#E99A68] text-[#A45D41]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                {shareFeedback.type === 'success' ? (
                  <Check className="w-3.5 h-3.5 text-[#5B7350]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{shareFeedback.message}</span>
              </span>
              <button
                type="button"
                onClick={() => setShareFeedback(null)}
                aria-label="关闭分享提示"
                className="w-5 h-5 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            {shareFeedback.manualLink && (
              <input
                type="text"
                readOnly
                value={shareFeedback.manualLink}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full bg-white border border-[#E99A68]/50 rounded-lg px-2 py-1 text-[11px] text-[#42483F] select-all"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 底部固定操作栏：评论输入 | 点赞 | 收藏 | 评论 */}
      <footer className="shrink-0 px-3 py-2 bg-[#FAFAF6] border-t border-[#E8EFE3] flex items-center gap-2.5">
        <form
          onSubmit={handleSubmitComment}
          className="flex-1 min-w-0 flex items-center gap-1.5 bg-[#F2F5EE] border border-[#E8EFE3] rounded-full pl-3 pr-1.5 py-1.5"
        >
          <PenLine className="w-3.5 h-3.5 text-[#8A9185] shrink-0" />
          <input
            ref={commentInputRef}
            type="text"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            placeholder="说点什么..."
            className="flex-1 min-w-0 bg-transparent text-[12.5px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none"
          />
          <button
            type="submit"
            className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer shrink-0 transition-colors ${
              commentInput.trim()
                ? 'bg-[#91A982] hover:bg-[#829b72] text-white'
                : 'bg-white/85 text-[#7A8375]'
            }`}
          >
            发送
          </button>
        </form>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleLike(dish.id)}
            aria-label="点赞菜品"
            className={`inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer transition-colors ${
              isLiked ? 'text-[#E99A68]' : 'text-[#42483F]'
            }`}
          >
            <Heart className="w-4.5 h-4.5" fill={isLiked ? 'currentColor' : 'none'} />
            <span className="tabular-nums">{dish.likes + (isLiked ? 1 : 0)}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(dish.id)}
            aria-label="收藏菜品"
            className={`inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer transition-colors ${
              isFavorited ? 'text-[#5B7350]' : 'text-[#42483F]'
            }`}
          >
            <Star className="w-4.5 h-4.5" fill={isFavorited ? 'currentColor' : 'none'} />
            <span className="tabular-nums">{dish.favorites + (isFavorited ? 1 : 0)}</span>
          </button>

          <button
            type="button"
            onClick={handleFocusComment}
            aria-label="跳至评论输入"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#42483F] cursor-pointer transition-colors"
          >
            <MessageCircle className="w-4.5 h-4.5" />
            <span className="tabular-nums">{totalComments}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
