import React, { useState } from 'react';
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Edit3,
  FileEdit,
  Headphones,
  Heart,
  History,
  Layers,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Play,
  Plus,
  ReceiptText,
  ScanLine,
  Settings,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Store,
  Trophy,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CHEF_HAT_IMAGE,
  CHEF_HUMAN_IMAGE,
  MOOD_OPTIONS,
} from '../../data/kitchenData';
import type {
  AssistantForm,
  ChallengeItem,
  CommunityMediaItem,
  CommunityPost,
  CreativeRecipeItem,
  MoodId,
  ProfileDrawerMenuKey,
  Recipe,
  RecipeCheckIn,
} from '../../types/kitchen';
import { CommunityComposePage } from './CommunityComposePage';

type ProfileMainTab = 'works' | 'saved' | 'likes' | 'checkin';

interface ProfileHubPageProps {
  nickname: string;
  bio: string;
  kitchenId: string;
  avatarUrl?: string;
  coverImage?: string;
  followingCount: number;
  city: string;
  selectedMood: MoodId | null;
  completedChallengeCount: number;
  assistantForm: AssistantForm;
  posts: CommunityPost[];
  allRecipes: Recipe[];
  creativeRecipes: CreativeRecipeItem[];
  challenges: ChallengeItem[];
  joinedChallengeIds: string[];
  isPostDetailOpen?: boolean;
  likedPostIds: string[];
  favoritedPostIds: string[];
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  likedCreativeIds: string[];
  favoritedCreativeIds: string[];
  likedChallengeIds: string[];
  favoritedChallengeIds: string[];
  checkIns: RecipeCheckIn[];
  activeMainTab?: ProfileMainTab;
  onMainTabChange?: (tab: ProfileMainTab) => void;
  onOpenCityPicker?: () => void;
  onToggleAssistantForm: () => void;
  onOpenEditProfile: () => void;
  onOpenShowcase: () => void;
  onOpenDrawerPage: (key: ProfileDrawerMenuKey) => void;
  onOpenLearning: (recipe: Recipe) => void;
  onOpenChallengesPage: () => void;
  onAddPost: (draft: {
    title: string;
    content: string;
    topicTag: string;
    mediaType: 'image' | 'video';
    mediaItems?: CommunityMediaItem[];
    image: string;
    challengeId?: string;
  }) => void;
  onOpenCheckInCompose: () => void;
  onOpenPostDetail: (postId: string) => void;
  onOpenDailyChallenge?: () => void;
}

const WEEK_DAYS = [
  { label: '一', checked: true },
  { label: '二', checked: true },
  { label: '三', checked: false },
  { label: '四', checked: true },
  { label: '五', checked: true },
  { label: '六', checked: true },
  { label: '日', checked: true },
];

interface DrawerMenuMeta {
  key: ProfileDrawerMenuKey;
  label: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const DRAWER_PRIMARY_ITEMS: DrawerMenuMeta[] = [
  {
    key: 'personalization',
    label: '个性化设置',
    desc: '管理口味偏好、饮食忌口与推荐提醒',
    Icon: SlidersHorizontal,
  },
  {
    key: 'add-friends',
    label: '添加好友',
    desc: '搜索厨友号、添加好友并管理互动关系',
    Icon: UserPlus,
  },
  {
    key: 'drafts',
    label: '我的草稿',
    desc: '查看、继续编辑或发布已保存的作品草稿',
    Icon: FileEdit,
  },
  {
    key: 'history',
    label: '浏览记录',
    desc: '回看近期访问过的食谱、帖子与创意菜品',
    Icon: History,
  },
  {
    key: 'orders',
    label: '订单',
    desc: '查看市集与橱窗订单详情及物流状态',
    Icon: ReceiptText,
  },
  {
    key: 'cart',
    label: '购物车',
    desc: '管理已加购商品，勾选后结算生成订单',
    Icon: ShoppingCart,
  },
  {
    key: 'guidelines',
    label: '社区公约',
    desc: '阅读掌饭小厨社区规范与互动准则',
    Icon: ShieldCheck,
  },
];

const DRAWER_FOOTER_ITEMS: DrawerMenuMeta[] = [
  {
    key: 'scan',
    label: '扫一扫',
    desc: '扫描好友名片码或生成我的专属名片码',
    Icon: ScanLine,
  },
  {
    key: 'support',
    label: '联系客服',
    desc: '浏览常见帮助或转接小厨在线助手',
    Icon: Headphones,
  },
  {
    key: 'settings',
    label: '设置',
    desc: '管理账号信息、通知推送与本地缓存',
    Icon: Settings,
  },
];

export const ProfileHubPage: React.FC<ProfileHubPageProps> = ({
  nickname,
  bio,
  kitchenId,
  avatarUrl,
  coverImage,
  followingCount,
  city,
  selectedMood,
  completedChallengeCount,
  assistantForm,
  posts,
  allRecipes,
  creativeRecipes,
  challenges,
  joinedChallengeIds,
  isPostDetailOpen = false,
  likedPostIds,
  favoritedPostIds,
  likedRecipeIds,
  savedRecipeIds,
  likedCreativeIds,
  favoritedCreativeIds,
  likedChallengeIds,
  favoritedChallengeIds,
  checkIns,
  activeMainTab,
  onMainTabChange,
  onOpenCityPicker,
  onToggleAssistantForm,
  onOpenEditProfile,
  onOpenShowcase,
  onOpenDrawerPage,
  onOpenLearning,
  onOpenChallengesPage,
  onAddPost,
  onOpenCheckInCompose,
  onOpenPostDetail,
  onOpenDailyChallenge,
}) => {
  const [localMainTab, setLocalMainTab] = useState<ProfileMainTab>('works');
  const mainTab = activeMainTab ?? localMainTab;
  const setMainTab = (next: ProfileMainTab) => {
    setLocalMainTab(next);
    onMainTabChange?.(next);
  };
  const [subCollectionTab, setSubCollectionTab] = useState<'notes' | 'recipes' | 'challenges'>('recipes');

  // 与社区共用的全屏发表作品页面
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  // 汉堡菜单抽屉
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedDrawerMenu, setSelectedDrawerMenu] = useState<ProfileDrawerMenuKey | null>(null);

  // 打卡详情查看弹窗
  const [selectedCheckIn, setSelectedCheckIn] = useState<RecipeCheckIn | null>(null);

  const handleOpenDrawerItem = (key: ProfileDrawerMenuKey) => {
    setSelectedDrawerMenu(key);
    setIsDrawerOpen(false);
    onOpenDrawerPage(key);
  };

  const moodObj = MOOD_OPTIONS.find((m) => m.id === selectedMood);
  const myWorks = posts.filter((p) => p.isMyWork);
  const privateWorksCount = myWorks.filter((w) => w.visibility === 'private').length;
  const totalLikesReceived = myWorks.reduce(
    (sum, p) => sum + p.likes + (likedPostIds.includes(p.id) ? 1 : 0),
    60
  );

  // 4-3 收藏 / 点赞数据源联动
  const targetPostIds = mainTab === 'saved' ? favoritedPostIds : likedPostIds;
  const targetRecipeIds = mainTab === 'saved' ? savedRecipeIds : likedRecipeIds;
  const targetCreativeIds = mainTab === 'saved' ? favoritedCreativeIds : likedCreativeIds;
  const targetChallengeIds = mainTab === 'saved' ? favoritedChallengeIds : likedChallengeIds;

  const matchedPosts = posts.filter(
    (p) => targetPostIds.includes(p.id) && (p.isMyWork || p.visibility !== 'private')
  );
  const matchedRecipes = allRecipes.filter((r) => targetRecipeIds.includes(r.id));
  const matchedCreatives = creativeRecipes.filter((c) => targetCreativeIds.includes(c.id));
  const matchedChallenges = challenges.filter((c) => targetChallengeIds.includes(c.id));

  return (
    <div className="px-4 pt-3 pb-28 space-y-3.5 relative">
      {/* 顶部个人资料卡（对齐 4-2 / 4-3 / 4-4） */}
      <section className="relative overflow-hidden bg-[#E8EFE3]/80 rounded-[24px] p-4 space-y-3">
        {coverImage &&
          (coverImage.startsWith('preset:') ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-45 pointer-events-none"
              style={{ background: coverImage.slice('preset:'.length) }}
            />
          ) : (
            <img
              src={coverImage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-22 pointer-events-none"
            />
          ))}
        <div className="relative z-10 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onToggleAssistantForm}
                title="点击切换小厨形象"
                className={`w-14 h-14 rounded-full bg-white/85 flex items-center justify-center shrink-0 border border-white shadow-xs cursor-pointer overflow-hidden ${
                  avatarUrl ? 'p-0' : 'p-1'
                }`}
              >
                <img
                  src={avatarUrl || (assistantForm === 'hat' ? CHEF_HAT_IMAGE : CHEF_HUMAN_IMAGE)}
                  alt="用户头像"
                  className={`w-full h-full ${avatarUrl ? 'object-cover' : 'object-contain'}`}
                />
              </button>
            <div className="min-w-0">
              <h1 className="text-[17px] font-bold text-[#42483F] truncate">{nickname}</h1>
              <div className="text-[11px] text-[#7A8375] tabular-nums flex items-center gap-1 flex-wrap mt-0.5">
                <span>ID: {kitchenId} ·</span>
                {onOpenCityPicker ? (
                  <button
                    type="button"
                    onClick={onOpenCityPicker}
                    aria-label="切换城市"
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/85 hover:bg-white text-[#5B7350] font-semibold cursor-pointer transition-colors"
                  >
                    <MapPin className="w-3 h-3 text-[#E99A68]" />
                    <span>{city}</span>
                  </button>
                ) : (
                  <span>{city}</span>
                )}
                {moodObj ? <span>· 心情「{moodObj.label}」</span> : null}
              </div>
              <p className="text-[12px] text-[#5C6657] mt-1 line-clamp-1">{bio}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenEditProfile}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#42483F] text-[11px] font-semibold cursor-pointer hover:bg-[#FAFAF6]"
              >
                <Edit3 className="w-3 h-3" />
                <span>编辑主页</span>
              </button>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="打开侧边菜单"
                title="更多功能"
                className="w-7 h-7 rounded-full bg-white hover:bg-[#FAFAF6] text-[#42483F] flex items-center justify-center cursor-pointer transition-colors shadow-2xs"
              >
                <Menu className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenShowcase}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E99A68] text-[#42483F] text-[11px] font-bold cursor-pointer hover:bg-[#e18d58]"
            >
              <Store className="w-3 h-3" />
              <span>橱窗</span>
            </button>
          </div>
        </div>

        {/* 关注 · 粉丝 · 获赞 */}
        <div className="grid grid-cols-3 gap-2 text-center pt-1">
          <div className="bg-white/85 rounded-2xl py-2">
            <div className="text-[15px] font-bold text-[#42483F] tabular-nums">{followingCount}</div>
            <div className="text-[10.5px] text-[#8A9185]">关注</div>
          </div>
          <div className="bg-white/85 rounded-2xl py-2">
            <div className="text-[15px] font-bold text-[#42483F] tabular-nums">128</div>
            <div className="text-[10.5px] text-[#8A9185]">粉丝</div>
          </div>
          <div className="bg-white/85 rounded-2xl py-2">
            <div className="text-[15px] font-bold text-[#E99A68] tabular-nums">
              {totalLikesReceived}
            </div>
            <div className="text-[10.5px] text-[#8A9185]">获赞</div>
          </div>
        </div>

        {/* 美食墙 / 小厨荣誉栏 */}
        <div className="bg-white/80 rounded-2xl px-3 py-2 flex items-center justify-between text-[11.5px]">
          <div className="flex items-center gap-1.5 text-[#42483F] font-semibold">
            <Award className="w-4 h-4 text-[#E99A68]" />
            <span>美食墙 · 见习小厨 Lv.3</span>
          </div>
          <span className="text-[#5B7350] font-medium tabular-nums">
            今日挑战 {completedChallengeCount}/3 · 打卡 {checkIns.length} 次
          </span>
        </div>
        </div>
      </section>

      {/* 主标签栏：作品 | 收藏 | 点赞 | 打卡 */}
      <div className="bg-white rounded-2xl p-1 border border-[#E8EFE3] grid grid-cols-4 gap-1">
        {[
          { key: 'works' as const, label: '作品' },
          { key: 'saved' as const, label: '收藏' },
          { key: 'likes' as const, label: '点赞' },
          { key: 'checkin' as const, label: '打卡' },
        ].map((tab) => {
          const active = mainTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMainTab(tab.key)}
              className={`py-1.5 rounded-xl text-[12.5px] font-semibold cursor-pointer transition-colors ${
                active ? 'bg-[#91A982] text-white' : 'text-[#5C6657] hover:bg-[#FAFAF6]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4-2 我的（作品页） */}
      {mainTab === 'works' && (
        <section className="space-y-2.5">
          {myWorks.length === 0 ? (
            <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-2.5">
              <p className="text-[13.5px] font-medium text-[#8A9185]">快来发表你的第一份美食作品吧！</p>
              <button
                type="button"
                onClick={() => setIsComposerOpen(true)}
                className="px-4 py-1.5 rounded-full bg-[#E99A68] text-[#42483F] text-[12px] font-bold cursor-pointer"
              >
                去发布作品
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-0.5 text-[11.5px] text-[#7A8375]">
                <span className="font-semibold text-[#42483F]">
                  我的作品（{myWorks.length}）
                </span>
                {privateWorksCount > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[#A45D41] font-medium">
                    <Lock className="w-3 h-3" />
                    <span>{privateWorksCount} 篇仅自己可见</span>
                  </span>
                ) : (
                  <span>点击作品可查看与管理</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {myWorks.map((work) => {
                  const coverMedia = work.mediaItems?.[0];
                  const isCoverVideo = coverMedia
                    ? coverMedia.type === 'video'
                    : work.mediaType === 'video' && work.image.startsWith('blob:');
                  const totalMediaCount = work.mediaItems?.length ?? 1;
                  const isPrivateWork = work.visibility === 'private';
                  const commentTotal = (work.commentsList?.length ?? 0) + work.comments;

                  return (
                    <article
                      key={work.id}
                      onClick={() => onOpenPostDetail(work.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenPostDetail(work.id);
                        }
                      }}
                      className="bg-white rounded-[18px] overflow-hidden border border-[#E8EFE3] hover:border-[#91A982]/65 transition-colors cursor-pointer text-left shadow-[0_2px_8px_rgba(66,72,63,0.03)]"
                    >
                      <div className="relative aspect-[4/3] bg-[#E8EFE3]">
                        {isCoverVideo ? (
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
                            className="w-full h-full object-cover"
                          />
                        )}

                        {isPrivateWork && (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#42483F]/80 backdrop-blur-xs text-white text-[9.5px] font-semibold inline-flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" />
                            <span>仅自己可见</span>
                          </span>
                        )}

                        {totalMediaCount > 1 ? (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[9.5px] inline-flex items-center gap-0.5 tabular-nums">
                            <Layers className="w-2.5 h-2.5" />
                            <span>{totalMediaCount}</span>
                          </span>
                        ) : (
                          work.mediaType === 'video' && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[9.5px] inline-flex items-center gap-0.5">
                              <Play className="w-2.5 h-2.5 fill-current" />
                              <span>视频</span>
                            </span>
                          )
                        )}
                      </div>

                      <div className="p-2.5">
                        <h3 className="text-[12.5px] font-bold text-[#42483F] line-clamp-1">
                          {work.title}
                        </h3>
                        <div className="flex items-center justify-between text-[10.5px] text-[#8A9185] mt-1 tabular-nums">
                          <span className="truncate">{work.timeAgo}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="inline-flex items-center gap-0.5 text-[#E99A68]">
                              <Heart className="w-3 h-3 fill-current" />
                              {work.likes + (likedPostIds.includes(work.id) ? 1 : 0)}
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              <MessageCircle className="w-3 h-3" />
                              {commentTotal}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}

      {/* 4-3 我的（收藏 / 点赞页）：笔记 | 食谱 | 挑战 */}
      {(mainTab === 'saved' || mainTab === 'likes') && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            {[
              { key: 'notes' as const, label: '笔记' },
              { key: 'recipes' as const, label: '食谱' },
              { key: 'challenges' as const, label: '挑战' },
            ].map((sub) => {
              const active = subCollectionTab === sub.key;
              return (
                <button
                  key={sub.key}
                  type="button"
                  onClick={() => setSubCollectionTab(sub.key)}
                  className={`px-3.5 py-1 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#E8EFE3] text-[#42483F] font-bold border border-[#91A982]'
                      : 'bg-white text-[#8A9185] border border-[#E8EFE3]'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>

          {subCollectionTab === 'notes' && (
            <div className="space-y-2">
              {matchedPosts.length === 0 ? (
                <EmptyCollectionHint
                  label={mainTab === 'saved' ? '还没有收藏过社区笔记' : '还没有点赞过社区笔记'}
                />
              ) : (
                matchedPosts.map((p) => {
                  const coverMedia = p.mediaItems?.[0];
                  const isCoverVideo = coverMedia
                    ? coverMedia.type === 'video'
                    : p.mediaType === 'video' && p.image.startsWith('blob:');
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenPostDetail(p.id)}
                      className="w-full text-left bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] hover:border-[#91A982]/60 flex items-center gap-3 cursor-pointer"
                    >
                      <div className="relative w-16 h-14 rounded-xl overflow-hidden bg-[#E8EFE3] shrink-0">
                        {isCoverVideo ? (
                          <video
                            src={coverMedia?.url ?? p.image}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover bg-black"
                          />
                        ) : (
                          <img
                            src={coverMedia?.url ?? p.image}
                            alt={p.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                        {p.mediaType === 'video' && (
                          <Play className="w-3 h-3 text-white fill-current absolute bottom-1 right-1 drop-shadow" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-[#42483F] truncate">
                            {p.title}
                          </span>
                          {p.visibility === 'private' && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-[#FDF0EA] text-[#A45D41] text-[9.5px] font-semibold shrink-0">
                              <Lock className="w-2.5 h-2.5" />
                              <span>私密</span>
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#8A9185] mt-0.5 truncate">
                          {p.user} · {p.topicTag ?? p.city}
                        </div>
                      </div>
                      {mainTab === 'saved' ? (
                        <Star className="w-4 h-4 text-[#91A982] fill-current shrink-0" />
                      ) : (
                        <Heart className="w-4 h-4 text-[#E99A68] fill-current shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}

          {subCollectionTab === 'recipes' && (
            <div className="space-y-2">
              {matchedRecipes.length === 0 && matchedCreatives.length === 0 ? (
                <EmptyCollectionHint
                  label={mainTab === 'saved' ? '还没有收藏过食谱' : '还没有点赞过食谱'}
                />
              ) : (
                <>
                  {matchedRecipes.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onOpenLearning(r)}
                      className="w-full text-left bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] flex items-center gap-3 cursor-pointer hover:border-[#91A982]/60"
                    >
                      <img
                        src={r.image}
                        alt={r.title}
                        className="w-16 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                          {r.title}
                        </div>
                        <div className="text-[11px] text-[#8A9185] mt-0.5">
                          {r.categoryLabel} · {r.duration}
                        </div>
                      </div>
                      <span className="text-[11px] text-[#5B7350] bg-[#E8EFE3] px-2.5 py-1 rounded-full font-medium shrink-0">
                        去学习
                      </span>
                    </button>
                  ))}
                  {matchedCreatives.map((c) => (
                    <div
                      key={c.id}
                      className="bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] flex items-center gap-3"
                    >
                      <img
                        src={c.image}
                        alt={c.title}
                        className="w-16 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                          {c.title}
                        </div>
                        <div className="text-[11px] text-[#8A9185] mt-0.5">
                          创意厨房 · {c.author}
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {subCollectionTab === 'challenges' && (
            <div className="space-y-2">
              {matchedChallenges.length === 0 ? (
                <EmptyCollectionHint
                  label={mainTab === 'saved' ? '还没有收藏过美食挑战' : '还没有点赞过美食挑战'}
                />
              ) : (
                matchedChallenges.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={onOpenChallengesPage}
                    className="w-full text-left bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] flex items-center gap-3 cursor-pointer"
                  >
                    <img
                      src={ch.image}
                      alt={ch.title}
                      className="w-16 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                        {ch.title}
                      </div>
                      <div className="text-[11px] text-[#8A9185] mt-0.5">
                        {ch.participants} 人参与 · {ch.equipmentTag}
                      </div>
                    </div>
                    <Trophy className="w-4 h-4 text-[#E99A68] shrink-0" />
                  </button>
                ))
              )}
            </div>
          )}
        </section>
      )}

      {/* 4-4 我的（打卡页） */}
      {mainTab === 'checkin' && (
        <section className="space-y-3">
          {/* 本周做饭打卡日历条 */}
          <div className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#42483F]">
                <CalendarDays className="w-4 h-4 text-[#91A982]" />
                <span>本周饮食打卡日历</span>
              </div>
              <span className="text-[11.5px] font-semibold text-[#E99A68]">
                已累计 {checkIns.length + 10} 天
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {WEEK_DAYS.map((d) => (
                <div
                  key={d.label}
                  className={`rounded-xl py-2 flex flex-col items-center gap-1 ${
                    d.checked
                      ? 'bg-[#E8EFE3] text-[#42483F]'
                      : 'bg-[#FAFAF6] text-[#8A9185]'
                  }`}
                >
                  <span className="text-[10.5px] font-medium">周{d.label}</span>
                  {d.checked ? (
                    <CheckCircle2 className="w-4 h-4 text-[#91A982]" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-dashed border-[#C9D4C2]" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 历史做饭/饮食打卡记录 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-bold text-[#42483F]">做饭与饮食记录</h2>
              <button
                type="button"
                onClick={onOpenCheckInCompose}
                className="text-[11.5px] font-semibold text-[#E99A68] cursor-pointer"
              >
                + 记一笔打卡
              </button>
            </div>
            {checkIns.map((item) => {
              const firstMedia = item.mediaItems?.[0];
              const thumbUrl = firstMedia?.url || item.images?.[0] || item.image;
              const isCoverVideo = firstMedia?.type === 'video';
              const totalMediaCount =
                item.mediaItems?.length ?? item.images?.length ?? (thumbUrl ? 1 : 0);
              const extraMediaCount = totalMediaCount > 1 ? totalMediaCount - 1 : 0;
              const linkedPost = item.linkedPostId
                ? posts.find((p) => p.id === item.linkedPostId)
                : undefined;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedCheckIn(item)}
                  className="w-full text-left bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] hover:border-[#91A982]/60 transition-colors flex items-center gap-3 cursor-pointer"
                >
                  {thumbUrl ? (
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#E8EFE3] shrink-0">
                      {isCoverVideo ? (
                        <video
                          src={thumbUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover bg-black"
                        />
                      ) : (
                        <img
                          src={thumbUrl}
                          alt={item.recipeTitle}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {isCoverVideo && (
                        <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-[#42483F]/75 text-white flex items-center justify-center">
                          <Play className="w-2.5 h-2.5 fill-current" />
                        </span>
                      )}
                      {extraMediaCount > 0 && (
                        <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-[#42483F]/75 text-white text-[9px] tabular-nums">
                          +{extraMediaCount}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#F7EFE8] text-[#A45D41] flex items-center justify-center shrink-0">
                      <CalendarDays className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-[#42483F] truncate">
                        {item.recipeTitle}
                      </span>
                      <span className="text-[10.5px] text-[#8A9185] shrink-0">
                        {item.dateStr}
                      </span>
                    </div>
                    {(item.challengeTitle || item.moodLabel) && (
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        {item.moodLabel && (
                          <span className="inline-flex items-center px-1.5 py-0.2 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[10px] font-semibold">
                            心情 · {item.moodLabel}
                          </span>
                        )}
                        {item.challengeTitle && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-[#F7EFE8] text-[#A45D41] text-[10px] font-semibold">
                            <Trophy className="w-2.5 h-2.5" />
                            <span>挑战打卡 · {item.challengeTitle}</span>
                          </span>
                        )}
                        {linkedPost && (
                          <span className="text-[10px] text-[#5B7350] bg-[#E8EFE3] px-1.5 py-0.2 rounded-full">
                            已同步社区
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-[11.5px] text-[#687063] line-clamp-2 mt-0.5">
                      {item.note}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 作品页底部「+」发表美食作品悬浮按钮（与社区页面保持一致，仅作品页展示） */}
      {mainTab === 'works' &&
        !isComposerOpen &&
        !isPostDetailOpen &&
        !isDrawerOpen &&
        !selectedCheckIn && (
          <button
            type="button"
            onClick={() => setIsComposerOpen(true)}
            aria-label="发布美食作品"
            title="发布美食作品"
            className="fixed bottom-[82px] left-1/2 -translate-x-1/2 z-20 w-11 h-11 rounded-[13px] bg-[#91A982] hover:bg-[#829b72] active:scale-95 text-white shadow-[0_6px_18px_rgba(91,115,80,0.3)] border border-white/85 flex items-center justify-center transition-all cursor-pointer"
          >
            <Plus className="w-6 h-6" strokeWidth={2.5} />
          </button>
        )}

      {/* 与社区完全一致的独立全屏发表作品页面 */}
      <AnimatePresence>
        {isComposerOpen && (
          <CommunityComposePage
            challenges={challenges}
            joinedChallengeIds={joinedChallengeIds}
            onClose={() => setIsComposerOpen(false)}
            onPublish={(draft) => {
              onAddPost(draft);
              setIsComposerOpen(false);
              setMainTab('works');
            }}
          />
        )}
      </AnimatePresence>

      {/* 个人主页汉堡侧边栏抽屉（7 项主菜单 + 底部 3 项功能） */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsDrawerOpen(false)}
              className="absolute inset-0 bg-[#42483F]/30 backdrop-blur-[1.5px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              aria-label="个人主页功能抽屉"
              className="relative z-10 w-[78%] max-w-[296px] h-full bg-[#FAFAF6] border-l border-[#E8EFE3] shadow-[-12px_0_32px_rgba(66,72,63,0.16)] flex flex-col"
            >
              {/* 抽屉顶部 */}
              <div className="px-4 py-3.5 border-b border-[#E8EFE3] flex items-center justify-between shrink-0 bg-[#E8EFE3]/45">
                <div className="min-w-0">
                  <div className="text-[14.5px] font-bold text-[#42483F] truncate">{nickname}</div>
                  <div className="text-[11px] text-[#7A8375]">功能中心</div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="关闭侧边菜单"
                  className="w-7 h-7 rounded-full bg-white text-[#42483F] hover:bg-[#E8EFE3] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 上方 7 项主菜单 */}
              <nav className="flex-1 overflow-y-auto no-scrollbar py-2 px-2.5 space-y-1" aria-label="主功能列表">
                {DRAWER_PRIMARY_ITEMS.map(({ key, label, Icon }) => {
                  const isSelected = selectedDrawerMenu === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleOpenDrawerItem(key)}
                      aria-current={isSelected ? 'page' : undefined}
                      className={`w-full px-3 py-3 rounded-[14px] flex items-center justify-between text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8EFE3] text-[#42483F] font-bold shadow-2xs'
                          : 'text-[#42483F] hover:bg-white'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 ${
                            isSelected ? 'text-[#5B7350]' : 'text-[#687063]'
                          }`}
                        />
                        <span className="text-[13.5px] truncate">{label}</span>
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#5B7350]' : 'text-[#A2AA9D]'
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>

              {/* 底部横向 3 项入口：扫一扫 | 联系客服 | 设置 */}
              <div className="border-t border-[#E8EFE3] bg-white/80 px-2.5 py-3 grid grid-cols-3 gap-1.5 shrink-0">
                {DRAWER_FOOTER_ITEMS.map(({ key, label, Icon }) => {
                  const isSelected = selectedDrawerMenu === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleOpenDrawerItem(key)}
                      aria-current={isSelected ? 'page' : undefined}
                      className={`py-2 px-1 rounded-[12px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8EFE3] text-[#42483F] font-bold'
                          : 'text-[#5C6657] hover:bg-[#FAFAF6]'
                      }`}
                    >
                      <Icon
                        className={`w-[18px] h-[18px] ${
                          isSelected ? 'text-[#5B7350]' : 'text-[#5C6657]'
                        }`}
                      />
                      <span className="text-[11px] leading-tight">{label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 打卡详情弹窗（支持查看挑战关联、多图展示及社区作品跳转） */}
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
              aria-label="打卡详情"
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
                  aria-label="关闭打卡详情"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
                {selectedCheckIn.challengeTitle && (
                  <div className="rounded-xl bg-[#F7EFE8] px-3 py-2 flex items-center justify-between gap-2 text-[12px]">
                    <span className="inline-flex items-center gap-1.5 text-[#A45D41] font-semibold truncate">
                      <Trophy className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        今日挑战打卡：{selectedCheckIn.challengeTitle}
                      </span>
                    </span>
                    {onOpenDailyChallenge && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCheckIn(null);
                          onOpenDailyChallenge();
                        }}
                        className="text-[11px] font-semibold text-[#5B7350] hover:underline shrink-0 cursor-pointer"
                      >
                        进挑战页
                      </button>
                    )}
                  </div>
                )}

                {selectedCheckIn.moodLabel && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[11.5px] font-semibold">
                    <span>下厨心情：{selectedCheckIn.moodLabel}</span>
                  </div>
                )}

                {(() => {
                  const mediaList: CommunityMediaItem[] =
                    selectedCheckIn.mediaItems && selectedCheckIn.mediaItems.length > 0
                      ? selectedCheckIn.mediaItems
                      : (selectedCheckIn.images && selectedCheckIn.images.length > 0
                          ? selectedCheckIn.images
                          : selectedCheckIn.image
                            ? [selectedCheckIn.image]
                            : []
                        ).map((url, idx) => ({
                          id: `legacy-${selectedCheckIn.id}-${idx}`,
                          type: 'image' as const,
                          url,
                          name: `${selectedCheckIn.recipeTitle}-${idx + 1}`,
                        }));
                  if (mediaList.length === 0) return null;
                  return (
                    <div className="space-y-2">
                      {mediaList.map((item, idx) => (
                        <div
                          key={`${selectedCheckIn.id}-detail-${item.id}-${idx}`}
                          className="rounded-[16px] overflow-hidden bg-[#E8EFE3]/50 border border-[#E8EFE3]"
                        >
                          {item.type === 'video' ? (
                            <video
                              src={item.url}
                              controls
                              playsInline
                              muted
                              preload="metadata"
                              className="w-full h-auto max-h-[260px] object-contain mx-auto bg-black"
                            />
                          ) : (
                            <img
                              src={item.url}
                              alt={`${selectedCheckIn.recipeTitle} 附图 ${idx + 1}`}
                              className="w-full h-auto max-h-[260px] object-contain mx-auto"
                            />
                          )}
                        </div>
                      ))}
                      {selectedCheckIn.isLocalMedia && (
                        <p className="text-[11px] text-[#8A9185]">
                          提示：本地上传图片或视频仅在当前会话有效，页面刷新后不会保留。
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
                  if (linkedPost) {
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCheckIn(null);
                          onOpenPostDetail(linkedPost.id);
                        }}
                        className="w-full py-2 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350] text-[12.5px] font-semibold cursor-pointer"
                      >
                        已同步至社区作品「{linkedPost.title}」· 点击查看
                      </button>
                    );
                  }
                  return (
                    <div className="text-[11.5px] text-[#8A9185] text-center">
                      {selectedCheckIn.linkedPostId
                        ? '关联的社区作品已被删除（个人打卡记录仍完整保留）'
                        : '仅保存为个人打卡记录，未发布到社区'}
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EmptyCollectionHint: React.FC<{ label: string }> = ({ label }) => (
  <div className="bg-white rounded-[18px] p-6 text-center border border-[#E8EFE3] text-[12.5px] text-[#8A9185]">
    {label}，去首页或社区逛逛并点击收藏/点赞吧～
  </div>
);
