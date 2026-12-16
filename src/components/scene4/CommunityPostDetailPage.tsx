import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe,
  Heart,
  Lock,
  MessageCircle,
  MoreHorizontal,
  PenLine,
  Play,
  Share2,
  Star,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  ChallengeItem,
  CommunityMediaItem,
  CommunityPost,
  PostVisibility,
} from '../../types/kitchen';

interface CommunityPostDetailPageProps {
  post: CommunityPost;
  challenges: ChallengeItem[];
  joinedChallengeIds: string[];
  isLiked: boolean;
  isFavorited: boolean;
  onClose: () => void;
  onToggleLike: (postId: string) => void;
  onToggleFavorite: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onOpenChallenge: (challengeId: string) => void;
  onOpenOwnProfile?: () => void;
  onOpenCreatorProfile?: (authorName: string) => void;
  onChangeVisibility?: (postId: string, visibility: PostVisibility) => void;
  onDeletePost?: (postId: string) => void;
}

type ConfirmActionType = 'make-private' | 'make-public' | 'delete' | null;

function isPlayableVideoAsset(url: string, declaredType: 'image' | 'video'): boolean {
  if (declaredType !== 'video') return false;
  return url.startsWith('blob:') || /\.(mp4|mov|webm|m4v|ogg)(\?|$)/i.test(url);
}

export const CommunityPostDetailPage: React.FC<CommunityPostDetailPageProps> = ({
  post,
  challenges,
  joinedChallengeIds,
  isLiked,
  isFavorited,
  onClose,
  onToggleLike,
  onToggleFavorite,
  onAddComment,
  onOpenChallenge,
  onOpenOwnProfile,
  onOpenCreatorProfile,
  onChangeVisibility,
  onDeletePost,
}) => {
  const [mediaIndex, setMediaIndex] = useState(0);
  const [commentInput, setCommentInput] = useState('');
  const [isManageMenuOpen, setIsManageMenuOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmActionType>(null);
  const [showAuthorCard, setShowAuthorCard] = useState(false);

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
    setIsManageMenuOpen(false);
    setConfirmAction(null);
    setShareFeedback(null);
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [post.id]);

  useEffect(() => {
    if (!shareFeedback || shareFeedback.manualLink) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  const isOwnPost = Boolean(post.isMyWork);
  const isPrivate = post.visibility === 'private';
  const linkedChallenge = post.challengeId
    ? challenges.find((c) => c.id === post.challengeId) ?? null
    : null;
  const totalComments = (post.commentsList?.length ?? 0) + post.comments;

  const mediaList: CommunityMediaItem[] =
    post.mediaItems && post.mediaItems.length > 0
      ? post.mediaItems
      : [
          {
            id: `${post.id}-cover`,
            type: post.mediaType === 'video' ? 'video' : 'image',
            url: post.image,
            name: post.title,
          },
        ];

  const safeIdx = Math.min(mediaIndex, mediaList.length - 1);
  const activeMedia = mediaList[safeIdx];

  const buildShareLink = () => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}${window.location.pathname}?post=${encodeURIComponent(post.id)}`;
  };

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
    const shareUrl = buildShareLink();
    const summary = post.content.trim().slice(0, 72) + (post.content.trim().length > 72 ? '...' : '');
    const shareTitle = `${post.title} - 掌饭小厨`;
    const shareText = `${post.user}分享了美食作品「${post.title}」：${summary}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setShareFeedback({
          type: 'success',
          message: '已调起系统分享面板',
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // 原生分享在受限环境中不可用时，降级至链接复制
      }
    }

    const copied = await tryCopyToClipboard(shareUrl);
    if (copied) {
      setShareFeedback({
        type: 'success',
        message: '分享链接已复制',
      });
    } else {
      setShareFeedback({
        type: 'error',
        message: '自动复制失败，请手动复制下方链接：',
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
    onAddComment(post.id, commentInput.trim());
    setCommentInput('');
  };

  const touchStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    isInteractive: boolean;
  } | null>(null);

  const handleAuthorClick = () => {
    if (isOwnPost && onOpenOwnProfile) {
      onClose();
      onOpenOwnProfile();
      return;
    }
    if (onOpenCreatorProfile) {
      onOpenCreatorProfile(post.user);
      return;
    }
    setShowAuthorCard(true);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    const isInteractive = Boolean(
      target?.closest('input, textarea, button, video, audio, select, a, [data-interactive="true"]')
    );
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
      isInteractive,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const elapsed = Date.now() - touchStartRef.current.time;
    const wasInteractive = touchStartRef.current.isInteractive;
    touchStartRef.current = null;

    if (wasInteractive) return;

    // 识别左滑手势：水平位移向左大于 50px，且水平位移明显大于垂直位移，并在 600ms 内完成
    if (deltaX < -50 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5 && elapsed < 600) {
      // 若有多张图片且非最后一张，优先供用户横向浏览轮播
      if (mediaList.length > 1 && safeIdx < mediaList.length - 1) {
        return;
      }
      handleAuthorClick();
    }
  };

  const handleConfirmAction = () => {
    if (confirmAction === 'make-private' && onChangeVisibility) {
      onChangeVisibility(post.id, 'private');
      setConfirmAction(null);
      setIsManageMenuOpen(false);
    } else if (confirmAction === 'make-public' && onChangeVisibility) {
      onChangeVisibility(post.id, 'public');
      setConfirmAction(null);
      setIsManageMenuOpen(false);
    } else if (confirmAction === 'delete' && onDeletePost) {
      setConfirmAction(null);
      setIsManageMenuOpen(false);
      onDeletePost(post.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-label={`帖子详情：${post.title}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 bg-[#FAFAF6] flex flex-col"
    >
      {/* 顶部栏：返回 + 作者信息 + 仅本人可见的作品管理入口 */}
      <header className="shrink-0 px-3.5 py-2.5 bg-[#FAFAF6] border-b border-[#E8EFE3] flex items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-8 h-8 rounded-full bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleAuthorClick}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer group"
          >
            <span className="w-8 h-8 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[13px] font-bold flex items-center justify-center shrink-0">
              {post.user.slice(0, 1)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-bold text-[#42483F] truncate group-hover:text-[#5B7350]">
                  {post.user}
                </span>
                {isPrivate && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#FDF0EA] border border-[#E99A68]/45 text-[#A45D41] text-[9.5px] font-semibold shrink-0">
                    <Lock className="w-2.5 h-2.5" />
                    <span>仅自己可见</span>
                  </span>
                )}
              </div>
              <div className="text-[10.5px] text-[#8A9185] truncate">
                {post.city} · {post.timeAgo}
              </div>
            </div>
          </button>
        </div>

        {/* 右上角：作者主页入口 + 作者管理入口 + 分享按钮 */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* 右上角作者入口（方式一：展示头像与昵称，点击直达创作者主页） */}
          <button
            type="button"
            onClick={handleAuthorClick}
            aria-label={`进入作者 ${post.user} 的个人主页`}
            className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-white hover:bg-[#E8EFE3] border border-[#E8EFE3] text-[#42483F] cursor-pointer transition-colors shrink-0 shadow-2xs group"
          >
            <span className="w-5 h-5 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[10.5px] font-bold flex items-center justify-center shrink-0">
              {post.user.slice(0, 1)}
            </span>
            <span className="text-[11.5px] font-semibold truncate max-w-[64px] sm:max-w-[88px] group-hover:text-[#5B7350]">
              {post.user}
            </span>
            <ChevronRight className="w-3 h-3 text-[#8A9185] shrink-0" />
          </button>

          {isOwnPost && (onChangeVisibility || onDeletePost) && (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsManageMenuOpen((v) => !v)}
                aria-label="管理作品"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] text-[11.5px] font-semibold cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
                <span>更多</span>
              </button>

              <AnimatePresence>
                {isManageMenuOpen && (
                  <>
                    <div
                      onClick={() => setIsManageMenuOpen(false)}
                      className="fixed inset-0 z-20"
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 top-10 z-30 w-40 bg-white rounded-[16px] border border-[#E8EFE3] shadow-[0_12px_28px_rgba(66,72,63,0.16)] py-1.5 overflow-hidden"
                      role="menu"
                      aria-label="作品管理操作"
                    >
                      {onChangeVisibility && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsManageMenuOpen(false);
                            setConfirmAction(isPrivate ? 'make-public' : 'make-private');
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#42483F] hover:bg-[#FAFAF6] flex items-center gap-2 cursor-pointer"
                        >
                          {isPrivate ? (
                            <>
                              <Globe className="w-4 h-4 text-[#5B7350]" />
                              <span>恢复公开</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4 text-[#D88246]" />
                              <span>设为私密</span>
                            </>
                          )}
                        </button>
                      )}

                      {onDeletePost && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsManageMenuOpen(false);
                            setConfirmAction('delete');
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#C8643B] hover:bg-[#FDF0EA]/60 flex items-center gap-2 cursor-pointer border-t border-[#FAFAF6]"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>删除作品</span>
                        </button>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            type="button"
            onClick={handleShare}
            aria-label="分享"
            className="w-8 h-8 rounded-full bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#5B7350]" />
          </button>
        </div>
      </header>

      {/* 主体纵向滚动区域（原图/原视频按原始宽高比自适应完整展示） */}
      <div ref={bodyScrollRef} className="flex-1 overflow-y-auto no-scrollbar">
        {/* 媒体展示区：自适应原图/原视频比例，绝不裁切、绝不固定宽高比 */}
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
                alt={activeMedia.name || post.title}
                referrerPolicy="no-referrer"
                className="w-full h-auto block object-contain max-w-full"
              />
              {post.mediaType === 'video' && activeMedia.type === 'video' && (
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] inline-flex items-center gap-1">
                  <Play className="w-3 h-3 fill-current" />
                  <span>视频动态封面</span>
                </span>
              )}
            </div>
          )}

          {/* 多图/多视频切换控件 */}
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

        {/* 多素材缩略图切换条 */}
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

        {/* 帖子正文与互动区 */}
        <div className="px-4 py-4 space-y-4">
          {isPrivate && (
            <div className="rounded-[14px] bg-[#FDF0EA] border border-[#E99A68]/45 px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] text-[#A45D41]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>当前作品已设为私密 · 仅自己可见</span>
              </span>
              {isOwnPost && onChangeVisibility && (
                <button
                  type="button"
                  onClick={() => setConfirmAction('make-public')}
                  className="px-2 py-0.5 rounded-full bg-white text-[#42483F] font-semibold shrink-0 cursor-pointer"
                >
                  恢复公开
                </button>
              )}
            </div>
          )}

          {/* 标题、话题与描述 */}
          <div className="space-y-2">
            {post.topicTag && (
              <div className="flex flex-wrap gap-1.5">
                {post.topicTag
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="inline-block text-[11.5px] text-[#5B7350] bg-[#E8EFE3] px-2.5 py-0.5 rounded-full font-medium"
                    >
                      {tag}
                    </span>
                  ))}
              </div>
            )}

            <h1 className="text-[18px] font-bold text-[#42483F] leading-snug">{post.title}</h1>
            <p className="text-[14px] text-[#4C5548] leading-relaxed whitespace-pre-wrap">
              {post.content}
            </p>
          </div>

          {/* 挑战双向关联入口 */}
          {linkedChallenge && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChallenge(linkedChallenge.id);
              }}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[16px] bg-[#E8EFE3]/80 hover:bg-[#dce7d5] border border-[#91A982]/35 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4 text-[#D88246]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#687063]">参与挑战</div>
                  <div className="text-[13.5px] font-bold text-[#42483F] truncate group-hover:text-[#5B7350]">
                    {linkedChallenge.title}
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#5B7350] shrink-0">
                <span>
                  {joinedChallengeIds.includes(linkedChallenge.id) ? '已参加 · 查看' : '去看看'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          )}

          {/* 评论列表（输入框已固定到底部操作栏，浏览到任意位置都能随时输入评论） */}
          <section
            ref={commentsSectionRef}
            aria-label="社区评论区"
            className="pt-3 border-t border-[#E8EFE3] space-y-3"
          >
            <div className="text-[13.5px] font-bold text-[#42483F] flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-[#91A982]" />
              <span>全部评论（{totalComments}）</span>
            </div>

            {(post.commentsList ?? []).length === 0 ? (
              <div className="bg-white rounded-[16px] p-4 text-center border border-[#E8EFE3] text-[12px] text-[#8A9185]">
                还没有厨友评论，在下方说点什么吧～
              </div>
            ) : (
              <div className="space-y-2">
                {(post.commentsList ?? []).map((cm) => (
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
            onClick={() => onToggleLike(post.id)}
            aria-label="点赞"
            className={`inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer transition-colors ${
              isLiked ? 'text-[#E99A68]' : 'text-[#42483F]'
            }`}
          >
            <Heart className="w-4.5 h-4.5" fill={isLiked ? 'currentColor' : 'none'} />
            <span className="tabular-nums">{post.likes + (isLiked ? 1 : 0)}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(post.id)}
            aria-label="收藏"
            className={`inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer transition-colors ${
              isFavorited ? 'text-[#5B7350]' : 'text-[#42483F]'
            }`}
          >
            <Star className="w-4.5 h-4.5" fill={isFavorited ? 'currentColor' : 'none'} />
            <span>{isFavorited ? '已收藏' : '收藏'}</span>
          </button>

          <button
            type="button"
            onClick={handleFocusComment}
            aria-label="评论"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#42483F] cursor-pointer transition-colors"
          >
            <MessageCircle className="w-4.5 h-4.5" />
            <span className="tabular-nums">{totalComments}</span>
          </button>
        </div>
      </footer>

      {/* 作品管理二次确认弹窗（设为私密 / 恢复公开 / 删除作品） */}
      <AnimatePresence>
        {confirmAction && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmAction(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              role="alertdialog"
              aria-label="作品状态确认"
              className="relative z-10 w-full max-w-[310px] bg-[#FAFAF6] rounded-[22px] p-4 border border-[#E8EFE3] shadow-2xl space-y-3 text-center"
            >
              <h3 className="text-[15.5px] font-bold text-[#42483F]">
                {confirmAction === 'make-private'
                  ? '确定设为私密吗？'
                  : confirmAction === 'make-public'
                    ? '确定恢复公开吗？'
                    : '确认永久删除该作品？'}
              </h3>
              <p className="text-[12px] text-[#687063] leading-relaxed">
                {confirmAction === 'make-private'
                  ? '设为私密后，其他用户将无法在社区公开列表中看到此作品；您仍可在「我的 -> 作品」中查看或随时恢复公开。'
                  : confirmAction === 'make-public'
                    ? '恢复公开后，作品将重新展示在社区公开列表中，原有获赞、收藏、评论及挑战关联数据均保留不变。'
                    : '删除后无法恢复，该作品将从个人主页「我的作品」与社区列表中同步永久移除。'}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="flex-1 py-2 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12.5px] font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAction}
                  className={`flex-1 py-2 rounded-full text-[12.5px] font-bold cursor-pointer ${
                    confirmAction === 'delete'
                      ? 'bg-[#C8643B] text-white'
                      : confirmAction === 'make-private'
                        ? 'bg-[#E99A68] text-[#42483F]'
                        : 'bg-[#91A982] text-white'
                  }`}
                >
                  {confirmAction === 'delete'
                    ? '确认删除'
                    : confirmAction === 'make-private'
                      ? '确认设为私密'
                      : '确认恢复公开'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 其他作者信息轻量卡片 */}
      <AnimatePresence>
        {showAuthorCard && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthorCard(false)}
              className="absolute inset-0 bg-[#42483F]/30 backdrop-blur-[1.5px]"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative z-10 w-full max-w-[290px] bg-[#FAFAF6] rounded-[22px] p-4 border border-[#E8EFE3] shadow-2xl space-y-3 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[18px] font-bold mx-auto flex items-center justify-center">
                {post.user.slice(0, 1)}
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#42483F]">{post.user}</div>
                <div className="text-[11.5px] text-[#8A9185] mt-0.5">
                  常驻 {post.city} · 热爱分享家常烟火气
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthorCard(false)}
                className="w-full py-2 rounded-full bg-[#91A982] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                关闭
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
