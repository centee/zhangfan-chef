import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Heart,
  Layers,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Share2,
  Store,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { CommunityPost } from '../../types/kitchen';
import {
  type CreatorProfileData,
  resolveCreatorProfile,
} from '../../utils/creatorProfiles';

interface CreatorProfilePageProps {
  authorName: string;
  allPosts: CommunityPost[];
  isFollowed: boolean;
  isMe?: boolean;
  onToggleFollow: (authorName: string) => void;
  onClose: () => void;
  onSelectPost: (postId: string) => void;
}

export const CreatorProfilePage: React.FC<CreatorProfilePageProps> = ({
  authorName,
  allPosts,
  isFollowed,
  isMe = false,
  onToggleFollow,
  onClose,
  onSelectPost,
}) => {
  const [activeTab, setActiveTab] = useState<'works' | 'showcase'>('works');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [copyToast, setCopyToast] = useState<string | null>(null);

  // 获取该作者公开发表的所有作品（严格隔离其他作者与私密作品）
  const authorWorks = useMemo(() => {
    return allPosts.filter(
      (p) => p.user === authorName && p.visibility !== 'private'
    );
  }, [allPosts, authorName]);

  // 解析该作者完整个人资料
  const profile: CreatorProfileData = useMemo(() => {
    return resolveCreatorProfile(authorName, '掌饭小厨', authorWorks);
  }, [authorName, authorWorks]);

  // 计算作者作品总获赞量（基础获赞 + 真实帖子获赞累加）
  const totalLikes = useMemo(() => {
    const postLikesSum = authorWorks.reduce((acc, p) => acc + (p.likes || 0), 0);
    return profile.baseLikes + postLikesSum;
  }, [authorWorks, profile.baseLikes]);

  // 粉丝数随关注状态实时联动
  const currentFansCount = profile.baseFansCount + (isFollowed ? 1 : 0);

  // 搜索过滤作品
  const displayedWorks = useMemo(() => {
    if (!searchQuery.trim()) return authorWorks;
    const q = searchQuery.trim().toLowerCase();
    return authorWorks.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        (p.topicTag || '').toLowerCase().includes(q)
    );
  }, [authorWorks, searchQuery]);

  const handleCopyKitchenId = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.kitchenId);
      }
      setCopyToast('已复制小厨号');
    } catch {
      setCopyToast(`小厨号：${profile.kitchenId}`);
    }
    window.setTimeout(() => setCopyToast(null), 2000);
  };

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0.9 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0.9 }}
      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-label={`${authorName}的创作者主页`}
      className="fixed inset-0 z-[60] bg-[#FAFAF6] flex flex-col overflow-hidden"
    >
      {/* 顶部悬浮导航栏（参考抖音个人主页顶层返回 + 搜索 + 更多） */}
      <header className="absolute top-0 left-0 right-0 z-20 px-3.5 pt-3 pb-2 flex items-center justify-between pointer-events-none">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回上一页"
          className="pointer-events-auto w-8 h-8 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-md text-white flex items-center justify-center cursor-pointer transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSearchOpen((v) => !v)}
            aria-label="搜索作者作品"
            className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-md text-white flex items-center justify-center cursor-pointer transition-colors shadow-sm"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCopyKitchenId}
            aria-label="分享作者名片"
            className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-md text-white flex items-center justify-center cursor-pointer transition-colors shadow-sm"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 复制轻提示 Toast */}
      {copyToast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#42483F]/90 text-white text-[12px] font-medium shadow-md backdrop-blur-xs">
          {copyToast}
        </div>
      )}

      {/* 主滑动区域 */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {/* 顶部封面图背景（参考截图中的通顶大封面） */}
        <div className="relative h-44 sm:h-48 w-full bg-[#E8EFE3] overflow-hidden">
          <img
            src={profile.coverImage}
            alt={`${authorName}的主页封面`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-[#FAFAF6]" />
        </div>

        {/* 创作者信息卡片区域 */}
        <div className="relative -mt-14 px-4 pb-4 space-y-3.5">
          {/* 头像 + 基础信息 */}
          <div className="flex items-end justify-between gap-3">
            {/* 大尺寸圆形头像（参考截图中左侧大头像带白边） */}
            <div className="relative shrink-0">
              <div
                className="w-20 h-20 rounded-full border-[3px] border-white shadow-[0_4px_16px_rgba(66,72,63,0.18)] flex items-center justify-center overflow-hidden font-bold text-[24px]"
                style={{
                  backgroundColor: profile.avatarBg,
                  color: profile.avatarColor,
                }}
              >
                {profile.avatarImage ? (
                  <img
                    src={profile.avatarImage}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profile.avatarText
                )}
              </div>
            </div>

            {/* 关注按钮 / 自身状态 */}
            <div className="flex items-center gap-2 pb-1">
              {isMe ? (
                <div className="px-4 py-1.5 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[12.5px] font-semibold border border-[#D3DEC9]">
                  这是你的创作者主页
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(authorName)}
                    className={`px-5 py-2 rounded-full text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] shadow-sm ${
                      isFollowed
                        ? 'bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350] border border-[#D3DEC9]'
                        : 'bg-[#5B7350] hover:bg-[#4E6444] text-white'
                    }`}
                  >
                    {isFollowed ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已关注</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>关注</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyKitchenId}
                    aria-label="复制作者号"
                    className="w-8 h-8 rounded-full bg-white hover:bg-[#E8EFE3] border border-[#E8EFE3] text-[#5C6657] flex items-center justify-center cursor-pointer transition-colors shadow-2xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 昵称 + 小厨号 */}
          <div>
            <h1 className="text-[20px] font-bold text-[#42483F] leading-tight">
              {profile.name}
            </h1>
            <div className="flex items-center gap-2 mt-1 text-[11.5px] text-[#7A8375]">
              <span className="font-mono">小厨号：{profile.kitchenId}</span>
              <button
                type="button"
                onClick={handleCopyKitchenId}
                aria-label="复制小厨号"
                className="p-0.5 text-[#5B7350] hover:text-[#42483F] cursor-pointer"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* 获赞 · 关注 · 粉丝 统计数据横栏（参考截图数据栏） */}
          <div className="flex items-center gap-5 pt-0.5 text-[#42483F]">
            <div className="flex items-baseline gap-1">
              <span className="text-[17px] font-bold tabular-nums">
                {totalLikes}
              </span>
              <span className="text-[11.5px] text-[#8A9185]">获赞</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-[17px] font-bold tabular-nums">
                {profile.followingCount}
              </span>
              <span className="text-[11.5px] text-[#8A9185]">关注</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-[17px] font-bold tabular-nums text-[#5B7350]">
                {currentFansCount}
              </span>
              <span className="text-[11.5px] text-[#8A9185]">粉丝</span>
            </div>
          </div>

          {/* 个性签名 / 简介 */}
          <p className="text-[12.5px] text-[#5C6657] leading-relaxed">
            {profile.bio}
          </p>

          {/* 身份标签 / 属性徽章 */}
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            {profile.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-full bg-white/90 border border-[#E8EFE3] text-[11px] font-medium text-[#687063] shadow-2xs"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* 创作者商品橱窗卡片（参考截图中的商品橱窗入口） */}
          {profile.showcaseItem && (
            <div
              onClick={() => setActiveTab('showcase')}
              className="bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] shadow-[0_2px_8px_rgba(66,72,63,0.03)] flex items-center justify-between cursor-pointer hover:border-[#91A982]/60 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#FDF0EA] text-[#E99A68] flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-[#42483F] truncate">
                    {profile.showcaseItem.title}
                  </div>
                  <div className="text-[11px] text-[#8A9185] truncate">
                    {profile.showcaseItem.desc} · {profile.showcaseItem.count} 件好物
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8A9185] shrink-0" />
            </div>
          )}
        </div>

        {/* 标签栏（作品 / 橱窗） */}
        <div className="sticky top-0 z-10 bg-[#FAFAF6] border-b border-[#E8EFE3] px-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('works')}
              className={`py-3 text-[14px] font-bold relative cursor-pointer transition-colors ${
                activeTab === 'works'
                  ? 'text-[#42483F]'
                  : 'text-[#8A9185] hover:text-[#5C6657]'
              }`}
            >
              <span>作品 {authorWorks.length}</span>
              {activeTab === 'works' && (
                <motion.div
                  layoutId="creator-tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#5B7350] rounded-full"
                />
              )}
            </button>

            {profile.showcaseItem && (
              <button
                type="button"
                onClick={() => setActiveTab('showcase')}
                className={`py-3 text-[14px] font-bold relative cursor-pointer transition-colors ${
                  activeTab === 'showcase'
                    ? 'text-[#42483F]'
                    : 'text-[#8A9185] hover:text-[#5C6657]'
                }`}
              >
                <span>橱窗 {profile.showcaseItem.count}</span>
                {activeTab === 'showcase' && (
                  <motion.div
                    layoutId="creator-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#5B7350] rounded-full"
                  />
                )}
              </button>
            )}
          </div>

          <div className="text-[11px] text-[#8A9185]">
            共 {authorWorks.length} 篇公开创作
          </div>
        </div>

        {/* 搜索框展开 */}
        {isSearchOpen && (
          <div className="px-4 py-2 bg-white border-b border-[#E8EFE3]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`搜索 ${authorName} 的作品...`}
              className="w-full px-3 py-1.5 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] text-[12.5px] text-[#42483F] placeholder-[#8A9185] outline-none focus:border-[#5B7350]"
            />
          </div>
        )}

        {/* 标签内容展示区 */}
        <div className="p-2 sm:p-3">
          {activeTab === 'works' ? (
            displayedWorks.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-[#E8EFE3] text-[#5B7350] flex items-center justify-center mx-auto text-xl">
                  🍳
                </div>
                <div className="text-[13.5px] font-semibold text-[#42483F]">
                  {searchQuery ? '未找到相关作品' : '该作者暂无公开发表的作品'}
                </div>
                <p className="text-[11.5px] text-[#8A9185]">
                  {searchQuery ? '换个关键词试试吧' : '稍后再来看看这位小厨的最新美味吧～'}
                </p>
              </div>
            ) : (
              /* 作品卡片网格布局（参考截图中的 3 列网格，整齐、有质感） */
              <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
                {displayedWorks.map((work) => {
                  const coverMedia = work.mediaItems?.[0];
                  const isVideo =
                    coverMedia?.type === 'video' ||
                    (work.mediaType === 'video' && work.image.startsWith('blob:'));
                  const totalMediaCount = work.mediaItems?.length ?? 1;

                  return (
                    <article
                      key={work.id}
                      onClick={() => onSelectPost(work.id)}
                      className="group relative aspect-[3/4] bg-[#E8EFE3] rounded-[8px] overflow-hidden cursor-pointer shadow-2xs hover:opacity-95 transition-all"
                    >
                      {/* 封面图片 / 视频 */}
                      {isVideo ? (
                        <video
                          src={coverMedia?.url ?? work.image}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover bg-black"
                        />
                      ) : (
                        <img
                          src={coverMedia?.url ?? work.image}
                          alt={work.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}

                      {/* 渐变遮罩以衬托文字 */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                      {/* 右上角多图 / 视频角标 */}
                      <div className="absolute top-1.5 right-1.5 pointer-events-none">
                        {isVideo ? (
                          <span className="w-5 h-5 rounded-full bg-black/50 backdrop-blur-xs text-white flex items-center justify-center">
                            <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
                          </span>
                        ) : totalMediaCount > 1 ? (
                          <span className="px-1 py-0.5 rounded-full bg-black/50 backdrop-blur-xs text-white text-[9px] flex items-center gap-0.5 tabular-nums">
                            <Layers className="w-2 h-2" />
                            <span>{totalMediaCount}</span>
                          </span>
                        ) : null}
                      </div>

                      {/* 底部左侧：心形点赞图标 + 获赞数（与抖音截图完全对齐） */}
                      <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between text-white text-[11px] font-medium leading-none drop-shadow-sm pointer-events-none">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Heart className="w-3 h-3 text-white fill-white/80" />
                          <span>{work.likes}</span>
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : (
            /* 橱窗好物展示 */
            <div className="p-2 space-y-2.5">
              <div className="bg-white rounded-[18px] p-4 border border-[#E8EFE3] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-bold text-[#42483F]">
                    {profile.showcaseItem?.title || '小厨精选'}
                  </span>
                  <span className="text-[11.5px] text-[#E99A68] font-bold">
                    {profile.showcaseItem?.priceRange || '热销中'}
                  </span>
                </div>
                <p className="text-[12px] text-[#687063] leading-relaxed">
                  {profile.showcaseItem?.desc || '作者精选的时令优质好物与创新独家配方卡。'}
                </p>
                <div className="pt-1 text-[11px] text-[#8A9185]">
                  可在风物市集与社区商品栏目查看更多厨友评价。
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
