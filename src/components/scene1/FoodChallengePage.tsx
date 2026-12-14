import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Flame,
  Heart,
  ImagePlus,
  MessageCircle,
  PenLine,
  Play,
  Plus,
  Share2,
  Star,
  Trash2,
  Trophy,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FOOD_IMAGES } from '../../data/kitchenData';
import type {
  ChallengeAward,
  ChallengeItem,
  CommunityPost,
} from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface FoodChallengePageProps {
  challenges: ChallengeItem[];
  posts: CommunityPost[];
  joinedChallengeIds: string[];
  likedChallengeIds: string[];
  favoritedChallengeIds: string[];
  likedPostIds: string[];
  favoritedPostIds: string[];
  initialChallengeId?: string;
  onBack: () => void;
  onToggleLike: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleLikePost: (id: string) => void;
  onToggleFavoritePost: (id: string) => void;
  onAddPostComment: (postId: string, text: string) => void;
  onSubmitChallengeEntry: (draft: {
    challenge: ChallengeItem;
    title: string;
    content: string;
    mediaType: 'image' | 'video';
    image: string;
  }) => void;
  onCreateChallenge: (challenge: ChallengeItem) => void;
}

const RANK_LABELS = ['一等奖', '二等奖', '三等奖', '四等奖', '五等奖'];
const EQUIPMENT_OPTIONS = ['不限厨具', '电饭锅', '烤箱', '砂锅', '空气炸锅', '炒锅'];

const ENTRY_COVER_PRESETS = [
  { label: '南瓜板栗', url: FOOD_IMAGES.contestBanner },
  { label: '秋梨冰茶', url: FOOD_IMAGES.pearDrink },
  { label: '无花果挞', url: FOOD_IMAGES.figTart },
  { label: '香菇时蔬', url: FOOD_IMAGES.bokchoyDish },
  { label: '糖炒栗子', url: FOOD_IMAGES.roastedChestnuts },
];

function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}w`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export const FoodChallengePage: React.FC<FoodChallengePageProps> = ({
  challenges,
  posts,
  joinedChallengeIds,
  likedChallengeIds,
  favoritedChallengeIds,
  likedPostIds,
  favoritedPostIds,
  initialChallengeId,
  onBack,
  onToggleLike,
  onToggleFavorite,
  onToggleLikePost,
  onToggleFavoritePost,
  onAddPostComment,
  onSubmitChallengeEntry,
  onCreateChallenge,
}) => {
  const [filter, setFilter] = useState<'all' | 'official' | 'user'>('all');
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(
    initialChallengeId ?? null
  );
  const [openedFromList, setOpenedFromList] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // 发表参赛作品弹窗状态（自动关联目标挑战）
  const [publishTarget, setPublishTarget] = useState<ChallengeItem | null>(null);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');
  const [entryMediaType, setEntryMediaType] = useState<'image' | 'video'>('image');
  const [entryImage, setEntryImage] = useState(FOOD_IMAGES.contestBanner);

  // 参赛作品详情/评论弹窗（与社区共享同一条 post 数据）
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [entryCommentInput, setEntryCommentInput] = useState('');
  const entryCommentInputRef = useRef<HTMLInputElement | null>(null);
  const entryCommentsSectionRef = useRef<HTMLDivElement | null>(null);

  // Form state for 1-4 发起挑战
  const [title, setTitle] = useState('');
  const [ruleSummary, setRuleSummary] = useState('');
  const [equipmentTag, setEquipmentTag] = useState('电饭锅');
  const [awards, setAwards] = useState<ChallengeAward[]>([
    { rank: '一等奖', prize: '' },
    { rank: '二等奖', prize: '' },
  ]);

  useEffect(() => {
    setActiveChallengeId(initialChallengeId ?? null);
    setOpenedFromList(false);
  }, [initialChallengeId]);

  const activeChallenge = activeChallengeId
    ? challenges.find((c) => c.id === activeChallengeId) ?? null
    : null;

  const selectedEntry = selectedEntryId
    ? posts.find((p) => p.id === selectedEntryId) ?? null
    : null;

  const filtered = challenges.filter((c) => {
    if (filter === 'official') return c.isOfficial;
    if (filter === 'user') return !c.isOfficial;
    return true;
  });

  const showToast = (msg: string) => {
    setShareToast(msg);
    window.setTimeout(() => setShareToast(null), 2200);
  };

  const handleShare = (ch: ChallengeItem) => {
    showToast(`已复制「${ch.title}」挑战链接`);
  };

  const openEntryComposer = (ch: ChallengeItem) => {
    if (joinedChallengeIds.includes(ch.id)) {
      return;
    }
    setPublishTarget(ch);
    setEntryTitle('');
    setEntryContent('');
    setEntryMediaType('image');
    setEntryImage(ch.image || FOOD_IMAGES.contestBanner);
  };

  const handleEntryImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEntryImage(URL.createObjectURL(file));
  };

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishTarget || !entryTitle.trim()) return;

    onSubmitChallengeEntry({
      challenge: publishTarget,
      title: entryTitle.trim(),
      content:
        entryContent.trim() ||
        `参加「${publishTarget.title}」制作的拿手美味，和大家一起分享！`,
      mediaType: entryMediaType,
      image: entryImage,
    });

    setActiveChallengeId(publishTarget.id);
    setPublishTarget(null);
    setEntryTitle('');
    setEntryContent('');
    showToast('作品已发布并同步至社区动态！');
  };

  const handleAddAwardRow = () => {
    if (awards.length >= 5) return;
    const nextRank = RANK_LABELS[awards.length] ?? `第${awards.length + 1}名`;
    setAwards((prev) => [...prev, { rank: nextRank, prize: '' }]);
  };

  const handleSubmitChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const cleanAwards = awards
      .filter((a) => a.prize.trim())
      .map((a, idx) => ({ rank: RANK_LABELS[idx] ?? a.rank, prize: a.prize.trim() }));

    const newChallenge: ChallengeItem = {
      id: `ch-${Date.now()}`,
      title: title.trim(),
      isOfficial: false,
      author: '掌饭生活家',
      ruleSummary: ruleSummary.trim() || '欢迎一起打卡分享这道美食的制作成果！',
      participants: 1,
      likes: 1,
      equipmentTag,
      awards:
        cleanAwards.length > 0
          ? cleanAwards
          : [{ rank: '一等奖', prize: '小厨挑战冠军勋章' }],
      image: FOOD_IMAGES.contestBanner,
    };

    onCreateChallenge(newChallenge);
    setTitle('');
    setRuleSummary('');
    setAwards([
      { rank: '一等奖', prize: '' },
      { rank: '二等奖', prize: '' },
    ]);
    setIsCreateOpen(false);
  };

  const renderChallengeEntries = (challenge: ChallengeItem) => {
    const entries = posts.filter((p) => p.challengeId === challenge.id);

    return (
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[14.5px] font-bold text-[#42483F]">
            参赛作品（{entries.length}）
          </h3>
          <span className="text-[11px] text-[#8A9185]">与食光社区实时同步</span>
        </div>

        {entries.length === 0 ? (
          <div className="bg-white rounded-[18px] p-6 text-center border border-[#E8EFE3] space-y-2">
            <p className="text-[12.5px] text-[#8A9185]">
              还没有厨友提交参赛作品，快来做第一位挑战者吧～
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {entries.map((post) => {
              const isPostLiked = likedPostIds.includes(post.id);
              const isPostFav = favoritedPostIds.includes(post.id);
              const totalComments = (post.commentsList?.length ?? 0) + post.comments;

              return (
                <article
                  key={post.id}
                  onClick={() => setSelectedEntryId(post.id)}
                  className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)] cursor-pointer hover:border-[#91A982]/60 transition-colors flex gap-3"
                >
                  <div className="relative w-22 h-22 rounded-[13px] overflow-hidden bg-[#E8EFE3] shrink-0">
                    <img
                      src={post.image}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {post.mediaType === 'video' && (
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[9.5px] inline-flex items-center gap-0.5">
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>视频</span>
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8A9185]">
                        <span className="w-4.5 h-4.5 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[10px] font-bold flex items-center justify-center shrink-0">
                          {post.user.slice(0, 1)}
                        </span>
                        <span className="font-medium text-[#42483F] truncate">{post.user}</span>
                        <span>·</span>
                        <span className="shrink-0">{post.timeAgo}</span>
                      </div>

                      <h4 className="text-[14px] font-bold text-[#42483F] mt-1 line-clamp-1">
                        {post.title}
                      </h4>
                      <p className="text-[11.5px] text-[#687063] mt-0.5 line-clamp-2 leading-snug">
                        {post.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1.5 mt-1.5 border-t border-[#FAFAF6] text-[11.5px] text-[#8A9185] tabular-nums">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLikePost(post.id);
                          }}
                          className={`inline-flex items-center gap-1 cursor-pointer ${
                            isPostLiked ? 'text-[#E99A68] font-semibold' : 'hover:text-[#42483F]'
                          }`}
                          aria-label={`点赞 ${post.title}`}
                        >
                          <Heart
                            className="w-3.5 h-3.5"
                            fill={isPostLiked ? 'currentColor' : 'none'}
                          />
                          <span>{post.likes + (isPostLiked ? 1 : 0)}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEntryId(post.id);
                          }}
                          className="inline-flex items-center gap-1 hover:text-[#42483F] cursor-pointer"
                          aria-label={`评论 ${post.title}`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>{totalComments}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavoritePost(post.id);
                        }}
                        className={`inline-flex items-center gap-1 cursor-pointer ${
                          isPostFav ? 'text-[#5B7350] font-semibold' : 'hover:text-[#42483F]'
                        }`}
                        aria-label={`收藏 ${post.title}`}
                      >
                        <Star
                          className="w-3.5 h-3.5"
                          fill={isPostFav ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      {activeChallenge ? (
        <>
          <SubPageHeader
            title={activeChallenge.title}
            onBack={() => {
              if (openedFromList) {
                setActiveChallengeId(null);
              } else {
                onBack();
              }
            }}
            rightSlot={
              <button
                type="button"
                onClick={() => {
                  setOpenedFromList(false);
                  setActiveChallengeId(null);
                }}
                className="text-[11.5px] font-medium text-[#5B7350] bg-[#E8EFE3] hover:bg-[#dce7d5] px-2.5 py-1 rounded-full cursor-pointer transition-colors"
              >
                全部挑战
              </button>
            }
          />

          <div className="px-4 pt-3 pb-24 space-y-4">
            {/* Challenge Hero & Rules Card */}
            <section
              className={`rounded-[22px] overflow-hidden border ${
                activeChallenge.isOfficial
                  ? 'bg-gradient-to-br from-[#F7EAE0] to-white border-[#E99A68]/40 shadow-[0_4px_16px_rgba(233,154,104,0.12)]'
                  : 'bg-white border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)]'
              }`}
            >
              <div className="relative h-[148px] bg-[#E8EFE3]">
                <img
                  src={activeChallenge.image}
                  alt={activeChallenge.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#262B24]/70 via-[#262B24]/15 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span
                    className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full ${
                      activeChallenge.isOfficial
                        ? 'bg-[#E99A68] text-[#42483F]'
                        : 'bg-white/90 text-[#5B7350]'
                    }`}
                  >
                    {activeChallenge.isOfficial
                      ? '官方赛场'
                      : `用户发起 · ${activeChallenge.author}`}
                  </span>
                  <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-black/45 text-white">
                    {activeChallenge.equipmentTag}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h2 className="text-[19px] font-bold leading-tight truncate">
                    {activeChallenge.title}
                  </h2>
                </div>
              </div>

              <div className="p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-[12px] text-[#7B8376] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#91A982]" />
                      {activeChallenge.participants +
                        (joinedChallengeIds.includes(activeChallenge.id) ? 1 : 0)}
                      人参与
                    </span>
                    <span>
                      总赞{' '}
                      {formatCount(
                        activeChallenge.likes +
                          (likedChallengeIds.includes(activeChallenge.id) ? 1 : 0)
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleLike(activeChallenge.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                        likedChallengeIds.includes(activeChallenge.id)
                          ? 'bg-[#FDF0EA] text-[#E99A68]'
                          : 'bg-[#FAFAF6] text-[#8A9185]'
                      }`}
                      aria-label="点赞挑战"
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={
                          likedChallengeIds.includes(activeChallenge.id)
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(activeChallenge.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                        favoritedChallengeIds.includes(activeChallenge.id)
                          ? 'bg-[#E8EFE3] text-[#5B7350]'
                          : 'bg-[#FAFAF6] text-[#8A9185]'
                      }`}
                      aria-label="收藏挑战"
                    >
                      <Star
                        className="w-4 h-4"
                        fill={
                          favoritedChallengeIds.includes(activeChallenge.id)
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(activeChallenge)}
                      className="w-8 h-8 rounded-full bg-[#FAFAF6] flex items-center justify-center text-[#8A9185] cursor-pointer"
                      aria-label="分享挑战"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-[#FAFAF6] rounded-[14px] p-3 border border-[#E8EFE3]/80 space-y-2">
                  <div className="text-[12.5px] font-bold text-[#42483F]">
                    活动介绍与规则
                  </div>
                  <p className="text-[12.5px] text-[#687063] leading-relaxed">
                    {activeChallenge.ruleSummary}
                  </p>
                </div>

                <div className="bg-[#E8EFE3]/55 rounded-[14px] p-3 space-y-1.5">
                  <div className="text-[12.5px] font-bold text-[#42483F] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#E99A68]" />
                    <span>挑战奖项设置</span>
                  </div>
                  {activeChallenge.awards.map((a) => (
                    <div
                      key={a.rank}
                      className="flex items-center justify-between text-[12px] bg-white rounded-xl px-3 py-1.5"
                    >
                      <span className="font-semibold text-[#5B7350]">{a.rank}</span>
                      <span className="text-[#42483F]">{a.prize}</span>
                    </div>
                  ))}
                </div>

                {/* Primary Participation Button */}
                {joinedChallengeIds.includes(activeChallenge.id) ? (
                  <div className="w-full py-2.5 px-4 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[13.5px] font-semibold flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4" strokeWidth={2.5} />
                    <span>已参加</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openEntryComposer(activeChallenge)}
                    className="w-full py-2.5 px-4 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_4px_14px_rgba(233,154,104,0.28)] transition-colors"
                  >
                    <span>去参加</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.3} />
                  </button>
                )}
              </div>
            </section>

            {/* Synchronized Challenge Entries List */}
            {renderChallengeEntries(activeChallenge)}
          </div>
        </>
      ) : (
        <>
          <SubPageHeader
            title="美食挑战赛"
            onBack={onBack}
            rightSlot={
              <span className="text-[11px] font-medium text-[#5B7350] bg-[#E8EFE3] px-2.5 py-1 rounded-full">
                {challenges.length} 场进行中
              </span>
            }
          />

          <div className="px-4 pt-3 pb-24 space-y-3.5">
            {/* Filter segmented tabs */}
            <div className="flex items-center gap-2">
              {[
                { key: 'all' as const, label: '全部挑战' },
                { key: 'official' as const, label: '官方赛场' },
                { key: 'user' as const, label: '厨友自发' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setFilter(t.key)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                    filter === t.key
                      ? 'bg-[#91A982] text-white'
                      : 'bg-[#E8EFE3]/80 text-[#5C6657] hover:bg-[#dce7d5]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Challenge cards list */}
            <div className="space-y-3">
              {filtered.map((ch) => {
                const isJoined = joinedChallengeIds.includes(ch.id);
                const isLiked = likedChallengeIds.includes(ch.id);
                const isFav = favoritedChallengeIds.includes(ch.id);
                const entryCount = posts.filter((p) => p.challengeId === ch.id).length;

                return (
                  <div
                    key={ch.id}
                    className={`rounded-[20px] p-3.5 border transition-colors ${
                      ch.isOfficial
                        ? 'bg-gradient-to-br from-[#F7EAE0] to-[#FAFAF6] border-[#E99A68]/40 shadow-[0_4px_16px_rgba(233,154,104,0.12)]'
                        : 'bg-white border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        onClick={() => {
                          setOpenedFromList(true);
                          setActiveChallengeId(ch.id);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            setOpenedFromList(true);
                            setActiveChallengeId(ch.id);
                          }
                        }}
                        className="flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                              ch.isOfficial
                                ? 'bg-[#E99A68] text-[#42483F]'
                                : 'bg-[#E8EFE3] text-[#5B7350]'
                            }`}
                          >
                            {ch.isOfficial ? '官方赛场' : `用户发起 · ${ch.author}`}
                          </span>
                          {!ch.isOfficial && ch.likes >= 5000 && (
                            <span className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[#C8643B] bg-[#FDF0EA] px-2 py-0.5 rounded-full">
                              <Flame className="w-3 h-3" />
                              热门可登首页
                            </span>
                          )}
                        </div>
                        <h2 className="text-[16px] font-bold text-[#42483F] mt-1.5 truncate">
                          {ch.title}
                        </h2>
                        <p className="text-[12px] text-[#687063] mt-0.5 line-clamp-2">
                          {ch.ruleSummary}
                        </p>
                      </div>

                      {/* Top-right action icons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleLike(ch.id)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                            isLiked
                              ? 'bg-[#FDF0EA] text-[#E99A68]'
                              : 'text-[#8A9185] hover:bg-[#FAFAF6]'
                          }`}
                          aria-label="点赞挑战"
                        >
                          <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(ch.id)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                            isFav
                              ? 'bg-[#E8EFE3] text-[#5B7350]'
                              : 'text-[#8A9185] hover:bg-[#FAFAF6]'
                          }`}
                          aria-label="收藏挑战"
                        >
                          <Star className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(ch)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#8A9185] hover:bg-[#FAFAF6] cursor-pointer"
                          aria-label="分享挑战"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#E8EFE3]/90 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 text-[11.5px] text-[#7B8376] tabular-nums">
                        <span className="inline-flex items-center gap-1 bg-[#FAFAF6] px-2 py-1 rounded-lg border border-[#E8EFE3]">
                          {ch.isOfficial ? (
                            <Trophy className="w-3.5 h-3.5 text-[#E99A68]" />
                          ) : (
                            <Utensils className="w-3.5 h-3.5 text-[#91A982]" />
                          )}
                          {ch.equipmentTag}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {ch.participants + (isJoined ? 1 : 0)}人
                        </span>
                        <span>{entryCount} 作品</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (isJoined) {
                            setOpenedFromList(true);
                            setActiveChallengeId(ch.id);
                          } else {
                            openEntryComposer(ch);
                          }
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0 ${
                          isJoined
                            ? 'bg-[#91A982] text-white'
                            : 'bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F]'
                        }`}
                      >
                        {isJoined ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>已参加</span>
                          </>
                        ) : (
                          <>
                            <span>去参加</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom fixed CTA: 发起挑战 + */}
          <div className="sticky bottom-0 left-0 right-0 z-20 p-3.5 bg-gradient-to-t from-[#FAFAF6] via-[#FAFAF6] to-transparent">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="w-full py-3 rounded-full bg-[#91A982] hover:bg-[#819a72] text-white text-[14px] font-semibold shadow-[0_6px_18px_rgba(145,169,130,0.35)] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>发起挑战</span>
              <Plus className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </>
      )}

      {/* Share / Publish feedback toast */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#42483F] text-white text-[12px] px-4 py-2 rounded-full shadow-lg whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#91A982]" />
            <span>{shareToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 发表参赛作品弹窗（自动关联挑战并同步发布到社区） */}
      <AnimatePresence>
        {publishTarget && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPublishTarget(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              onSubmit={handleEntrySubmit}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] max-h-[88%] flex flex-col overflow-hidden border-t border-[#E8EFE3]"
            >
              <div className="px-4 py-3.5 border-b border-[#E8EFE3] flex items-center justify-between">
                <div>
                  <h3 className="text-[16px] font-bold text-[#42483F]">发表参赛作品</h3>
                  <p className="text-[11px] text-[#8A9185] mt-0.5">
                    提交后将同步展示在挑战作品与食光社区
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPublishTarget(null)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                  aria-label="关闭"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 no-scrollbar">
                {/* 关联挑战标识 */}
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E8EFE3]/80 border border-[#91A982]/30">
                  <Trophy className="w-4 h-4 text-[#D88246] shrink-0" />
                  <span className="text-[12px] text-[#5B7350] truncate">
                    关联挑战：
                    <strong className="text-[#42483F]">{publishTarget.title}</strong>
                  </span>
                </div>

                {/* 作品类型 */}
                <div className="flex items-center gap-2">
                  {(['image', 'video'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEntryMediaType(type)}
                      className={`flex-1 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                        entryMediaType === type
                          ? 'bg-[#91A982] text-white'
                          : 'bg-[#E8EFE3] text-[#5C6657]'
                      }`}
                    >
                      {type === 'image' ? '图文作品' : '美食短视频'}
                    </button>
                  ))}
                </div>

                {/* 封面选择 / 上传 */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#42483F]">作品图片</span>
                    <label className="text-[11.5px] font-medium text-[#5B7350] inline-flex items-center gap-1 cursor-pointer hover:underline">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>本地上传</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEntryImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {ENTRY_COVER_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setEntryImage(p.url)}
                        className={`shrink-0 rounded-xl p-1 border cursor-pointer ${
                          entryImage === p.url
                            ? 'border-[#E99A68] bg-[#FDF0EA]'
                            : 'border-[#E8EFE3] bg-white'
                        }`}
                      >
                        <img
                          src={p.url}
                          alt={p.label}
                          className="w-12 h-10 rounded-lg object-cover"
                        />
                        <div className="text-[10px] text-[#42483F] mt-0.5 text-center">
                          {p.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#42483F] mb-1">
                    作品标题
                  </label>
                  <input
                    type="text"
                    required
                    value={entryTitle}
                    onChange={(e) => setEntryTitle(e.target.value)}
                    placeholder={`例如：我的「${publishTarget.title}」拿手菜`}
                    className="w-full bg-white border border-[#E8EFE3] focus:border-[#91A982] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#42483F] mb-1">
                    制作心得与描述
                  </label>
                  <textarea
                    rows={3}
                    value={entryContent}
                    onChange={(e) => setEntryContent(e.target.value)}
                    placeholder="写下你的食材搭配、火候秘诀或品尝感受..."
                    className="w-full bg-white border border-[#E8EFE3] focus:border-[#91A982] rounded-xl px-3.5 py-2 text-[12.5px] focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="p-3.5 bg-white border-t border-[#E8EFE3] grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPublishTarget(null)}
                  className="py-2.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[13px] font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13px] font-bold cursor-pointer"
                >
                  提交并同步到社区
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* 参赛作品详情 & 互动弹窗（与社区共享同一份数据） */}
      <AnimatePresence>
        {selectedEntry && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedEntryId(null)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              className="relative z-10 w-full max-w-[375px] max-h-[85dvh] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 shadow-2xl border border-[#E8EFE3] flex flex-col gap-3"
              role="dialog"
              aria-label="参赛作品详情"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[13px] font-bold flex items-center justify-center">
                    {selectedEntry.user.slice(0, 1)}
                  </span>
                  <div>
                    <div className="text-[13.5px] font-bold text-[#42483F]">
                      {selectedEntry.user}
                    </div>
                    <div className="text-[11px] text-[#8A9185]">
                      {selectedEntry.city} · {selectedEntry.timeAgo}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => showToast(`已复制「${selectedEntry.title}」分享链接`)}
                    aria-label="分享参赛作品"
                    className="w-7 h-7 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350] flex items-center justify-center cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEntryId(null)}
                    aria-label="关闭参赛作品详情"
                    className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
                <div className="relative rounded-[18px] overflow-hidden aspect-[16/10] bg-[#E8EFE3]">
                  <img
                    src={selectedEntry.image}
                    alt={selectedEntry.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {selectedEntry.mediaType === 'video' && (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10.5px] inline-flex items-center gap-1">
                      <Play className="w-3 h-3 fill-current" />
                      <span>美食短视频</span>
                    </span>
                  )}
                </div>

                <div>
                  {selectedEntry.topicTag && (
                    <span className="inline-block text-[11px] text-[#5B7350] bg-[#E8EFE3] px-2 py-0.5 rounded-full mb-1.5">
                      {selectedEntry.topicTag}
                    </span>
                  )}
                  <h3 className="text-[16px] font-bold text-[#42483F] leading-snug">
                    {selectedEntry.title}
                  </h3>
                  <p className="text-[13px] text-[#5C6657] leading-relaxed mt-1.5">
                    {selectedEntry.content}
                  </p>
                </div>

                <div
                  ref={entryCommentsSectionRef}
                  className="space-y-2 pt-2 border-t border-[#E8EFE3]"
                >
                  <div className="text-[12.5px] font-bold text-[#42483F] inline-flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 text-[#91A982]" />
                    <span>
                      全部评论（{(selectedEntry.commentsList?.length ?? 0) + selectedEntry.comments}）
                    </span>
                  </div>
                  {(selectedEntry.commentsList ?? []).length === 0 ? (
                    <div className="bg-white rounded-xl p-3 text-center border border-[#E8EFE3] text-[12px] text-[#8A9185]">
                      还没有厨友评论，在下方说点什么吧～
                    </div>
                  ) : (
                    (selectedEntry.commentsList ?? []).map((cm) => (
                      <div
                        key={cm.id}
                        className="bg-white rounded-xl px-3 py-2 border border-[#E8EFE3] text-[12px]"
                      >
                        <span className="font-bold text-[#42483F]">{cm.author}：</span>
                        <span className="text-[#5C6657]">{cm.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="shrink-0 pt-2 border-t border-[#E8EFE3] flex items-center gap-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!entryCommentInput.trim()) return;
                    onAddPostComment(selectedEntry.id, entryCommentInput.trim());
                    setEntryCommentInput('');
                  }}
                  className="flex-1 min-w-0 flex items-center gap-1.5 bg-[#F2F5EE] border border-[#E8EFE3] rounded-full pl-2.5 pr-1 py-1"
                >
                  <PenLine className="w-3.5 h-3.5 text-[#8A9185] shrink-0" />
                  <input
                    ref={entryCommentInputRef}
                    type="text"
                    value={entryCommentInput}
                    onChange={(e) => setEntryCommentInput(e.target.value)}
                    placeholder="说点什么..."
                    className="flex-1 min-w-0 bg-transparent text-[12px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className={`px-2 py-1 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 transition-colors ${
                      entryCommentInput.trim()
                        ? 'bg-[#91A982] text-white'
                        : 'bg-white/85 text-[#7A8375]'
                    }`}
                  >
                    发送
                  </button>
                </form>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleLikePost(selectedEntry.id)}
                    aria-label="点赞参赛作品"
                    className={`inline-flex items-center gap-0.5 text-[12px] font-medium cursor-pointer ${
                      likedPostIds.includes(selectedEntry.id)
                        ? 'text-[#E99A68]'
                        : 'text-[#42483F]'
                    }`}
                  >
                    <Heart
                      className="w-4 h-4"
                      fill={likedPostIds.includes(selectedEntry.id) ? 'currentColor' : 'none'}
                    />
                    <span className="tabular-nums">
                      {selectedEntry.likes + (likedPostIds.includes(selectedEntry.id) ? 1 : 0)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavoritePost(selectedEntry.id)}
                    aria-label="收藏参赛作品"
                    className={`inline-flex items-center gap-0.5 text-[12px] font-medium cursor-pointer ${
                      favoritedPostIds.includes(selectedEntry.id)
                        ? 'text-[#5B7350]'
                        : 'text-[#42483F]'
                    }`}
                  >
                    <Star
                      className="w-4 h-4"
                      fill={favoritedPostIds.includes(selectedEntry.id) ? 'currentColor' : 'none'}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      entryCommentsSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                      window.setTimeout(() => entryCommentInputRef.current?.focus(), 180);
                    }}
                    aria-label="评论参赛作品"
                    className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#42483F] cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span className="tabular-nums">
                      {(selectedEntry.commentsList?.length ?? 0) + selectedEntry.comments}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 1-4 发起挑战赛 Modal */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              onSubmit={handleSubmitChallenge}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] max-h-[86%] flex flex-col overflow-hidden border-t border-[#E8EFE3]"
            >
              <div className="px-4 py-3.5 border-b border-[#E8EFE3] flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F]">发起挑战赛</h3>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                  aria-label="关闭"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5 no-scrollbar">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1.5">
                    挑战标题
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="例如：秋日电饭锅焖饭接力"
                    className="w-full bg-white border border-[#E8EFE3] focus:border-[#91A982] rounded-xl px-3.5 py-2.5 text-[13px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1.5">
                    挑战规则说明
                  </label>
                  <textarea
                    rows={3}
                    value={ruleSummary}
                    onChange={(e) => setRuleSummary(e.target.value)}
                    placeholder="写清楚参与方式、推荐食材或评分规则..."
                    className="w-full bg-white border border-[#E8EFE3] focus:border-[#91A982] rounded-xl px-3.5 py-2.5 text-[13px] focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1.5">
                    适用厨具标签
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {EQUIPMENT_OPTIONS.map((eq) => (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => setEquipmentTag(eq)}
                        className={`px-2.5 py-1 rounded-full text-[12px] cursor-pointer transition-colors ${
                          equipmentTag === eq
                            ? 'bg-[#91A982] text-white font-medium'
                            : 'bg-[#E8EFE3]/80 text-[#5C6657]'
                        }`}
                      >
                        {eq}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-[#42483F]">奖励设置</span>
                    <span className="text-[11px] text-[#8A9185]">可自定义多个奖项</span>
                  </div>

                  {awards.map((award, index) => (
                    <div key={`${award.rank}-${index}`} className="flex items-center gap-2">
                      <span className="w-16 text-[12px] font-semibold text-[#5B7350] bg-[#E8EFE3] rounded-xl py-2 text-center shrink-0">
                        {RANK_LABELS[index] ?? award.rank}
                      </span>
                      <input
                        type="text"
                        value={award.prize}
                        onChange={(e) =>
                          setAwards((prev) =>
                            prev.map((item, i) =>
                              i === index ? { ...item, prize: e.target.value } : item
                            )
                          )
                        }
                        placeholder={`输入${RANK_LABELS[index] ?? '奖品'}内容`}
                        className="flex-1 bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] focus:outline-none focus:border-[#91A982]"
                      />
                      {awards.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setAwards((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="w-8 h-8 rounded-lg text-[#8A9185] hover:text-[#DF6D51] flex items-center justify-center cursor-pointer"
                          aria-label="删除奖项"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  {awards.length < 5 && (
                    <button
                      type="button"
                      onClick={handleAddAwardRow}
                      className="w-full py-2 rounded-xl border border-dashed border-[#91A982] text-[#5B7350] text-[12.5px] font-medium flex items-center justify-center gap-1 hover:bg-[#E8EFE3]/40 cursor-pointer"
                    >
                      <span>添加奖项</span>
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3.5 bg-white border-t border-[#E8EFE3] grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="py-2.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[13.5px] font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-full bg-[#E99A68] text-[#42483F] text-[13.5px] font-semibold cursor-pointer"
                >
                  发布挑战
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
