import React, { useState } from 'react';
import {
  Award,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Heart,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CHEF_HAT_IMAGE,
  CHEF_HUMAN_IMAGE,
  FOOD_IMAGES,
  MOOD_OPTIONS,
} from '../../data/kitchenData';
import type {
  AssistantForm,
  ChallengeItem,
  CommunityPost,
  CreativeRecipeItem,
  MoodId,
  Recipe,
  RecipeCheckIn,
  ShowcaseProduct,
} from '../../types/kitchen';

interface ProfileHubPageProps {
  city: string;
  selectedMood: MoodId | null;
  completedChallengeCount: number;
  assistantForm: AssistantForm;
  posts: CommunityPost[];
  allRecipes: Recipe[];
  creativeRecipes: CreativeRecipeItem[];
  challenges: ChallengeItem[];
  likedPostIds: string[];
  favoritedPostIds: string[];
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  likedCreativeIds: string[];
  favoritedCreativeIds: string[];
  likedChallengeIds: string[];
  favoritedChallengeIds: string[];
  checkIns: RecipeCheckIn[];
  showcaseItems: ShowcaseProduct[];
  onToggleAssistantForm: () => void;
  onOpenLearning: (recipe: Recipe) => void;
  onOpenChallengesPage: () => void;
  onPublishWork: (draft: { title: string; content: string; image: string }) => void;
  onAddManualCheckIn: (draft: { title: string; note: string; image: string }) => void;
  onAddShowcaseItem: (item: ShowcaseProduct) => void;
  onToggleShowcaseOnSale: (id: string) => void;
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

export const ProfileHubPage: React.FC<ProfileHubPageProps> = ({
  city,
  selectedMood,
  completedChallengeCount,
  assistantForm,
  posts,
  allRecipes,
  creativeRecipes,
  challenges,
  likedPostIds,
  favoritedPostIds,
  likedRecipeIds,
  savedRecipeIds,
  likedCreativeIds,
  favoritedCreativeIds,
  likedChallengeIds,
  favoritedChallengeIds,
  checkIns,
  showcaseItems,
  onToggleAssistantForm,
  onOpenLearning,
  onOpenChallengesPage,
  onPublishWork,
  onAddManualCheckIn,
  onAddShowcaseItem,
  onToggleShowcaseOnSale,
}) => {
  const [nickname, setNickname] = useState('小厨 · 掌饭生活家');
  const [bio, setBio] = useState('把一日三餐煮出温柔烟火气');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draftNickname, setDraftNickname] = useState(nickname);
  const [draftBio, setDraftBio] = useState(bio);

  const [mainTab, setMainTab] = useState<'works' | 'saved' | 'likes' | 'checkin'>('works');
  const [subCollectionTab, setSubCollectionTab] = useState<'notes' | 'recipes' | 'challenges'>('recipes');

  // 橱窗弹窗
  const [isShowcaseOpen, setIsShowcaseOpen] = useState(false);
  const [scTitle, setScTitle] = useState('');
  const [scCategory, setScCategory] = useState<'食材' | '水果' | '创新菜谱'>('食材');
  const [scPrice, setScPrice] = useState('16.8');

  // 底部 + 快速发布/打卡弹窗
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickMode, setQuickMode] = useState<'work' | 'checkin'>('work');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickNote, setQuickNote] = useState('');

  const moodObj = MOOD_OPTIONS.find((m) => m.id === selectedMood);
  const myWorks = posts.filter((p) => p.isMyWork);
  const totalLikesReceived = myWorks.reduce(
    (sum, p) => sum + p.likes + (likedPostIds.includes(p.id) ? 1 : 0),
    60
  );

  // 4-3 收藏 / 点赞数据源联动
  const targetPostIds = mainTab === 'saved' ? favoritedPostIds : likedPostIds;
  const targetRecipeIds = mainTab === 'saved' ? savedRecipeIds : likedRecipeIds;
  const targetCreativeIds = mainTab === 'saved' ? favoritedCreativeIds : likedCreativeIds;
  const targetChallengeIds = mainTab === 'saved' ? favoritedChallengeIds : likedChallengeIds;

  const matchedPosts = posts.filter((p) => targetPostIds.includes(p.id));
  const matchedRecipes = allRecipes.filter((r) => targetRecipeIds.includes(r.id));
  const matchedCreatives = creativeRecipes.filter((c) => targetCreativeIds.includes(c.id));
  const matchedChallenges = challenges.filter((c) => targetChallengeIds.includes(c.id));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftNickname.trim()) setNickname(draftNickname.trim());
    if (draftBio.trim()) setBio(draftBio.trim());
    setIsEditingProfile(false);
  };

  const handleAddShowcase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scTitle.trim()) return;
    onAddShowcaseItem({
      id: `sc-${Date.now()}`,
      title: scTitle.trim(),
      category: scCategory,
      price: Math.max(1, Number(scPrice) || 9.9),
      stock: 20,
      onSale: true,
      image:
        scCategory === '水果'
          ? FOOD_IMAGES.roastedChestnuts
          : scCategory === '创新菜谱'
            ? FOOD_IMAGES.pearDrink
            : FOOD_IMAGES.contestBanner,
    });
    setScTitle('');
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    if (quickMode === 'work') {
      onPublishWork({
        title: quickTitle.trim(),
        content: quickNote.trim() || '认真做好每一顿饭，生活也会变得更香甜。',
        image: FOOD_IMAGES.contestBanner,
      });
      setMainTab('works');
    } else {
      onAddManualCheckIn({
        title: quickTitle.trim(),
        note: quickNote.trim() || '按时吃饭打卡 +1，今日厨艺更进一步！',
        image: FOOD_IMAGES.bokchoyDish,
      });
      setMainTab('checkin');
    }
    setQuickTitle('');
    setQuickNote('');
    setIsQuickAddOpen(false);
  };

  return (
    <div className="px-4 pt-3 pb-28 space-y-3.5 relative">
      {/* 顶部个人资料卡（对齐 4-2 / 4-3 / 4-4） */}
      <section className="bg-[#E8EFE3]/80 rounded-[24px] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onToggleAssistantForm}
              title="点击切换小厨形象"
              className="w-14 h-14 rounded-full bg-white/85 p-1 flex items-center justify-center shrink-0 border border-white shadow-xs cursor-pointer"
            >
              <img
                src={assistantForm === 'hat' ? CHEF_HAT_IMAGE : CHEF_HUMAN_IMAGE}
                alt="用户头像"
                className="w-full h-full object-contain"
              />
            </button>
            <div className="min-w-0">
              <h1 className="text-[17px] font-bold text-[#42483F] truncate">{nickname}</h1>
              <div className="text-[11px] text-[#7A8375] tabular-nums">
                ID: 123456 · {city} {moodObj ? `· 心情「${moodObj.label}」` : ''}
              </div>
              <p className="text-[12px] text-[#5C6657] mt-1 line-clamp-1">{bio}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDraftNickname(nickname);
                setDraftBio(bio);
                setIsEditingProfile(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#42483F] text-[11px] font-semibold cursor-pointer hover:bg-[#FAFAF6]"
            >
              <Edit3 className="w-3 h-3" />
              <span>编辑主页</span>
            </button>
            <button
              type="button"
              onClick={() => setIsShowcaseOpen(true)}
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
            <div className="text-[15px] font-bold text-[#42483F] tabular-nums">1</div>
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
                onClick={() => {
                  setQuickMode('work');
                  setIsQuickAddOpen(true);
                }}
                className="px-4 py-1.5 rounded-full bg-[#E99A68] text-[#42483F] text-[12px] font-bold cursor-pointer"
              >
                去发布作品
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {myWorks.map((work) => (
                <article
                  key={work.id}
                  className="bg-white rounded-[18px] overflow-hidden border border-[#E8EFE3]"
                >
                  <img
                    src={work.image}
                    alt={work.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <div className="p-2.5">
                    <h3 className="text-[12.5px] font-bold text-[#42483F] line-clamp-1">
                      {work.title}
                    </h3>
                    <div className="flex items-center justify-between text-[10.5px] text-[#8A9185] mt-1">
                      <span>{work.timeAgo}</span>
                      <span className="inline-flex items-center gap-0.5 text-[#E99A68]">
                        <Heart className="w-3 h-3 fill-current" />
                        {work.likes + (likedPostIds.includes(work.id) ? 1 : 0)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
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
                matchedPosts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] flex items-center gap-3"
                  >
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-16 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold text-[#42483F] truncate">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-[#8A9185] mt-0.5">
                        {p.user} · {p.topicTag ?? p.city}
                      </div>
                    </div>
                    {mainTab === 'saved' ? (
                      <Bookmark className="w-4 h-4 text-[#91A982] fill-current shrink-0" />
                    ) : (
                      <Heart className="w-4 h-4 text-[#E99A68] fill-current shrink-0" />
                    )}
                  </div>
                ))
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
                onClick={() => {
                  setQuickMode('checkin');
                  setIsQuickAddOpen(true);
                }}
                className="text-[11.5px] font-semibold text-[#E99A68] cursor-pointer"
              >
                + 记一笔打卡
              </button>
            </div>
            {checkIns.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] flex items-center gap-3"
              >
                <img
                  src={item.image}
                  alt={item.recipeTitle}
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-bold text-[#42483F] truncate">
                      {item.recipeTitle}
                    </span>
                    <span className="text-[10.5px] text-[#8A9185] shrink-0">{item.dateStr}</span>
                  </div>
                  <p className="text-[11.5px] text-[#687063] line-clamp-2 mt-0.5">{item.note}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 底部居中「+」按钮（呼应 4-2 / 4-3 / 4-4 线框底部 + 号） */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => {
            setQuickMode(mainTab === 'checkin' ? 'checkin' : 'work');
            setIsQuickAddOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13px] font-bold shadow-sm cursor-pointer transition-colors"
          aria-label="发布作品或记录打卡"
        >
          <Plus className="w-4 h-4" />
          <span>{mainTab === 'checkin' ? '新增饮食打卡' : '发布美食作品'}</span>
        </button>
      </div>

      {/* 编辑主页弹窗 */}
      <AnimatePresence>
        {isEditingProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditingProfile(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onSubmit={handleSaveProfile}
              className="relative z-10 w-full max-w-[330px] bg-[#FAFAF6] rounded-[24px] p-4 border border-[#E8EFE3] shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15.5px] font-bold text-[#42483F]">编辑个人主页</h3>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={draftNickname}
                onChange={(e) => setDraftNickname(e.target.value)}
                placeholder="昵称"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px]"
              />
              <textarea
                rows={2}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                placeholder="个人简介"
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px] resize-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#91A982] text-white text-[13px] font-bold cursor-pointer"
              >
                保存资料
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* 橱窗售卖弹窗（食材 / 水果 / 创新菜谱） */}
      <AnimatePresence>
        {isShowcaseOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsShowcaseOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              className="relative z-10 w-full max-w-[375px] max-h-[82dvh] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 border border-[#E8EFE3] shadow-2xl flex flex-col gap-3"
              role="dialog"
              aria-label="我的个人橱窗"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-[#E99A68]" />
                  <div>
                    <h3 className="text-[16px] font-bold text-[#42483F]">我的小厨橱窗</h3>
                    <p className="text-[11px] text-[#8A9185]">可上架售卖食材、应季水果或创新菜谱（模拟演示）</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsShowcaseOpen(false)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-2">
                {showcaseItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-[16px] p-2.5 border border-[#E8EFE3] flex items-center gap-3"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[10.5px] text-[#5B7350]">{item.category}</div>
                      <div className="text-[13px] font-bold text-[#42483F] truncate">
                        {item.title}
                      </div>
                      <div className="text-[12px] font-bold text-[#E99A68] tabular-nums">
                        ¥{item.price} · 库存 {item.stock}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleShowcaseOnSale(item.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                        item.onSale
                          ? 'bg-[#E8EFE3] text-[#5B7350]'
                          : 'bg-[#FAFAF6] text-[#8A9185] border border-[#E8EFE3]'
                      }`}
                    >
                      {item.onSale ? '在售中' : '已下架'}
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddShowcase}
                className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] space-y-2"
              >
                <div className="text-[12px] font-bold text-[#42483F] flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#E99A68]" />
                  <span>上架新商品到橱窗</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['食材', '水果', '创新菜谱'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setScCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                        scCategory === cat
                          ? 'bg-[#91A982] text-white font-semibold'
                          : 'bg-[#FAFAF6] text-[#5C6657]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={scTitle}
                    onChange={(e) => setScTitle(e.target.value)}
                    placeholder="商品或菜谱名称"
                    className="flex-1 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-2.5 py-1.5 text-[12px]"
                  />
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    value={scPrice}
                    onChange={(e) => setScPrice(e.target.value)}
                    className="w-16 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-2 py-1.5 text-[12px] tabular-nums"
                    aria-label="价格"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-[#E99A68] text-[#42483F] text-[12px] font-bold cursor-pointer shrink-0"
                  >
                    上架
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 快速发布作品 / 记一笔打卡弹窗 */}
      <AnimatePresence>
        {isQuickAddOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsQuickAddOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              onSubmit={handleQuickSubmit}
              className="relative z-10 w-full max-w-[360px] bg-[#FAFAF6] rounded-t-[26px] sm:rounded-[26px] p-4 border border-[#E8EFE3] shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#E99A68]" />
                  <h3 className="text-[15.5px] font-bold text-[#42483F]">
                    {quickMode === 'work' ? '发表美食作品' : '记录饮食打卡'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="w-7 h-7 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQuickMode('work')}
                  className={`py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                    quickMode === 'work'
                      ? 'bg-[#91A982] text-white'
                      : 'bg-[#E8EFE3] text-[#5C6657]'
                  }`}
                >
                  发到作品墙
                </button>
                <button
                  type="button"
                  onClick={() => setQuickMode('checkin')}
                  className={`py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                    quickMode === 'checkin'
                      ? 'bg-[#91A982] text-white'
                      : 'bg-[#E8EFE3] text-[#5C6657]'
                  }`}
                >
                  记入打卡日历
                </button>
              </div>

              <input
                type="text"
                required
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder={quickMode === 'work' ? '今天做了什么美食？' : '今日打卡菜品名称'}
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px]"
              />
              <textarea
                rows={2}
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder="写一句口感、心得或下厨小记..."
                className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px] resize-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#E99A68] text-[#42483F] text-[13.5px] font-bold cursor-pointer"
              >
                {quickMode === 'work' ? '确认发布作品' : '完成今日打卡'}
              </button>
            </motion.form>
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
