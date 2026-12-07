import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  Check,
  Flame,
  Heart,
  Plus,
  Share2,
  Trash2,
  Trophy,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FOOD_IMAGES } from '../../data/kitchenData';
import type { ChallengeAward, ChallengeItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface FoodChallengePageProps {
  challenges: ChallengeItem[];
  joinedChallengeIds: string[];
  likedChallengeIds: string[];
  favoritedChallengeIds: string[];
  onBack: () => void;
  onToggleJoin: (id: string) => void;
  onToggleLike: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onCreateChallenge: (challenge: ChallengeItem) => void;
}

const RANK_LABELS = ['一等奖', '二等奖', '三等奖', '四等奖', '五等奖'];
const EQUIPMENT_OPTIONS = ['不限厨具', '电饭锅', '烤箱', '砂锅', '空气炸锅', '炒锅'];

function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}w`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export const FoodChallengePage: React.FC<FoodChallengePageProps> = ({
  challenges,
  joinedChallengeIds,
  likedChallengeIds,
  favoritedChallengeIds,
  onBack,
  onToggleJoin,
  onToggleLike,
  onToggleFavorite,
  onCreateChallenge,
}) => {
  const [filter, setFilter] = useState<'all' | 'official' | 'user'>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<ChallengeItem | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Form state for 1-4 发起挑战
  const [title, setTitle] = useState('');
  const [ruleSummary, setRuleSummary] = useState('');
  const [equipmentTag, setEquipmentTag] = useState('电饭锅');
  const [awards, setAwards] = useState<ChallengeAward[]>([
    { rank: '一等奖', prize: '' },
    { rank: '二等奖', prize: '' },
  ]);

  const filtered = challenges.filter((c) => {
    if (filter === 'official') return c.isOfficial;
    if (filter === 'user') return !c.isOfficial;
    return true;
  });

  const handleShare = (ch: ChallengeItem) => {
    setShareToast(`已复制「${ch.title}」挑战链接`);
    window.setTimeout(() => setShareToast(null), 2000);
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

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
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
                    onClick={() => setSelectedDetail(ch)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelectedDetail(ch);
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

                  {/* Top-right action icons matching PDF 1-3 */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleLike(ch.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                        isLiked ? 'bg-[#FDF0EA] text-[#E99A68]' : 'text-[#8A9185] hover:bg-[#FAFAF6]'
                      }`}
                      aria-label="点赞挑战"
                    >
                      <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(ch.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                        isFav ? 'bg-[#E8EFE3] text-[#5B7350]' : 'text-[#8A9185] hover:bg-[#FAFAF6]'
                      }`}
                      aria-label="收藏挑战"
                    >
                      <Bookmark className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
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
                  <div className="flex items-center gap-3 text-[11.5px] text-[#7B8376] tabular-nums">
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
                    <span>总赞 {formatCount(ch.likes + (isLiked ? 1 : 0))}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleJoin(ch.id)}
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

      {/* Share feedback toast */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#42483F] text-white text-[12px] px-4 py-2 rounded-full shadow-lg whitespace-nowrap"
          >
            {shareToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Challenge Rules & Awards Detail Modal */}
      <AnimatePresence>
        {selectedDetail && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDetail(null)}
              className="absolute inset-0 bg-[#42483F]/30 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] p-4 max-h-[75%] overflow-y-auto space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F]">{selectedDetail.title}</h3>
                <button
                  type="button"
                  onClick={() => setSelectedDetail(null)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[13px] text-[#687063] leading-relaxed">
                {selectedDetail.ruleSummary}
              </p>
              <div className="bg-[#E8EFE3]/65 rounded-[16px] p-3 space-y-2">
                <div className="text-[13px] font-bold text-[#42483F] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#E99A68]" />
                  <span>挑战奖项设置</span>
                </div>
                {selectedDetail.awards.map((a) => (
                  <div
                    key={a.rank}
                    className="flex items-center justify-between text-[12.5px] bg-white rounded-xl px-3 py-2"
                  >
                    <span className="font-semibold text-[#5B7350]">{a.rank}</span>
                    <span className="text-[#42483F]">{a.prize}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onToggleJoin(selectedDetail.id);
                  setSelectedDetail(null);
                }}
                className="w-full py-2.5 rounded-full bg-[#E99A68] text-[#42483F] text-[13.5px] font-semibold cursor-pointer"
              >
                {joinedChallengeIds.includes(selectedDetail.id) ? '已报名参与' : '立即参加挑战'}
              </button>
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
