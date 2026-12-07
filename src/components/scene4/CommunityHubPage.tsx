import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Heart,
  MessageCircle,
  Play,
  Plus,
  Search,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FOOD_IMAGES } from '../../data/kitchenData';
import type { CommunityPost, MarketProduct } from '../../types/kitchen';

interface CommunityHubPageProps {
  city: string;
  posts: CommunityPost[];
  likedPostIds: string[];
  favoritedPostIds: string[];
  marketProducts: MarketProduct[];
  onToggleLikePost: (id: string) => void;
  onToggleFavoritePost: (id: string) => void;
  onAddPostComment: (postId: string, text: string) => void;
  onAddPost: (draft: {
    title: string;
    content: string;
    topicTag: string;
    mediaType: 'image' | 'video';
    image: string;
  }) => void;
  onPurchaseMarketItem: (product: MarketProduct) => void;
}

const COVER_PRESETS = [
  { label: '南瓜板栗', url: FOOD_IMAGES.contestBanner },
  { label: '秋梨冰茶', url: FOOD_IMAGES.pearDrink },
  { label: '无花果挞', url: FOOD_IMAGES.figTart },
  { label: '香菇时蔬', url: FOOD_IMAGES.bokchoyDish },
  { label: '糖炒栗子', url: FOOD_IMAGES.roastedChestnuts },
];

export const CommunityHubPage: React.FC<CommunityHubPageProps> = ({
  city,
  posts,
  likedPostIds,
  favoritedPostIds,
  marketProducts,
  onToggleLikePost,
  onToggleFavoritePost,
  onAddPostComment,
  onAddPost,
  onPurchaseMarketItem,
}) => {
  const [feedTab, setFeedTab] = useState<'follow' | 'discover' | 'city'>('discover');
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  const [isMarketOpen, setIsMarketOpen] = useState(false);
  const [marketCategory, setMarketCategory] = useState<string>('全部');
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftTopic, setDraftTopic] = useState('#今日好好吃饭');
  const [draftMedia, setDraftMedia] = useState<'image' | 'video'>('image');
  const [draftImage, setDraftImage] = useState(FOOD_IMAGES.contestBanner);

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

  const selectedPost = posts.find((p) => p.id === selectedPostId) ?? null;

  const filteredMarket = marketProducts.filter(
    (m) => marketCategory === '全部' || m.category === marketCategory
  );

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    onAddPost({
      title: draftTitle.trim(),
      content: draftContent.trim() || '用心做一顿饭，好好款待今天努力生活的自己。',
      topicTag: draftTopic.trim() || '#今日餐桌',
      mediaType: draftMedia,
      image: draftImage,
    });
    setDraftTitle('');
    setDraftContent('');
    setIsComposerOpen(false);
  };

  const renderMasonryCard = (post: CommunityPost, tall: boolean) => {
    const isLiked = likedPostIds.includes(post.id);
    return (
      <article
        key={post.id}
        onClick={() => setSelectedPostId(post.id)}
        className="bg-white rounded-[18px] overflow-hidden border border-[#E8EFE3] shadow-[0_3px_12px_rgba(66,72,63,0.04)] cursor-pointer hover:border-[#91A982]/60 transition-colors"
      >
        <div className={`relative bg-[#E8EFE3] ${tall ? 'aspect-[4/5]' : 'aspect-[1/1]'}`}>
          <img
            src={post.image}
            alt={post.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          {post.mediaType === 'video' && (
            <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[10px] inline-flex items-center gap-0.5">
              <Play className="w-2.5 h-2.5 fill-current" />
              <span>视频</span>
            </span>
          )}
          {post.topicTag && (
            <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/90 text-[#5B7350] text-[10px] font-medium">
              {post.topicTag}
            </span>
          )}
        </div>

        <div className="p-2.5 space-y-2">
          <h3 className="text-[12.5px] font-bold text-[#42483F] leading-snug line-clamp-2">
            {post.title}
          </h3>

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
    <div className="px-4 pt-2 pb-28 space-y-3 relative">
      {/* 4-1 顶部导航：搜索 | 关注 · 发现 · 城市 | 市集 */}
      <header className="flex items-center justify-between gap-2 py-1">
        <button
          type="button"
          onClick={() => setShowSearch((v) => !v)}
          className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
            showSearch || query
              ? 'bg-[#91A982] border-[#91A982] text-white'
              : 'bg-white border-[#E8EFE3] text-[#42483F]'
          }`}
          aria-label="搜索社区动态"
        >
          <Search className="w-4 h-4" />
        </button>

        <nav className="flex items-center gap-4" aria-label="社区频道">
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
                onClick={() => setFeedTab(tab.key)}
                className={`relative pb-1 text-[15px] cursor-pointer transition-colors ${
                  active ? 'font-bold text-[#42483F]' : 'font-medium text-[#8A9185]'
                }`}
              >
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute bottom-0 left-1 right-1 h-[2.5px] rounded-full bg-[#91A982]" />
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
      </header>

      {/* Expandable Search + Quick Post Bar */}
      {showSearch && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索话题（如 #秋日烤南瓜）、菜名或厨友"
            className="w-full bg-white border border-[#E8EFE3] rounded-full pl-9 pr-8 py-2 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Top quick publish banner */}
      <div className="flex items-center justify-between bg-[#E8EFE3]/60 rounded-[16px] px-3 py-2">
        <span className="text-[12px] text-[#5C6657]">
          分享今天的餐桌灵感，看看「{feedTab === 'city' ? city : feedTab === 'follow' ? '关注的厨友' : '全站热门'}」在吃啥
        </span>
        <button
          type="button"
          onClick={() => setIsComposerOpen(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E99A68] text-[#42483F] text-[11.5px] font-bold shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>晒一餐</span>
        </button>
      </div>

      {/* 双列瀑布流动态墙 */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-2">
          <p className="text-[13px] text-[#8A9185]">当前频道暂无匹配动态</p>
          <button
            type="button"
            onClick={() => {
              setFeedTab('discover');
              setQuery('');
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12px] font-semibold cursor-pointer"
          >
            回「发现」逛逛
          </button>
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

      {/* 动态详情弹窗（点赞 / 收藏 / 评论） */}
      <AnimatePresence>
        {selectedPost && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPostId(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              className="relative z-10 w-full max-w-[375px] max-h-[85dvh] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 shadow-2xl border border-[#E8EFE3] flex flex-col gap-3"
              role="dialog"
              aria-label="社区动态详情"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[13px] font-bold flex items-center justify-center">
                    {selectedPost.user.slice(0, 1)}
                  </span>
                  <div>
                    <div className="text-[13.5px] font-bold text-[#42483F]">
                      {selectedPost.user}
                    </div>
                    <div className="text-[11px] text-[#8A9185]">
                      {selectedPost.city} · {selectedPost.timeAgo}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPostId(null)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
                <div className="relative rounded-[18px] overflow-hidden aspect-[16/10] bg-[#E8EFE3]">
                  <img
                    src={selectedPost.image}
                    alt={selectedPost.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {selectedPost.mediaType === 'video' && (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10.5px] inline-flex items-center gap-1">
                      <Play className="w-3 h-3 fill-current" />
                      <span>美食短视频</span>
                    </span>
                  )}
                </div>

                <div>
                  {selectedPost.topicTag && (
                    <span className="inline-block text-[11px] text-[#5B7350] bg-[#E8EFE3] px-2 py-0.5 rounded-full mb-1.5">
                      {selectedPost.topicTag}
                    </span>
                  )}
                  <h3 className="text-[16px] font-bold text-[#42483F] leading-snug">
                    {selectedPost.title}
                  </h3>
                  <p className="text-[13px] text-[#5C6657] leading-relaxed mt-1.5">
                    {selectedPost.content}
                  </p>
                </div>

                {/* Likes & Favorites Bar */}
                <div className="flex items-center gap-2 pt-1 border-t border-[#E8EFE3]">
                  <button
                    type="button"
                    onClick={() => onToggleLikePost(selectedPost.id)}
                    className={`flex-1 py-2 rounded-full border text-[12.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
                      likedPostIds.includes(selectedPost.id)
                        ? 'bg-[#FDF0EA] border-[#E99A68] text-[#E99A68]'
                        : 'bg-white border-[#E8EFE3] text-[#5C6657]'
                    }`}
                  >
                    <Heart
                      className="w-4 h-4"
                      fill={likedPostIds.includes(selectedPost.id) ? 'currentColor' : 'none'}
                    />
                    <span>
                      点赞 {selectedPost.likes + (likedPostIds.includes(selectedPost.id) ? 1 : 0)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavoritePost(selectedPost.id)}
                    className={`flex-1 py-2 rounded-full border text-[12.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
                      favoritedPostIds.includes(selectedPost.id)
                        ? 'bg-[#E8EFE3] border-[#91A982] text-[#5B7350]'
                        : 'bg-white border-[#E8EFE3] text-[#5C6657]'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={favoritedPostIds.includes(selectedPost.id) ? 'currentColor' : 'none'}
                    />
                    <span>{favoritedPostIds.includes(selectedPost.id) ? '已收藏' : '收藏笔记'}</span>
                  </button>
                </div>

                {/* Comments List */}
                <div className="space-y-2 pt-1">
                  <div className="text-[12.5px] font-bold text-[#42483F] inline-flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 text-[#91A982]" />
                    <span>评论（{(selectedPost.commentsList?.length ?? 0) + selectedPost.comments}）</span>
                  </div>
                  {(selectedPost.commentsList ?? []).map((cm) => (
                    <div
                      key={cm.id}
                      className="bg-white rounded-xl px-3 py-2 border border-[#E8EFE3] text-[12px]"
                    >
                      <span className="font-bold text-[#42483F]">{cm.author}：</span>
                      <span className="text-[#5C6657]">{cm.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comment input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!commentInput.trim()) return;
                  onAddPostComment(selectedPost.id, commentInput.trim());
                  setCommentInput('');
                }}
                className="flex items-center gap-2 pt-2 border-t border-[#E8EFE3]"
              >
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="夸夸这道菜或聊聊做法..."
                  className="flex-1 bg-white border border-[#E8EFE3] rounded-full px-3.5 py-2 text-[12.5px] focus:outline-none focus:border-[#91A982]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#91A982] text-white text-[12.5px] font-semibold cursor-pointer"
                >
                  发送
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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

      {/* 发布动态弹窗 */}
      <AnimatePresence>
        {isComposerOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsComposerOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              onSubmit={handlePublish}
              className="relative z-10 w-full max-w-[375px] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 shadow-2xl border border-[#E8EFE3] space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F]">分享今日美食动态</h3>
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {(['image', 'video'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDraftMedia(type)}
                    className={`flex-1 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                      draftMedia === type
                        ? 'bg-[#91A982] text-white'
                        : 'bg-[#E8EFE3] text-[#5C6657]'
                    }`}
                  >
                    {type === 'image' ? '图文笔记' : '美食短视频'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {COVER_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setDraftImage(p.url)}
                    className={`shrink-0 rounded-xl p-1 border cursor-pointer ${
                      draftImage === p.url ? 'border-[#E99A68] bg-[#FDF0EA]' : 'border-[#E8EFE3] bg-white'
                    }`}
                  >
                    <img src={p.url} alt={p.label} className="w-12 h-10 rounded-lg object-cover" />
                    <div className="text-[10px] text-[#42483F] mt-0.5 text-center">{p.label}</div>
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="给今天这道菜写个吸引人的标题"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
              />
              <input
                type="text"
                value={draftTopic}
                onChange={(e) => setDraftTopic(e.target.value)}
                placeholder="话题标签，如 #今日好好吃饭"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#91A982]"
              />
              <textarea
                rows={2}
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                placeholder="分享口味、火候或做饭心情..."
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#91A982] resize-none"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-bold cursor-pointer"
              >
                发布到食光社区
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
