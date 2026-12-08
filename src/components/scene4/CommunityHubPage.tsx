import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Layers,
  MapPin,
  Play,
  Plus,
  Search,
  ShoppingBag,
  Store,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  ChallengeItem,
  CommunityMediaItem,
  CommunityPost,
  MarketProduct,
} from '../../types/kitchen';
import { CommunityComposePage } from './CommunityComposePage';

interface CommunityHubPageProps {
  city: string;
  posts: CommunityPost[];
  challenges: ChallengeItem[];
  joinedChallengeIds: string[];
  likedPostIds: string[];
  isPostDetailOpen?: boolean;
  marketProducts: MarketProduct[];
  activeFeedTab?: 'follow' | 'discover' | 'city';
  onFeedTabChange?: (tab: 'follow' | 'discover' | 'city') => void;
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
  savedScrollTop?: number;
  onScrollTopChange?: (top: number) => void;
  onOpenCityPicker?: () => void;
  onToggleLikePost: (id: string) => void;
  onOpenPostDetail: (postId: string) => void;
  onOpenChallenge: (challengeId: string) => void;
  onAddPost: (draft: {
    title: string;
    content: string;
    topicTag: string;
    mediaType: 'image' | 'video';
    mediaItems?: CommunityMediaItem[];
    image: string;
    challengeId?: string;
  }) => void;
  onPurchaseMarketItem: (product: MarketProduct) => void;
}

export const CommunityHubPage: React.FC<CommunityHubPageProps> = ({
  city,
  posts,
  challenges,
  joinedChallengeIds,
  likedPostIds,
  isPostDetailOpen = false,
  marketProducts,
  activeFeedTab,
  onFeedTabChange,
  searchQuery,
  onSearchQueryChange,
  savedScrollTop,
  onScrollTopChange,
  onOpenCityPicker,
  onToggleLikePost,
  onOpenPostDetail,
  onOpenChallenge,
  onAddPost,
  onPurchaseMarketItem,
}) => {
  const [localFeedTab, setLocalFeedTab] = useState<'follow' | 'discover' | 'city'>('discover');
  const [localQuery, setLocalQuery] = useState('');
  const feedTab = activeFeedTab ?? localFeedTab;
  const query = searchQuery ?? localQuery;
  const setQuery = (next: string) => {
    setLocalQuery(next);
    onSearchQueryChange?.(next);
  };
  const feedScrollRef = useRef<HTMLDivElement | null>(null);

  const [isMarketOpen, setIsMarketOpen] = useState(false);
  const [marketCategory, setMarketCategory] = useState<string>('全部');
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);

  const [isComposerOpen, setIsComposerOpen] = useState(false);

  // 仅在首次挂载时恢复上层记录的列表滚动位置，避免切换城市返回时被清零
  useEffect(() => {
    if (typeof savedScrollTop === 'number' && savedScrollTop > 0) {
      const rafId = window.requestAnimationFrame(() => {
        if (feedScrollRef.current) {
          feedScrollRef.current.scrollTop = savedScrollTop;
        }
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwitchFeedTab = (nextTab: 'follow' | 'discover' | 'city') => {
    setLocalFeedTab(nextTab);
    onFeedTabChange?.(nextTab);
    onScrollTopChange?.(0);
    if (feedScrollRef.current) {
      feedScrollRef.current.scrollTop = 0;
    }
  };

  const filteredPosts = posts.filter((post) => {
    const matchTab =
      feedTab === 'discover' ||
      (feedTab === 'follow' && post.isFollowedAuthor) ||
      (feedTab === 'city' && post.city === city);
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      (post.topicTag ?? '').toLowerCase().includes(q) ||
      post.user.toLowerCase().includes(q);
    return matchTab && matchQuery;
  });

  const leftCol = filteredPosts.filter((_, i) => i % 2 === 0);
  const rightCol = filteredPosts.filter((_, i) => i % 2 === 1);

  const filteredMarket = marketProducts.filter(
    (m) => marketCategory === '全部' || m.category === marketCategory
  );

  const renderMasonryCard = (post: CommunityPost, tall: boolean) => {
    const isLiked = likedPostIds.includes(post.id);
    const linkedChallenge = post.challengeId
      ? challenges.find((c) => c.id === post.challengeId) ?? null
      : null;
    const coverMedia = post.mediaItems?.[0];
    const totalMediaCount = post.mediaItems?.length ?? 1;
    const isCoverVideo = coverMedia ? coverMedia.type === 'video' : post.mediaType === 'video' && post.image.startsWith('blob:');

    return (
      <article
        key={post.id}
        onClick={() => onOpenPostDetail(post.id)}
        className="bg-white rounded-[18px] overflow-hidden border border-[#E8EFE3] shadow-[0_3px_12px_rgba(66,72,63,0.04)] cursor-pointer hover:border-[#91A982]/60 transition-colors"
      >
        <div className={`relative bg-[#E8EFE3] ${tall ? 'aspect-[4/5]' : 'aspect-[1/1]'}`}>
          {isCoverVideo ? (
            <video
              src={coverMedia?.url ?? post.image}
              muted
              playsInline
              preload="metadata"
              className="w-full h-full object-cover bg-black"
            />
          ) : (
            <img
              src={coverMedia?.url ?? post.image}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}

          {totalMediaCount > 1 ? (
            <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[10px] inline-flex items-center gap-0.5 tabular-nums">
              <Layers className="w-2.5 h-2.5" />
              <span>{totalMediaCount}</span>
            </span>
          ) : (
            post.mediaType === 'video' && (
              <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[10px] inline-flex items-center gap-0.5">
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>视频</span>
              </span>
            )
          )}

          {post.topicTag && (
            <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/90 text-[#5B7350] text-[10px] font-medium max-w-[85%] truncate">
              {post.topicTag}
            </span>
          )}
        </div>

        <div className="p-2.5 space-y-2">
          <h3 className="text-[12.5px] font-bold text-[#42483F] leading-snug line-clamp-2">
            {post.title}
          </h3>

          {linkedChallenge && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenChallenge(linkedChallenge.id);
              }}
              title={`参与挑战：${linkedChallenge.title}`}
              className="w-full flex items-center gap-1 px-2 py-1 rounded-lg bg-[#E8EFE3]/75 hover:bg-[#dce7d5] border border-[#91A982]/25 text-left transition-colors cursor-pointer group"
            >
              <Trophy className="w-3 h-3 text-[#D88246] shrink-0" />
              <span className="text-[10.5px] text-[#5B7350] truncate flex-1">
                参与挑战：
                <span className="font-semibold text-[#42483F] group-hover:text-[#5B7350]">
                  {linkedChallenge.title}
                </span>
              </span>
              <ChevronRight className="w-3 h-3 text-[#8A9185] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}

          <div className="flex items-center justify-between gap-1 text-[11px] text-[#8A9185]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-4.5 h-4.5 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[10px] font-bold flex items-center justify-center shrink-0">
                {post.user.slice(0, 1)}
              </span>
              <span className="truncate">{post.user}</span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLikePost(post.id);
              }}
              className={`inline-flex items-center gap-0.5 shrink-0 cursor-pointer ${
                isLiked ? 'text-[#E99A68] font-semibold' : 'text-[#8A9185]'
              }`}
              aria-label={`点赞 ${post.title}`}
            >
              <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
              <span className="tabular-nums">{post.likes + (isLiked ? 1 : 0)}</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#FAFAF6] relative">
      {/* 4-1 固定顶部操作区：频道切换 + 市集 + 固定搜索框 */}
      <header className="shrink-0 bg-[#FAFAF6] px-4 pt-2 pb-2.5 border-b border-[#E8EFE3] space-y-2 z-10">
        <div className="flex items-center justify-between gap-2">
          <nav className="flex items-center gap-5" aria-label="社区频道">
            {[
              { key: 'follow' as const, label: '关注' },
              { key: 'discover' as const, label: '发现' },
              { key: 'city' as const, label: city },
            ].map((tab) => {
              const active = feedTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleSwitchFeedTab(tab.key)}
                  className={`relative pb-1 text-[15px] cursor-pointer transition-colors ${
                    active ? 'font-bold text-[#42483F]' : 'font-medium text-[#8A9185]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-0.5 right-0.5 h-[2.5px] rounded-full bg-[#91A982]" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setIsMarketOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FDF0EA] border border-[#E99A68]/40 text-[#A45D41] text-[12px] font-bold shrink-0 cursor-pointer hover:bg-[#fae4d8]"
          >
            <Store className="w-3.5 h-3.5" />
            <span>市集</span>
          </button>
        </div>

        {/* 固定搜索框 */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索话题（如 #秋日烤南瓜）、菜名或厨友"
            className="w-full bg-white border border-[#E8EFE3] rounded-full pl-9 pr-8 py-1.5 text-[12.5px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
              className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </header>

      {/* 独立滚动帖子列表区 */}
      <div
        ref={feedScrollRef}
        onScroll={(e) => onScrollTopChange?.(e.currentTarget.scrollTop)}
        className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-28 space-y-2.5"
      >
        {feedTab === 'city' && (
          <div className="bg-[#E8EFE3]/75 rounded-[14px] px-3 py-2 flex items-center justify-between gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1.5 text-[#42483F] font-medium truncate">
              <MapPin className="w-3.5 h-3.5 text-[#E99A68] shrink-0" />
              <span className="truncate">当前同城频道：{city}</span>
            </span>
            {onOpenCityPicker && (
              <button
                type="button"
                onClick={onOpenCityPicker}
                className="text-[11.5px] font-semibold text-[#5B7350] bg-white hover:bg-[#FAFAF6] px-2.5 py-1 rounded-full shrink-0 cursor-pointer transition-colors"
              >
                切换城市
              </button>
            )}
          </div>
        )}

        {/* 双列瀑布流动态墙 */}
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-2.5">
            <p className="text-[13px] text-[#8A9185]">
              {feedTab === 'city'
                ? `「${city}」同城频道暂无匹配动态`
                : '当前频道暂无匹配动态'}
            </p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {feedTab === 'city' && onOpenCityPicker && (
                <button
                  type="button"
                  onClick={onOpenCityPicker}
                  className="px-3.5 py-1.5 rounded-full bg-[#91A982] text-white text-[12px] font-semibold cursor-pointer"
                >
                  切换其他城市
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  handleSwitchFeedTab('discover');
                  setQuery('');
                }}
                className="px-3.5 py-1.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12px] font-semibold cursor-pointer"
              >
                回「发现」逛逛
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 items-start">
            <div className="space-y-2.5">
              {leftCol.map((post, idx) => renderMasonryCard(post, idx % 2 === 0))}
            </div>
            <div className="space-y-2.5">
              {rightCol.map((post, idx) => renderMasonryCard(post, idx % 2 === 1))}
            </div>
          </div>
        )}
      </div>

      {/* 市集交易弹窗 */}
      <AnimatePresence>
        {isMarketOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMarketOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              className="relative z-10 w-full max-w-[375px] max-h-[82dvh] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 shadow-2xl border border-[#E8EFE3] flex flex-col gap-3"
              role="dialog"
              aria-label="掌饭市集"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-[#E99A68]" />
                  <div>
                    <h3 className="text-[16px] font-bold text-[#42483F]">掌饭风物市集</h3>
                    <p className="text-[11px] text-[#8A9185]">优选应季食材、手工酱料与厨友配方（模拟交易）</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMarketOpen(false)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {['全部', '食材', '水果', '酱料', '创新菜谱'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMarketCategory(cat)}
                    className={`px-3 py-1 rounded-full text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
                      marketCategory === cat
                        ? 'bg-[#91A982] text-white'
                        : 'bg-[#E8EFE3]/80 text-[#5C6657]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5">
                {filteredMarket.map((item) => {
                  const bought = purchasedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-[18px] p-2.5 border border-[#E8EFE3] flex items-center gap-3"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-[12px] object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#E8EFE3] text-[#5B7350]">
                            {item.category}
                          </span>
                          <span className="text-[10.5px] text-[#8A9185] truncate">
                            {item.seller}
                          </span>
                        </div>
                        <h4 className="text-[13.5px] font-bold text-[#42483F] line-clamp-1 mt-1">
                          {item.title}
                        </h4>
                        <div className="flex items-center justify-between mt-2">
                          <div className="text-[#E99A68] font-bold text-[14px] tabular-nums">
                            ¥{item.price}
                            <span className="text-[10.5px] font-normal text-[#8A9185] ml-1">
                              / {item.unit}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (!bought) {
                                setPurchasedIds((prev) => [...prev, item.id]);
                                onPurchaseMarketItem(item);
                              }
                            }}
                            className={`px-3 py-1 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                              bought
                                ? 'bg-[#E8EFE3] text-[#5B7350]'
                                : 'bg-[#E99A68] text-[#42483F] hover:bg-[#e18d58]'
                            }`}
                          >
                            {bought ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>已模拟下单</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>买一份</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 独立全屏发表作品页面（仅使用用户本地上传的图片与视频） */}
      <AnimatePresence>
        {isComposerOpen && (
          <CommunityComposePage
            challenges={challenges}
            joinedChallengeIds={joinedChallengeIds}
            onClose={() => setIsComposerOpen(false)}
            onPublish={(draft) => {
              onAddPost(draft);
              setIsComposerOpen(false);
              if (feedScrollRef.current) {
                feedScrollRef.current.scrollTop = 0;
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* 底部「首页」上方绿色正方形 + 发表作品悬浮按钮 */}
      {!isComposerOpen && !isMarketOpen && !isPostDetailOpen && (
        <button
          type="button"
          onClick={() => setIsComposerOpen(true)}
          aria-label="发表作品"
          title="发表作品"
          className="fixed bottom-[82px] left-1/2 -translate-x-1/2 z-20 w-11 h-11 rounded-[13px] bg-[#91A982] hover:bg-[#829b72] active:scale-95 text-white shadow-[0_6px_18px_rgba(91,115,80,0.3)] border border-white/85 flex items-center justify-center transition-all cursor-pointer"
        >
          <Plus className="w-6 h-6" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
};
