import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Heart,
  ImagePlus,
  Lock,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FOOD_IMAGES } from '../../data/kitchenData';
import { CREATIVE_SUBCATEGORIES } from '../../data/scene1Data';
import type { CreativeCategoryId, CreativeRecipeItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface CreativeKitchenPageProps {
  initialCategory: CreativeCategoryId;
  items: CreativeRecipeItem[];
  likedIds: string[];
  favoritedIds: string[];
  unlockedPaidIds: string[];
  onBack: () => void;
  onToggleLike: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onUnlockPaid: (id: string) => void;
  onPublishCreative: (item: CreativeRecipeItem) => void;
  onOpenRecipeDetail: (recipeId: string) => void;
}

const CATEGORY_TITLES: Record<CreativeCategoryId, string> = {
  drinks: '创意饮品',
  desserts: '创意甜品',
  dishes: '创意菜肴',
};

const COVER_PRESETS: { label: string; url: string }[] = [
  { label: '秋梨饮品', url: FOOD_IMAGES.pearDrink },
  { label: '无花果甜点', url: FOOD_IMAGES.figTart },
  { label: '时蔬佳肴', url: FOOD_IMAGES.bokchoyDish },
  { label: '南瓜板栗', url: FOOD_IMAGES.contestBanner },
];

function formatNum(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export const CreativeKitchenPage: React.FC<CreativeKitchenPageProps> = ({
  initialCategory,
  items,
  likedIds,
  favoritedIds,
  unlockedPaidIds,
  onBack,
  onToggleLike,
  onToggleFavorite,
  onUnlockPaid,
  onPublishCreative,
  onOpenRecipeDetail,
}) => {
  const [category, setCategory] = useState<CreativeCategoryId>(initialCategory);
  const [subCategory, setSubCategory] = useState<string>('全部');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<CreativeRecipeItem | null>(null);
  const [isPublishOpen, setIsPublishOpen] = useState(false);

  // 1-6 发布自创 form state
  const [coverUrl, setCoverUrl] = useState(COVER_PRESETS[0].url);
  const [title, setTitle] = useState('');
  const [subCatInput, setSubCatInput] = useState('特调');
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [priceInput, setPriceInput] = useState('3.9');

  const subCats = CREATIVE_SUBCATEGORIES[category];

  const handleCategorySwitch = (nextCat: CreativeCategoryId) => {
    setCategory(nextCat);
    setSubCategory('全部');
    setSubCatInput(CREATIVE_SUBCATEGORIES[nextCat][1] ?? '特调');
  };

  const filtered = items.filter((item) => {
    if (item.category !== category) return false;
    const matchSub = subCategory === '全部' || item.subCategory === subCategory;
    const matchQuery =
      !query.trim() ||
      item.title.includes(query.trim()) ||
      item.ingredients.some((ing) => ing.includes(query.trim()));
    return matchSub && matchQuery;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCoverUrl(url);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const ingList = ingredientsText
      .split(/[，,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const stepList = stepsText
      .split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: CreativeRecipeItem = {
      id: `cr-custom-${Date.now()}`,
      category,
      subCategory: subCatInput || subCats[1] || '特调',
      title: title.trim(),
      author: '掌饭生活家',
      image: coverUrl,
      likes: 1,
      favorites: 1,
      isPaid,
      price: isPaid ? Math.max(0.9, Number(priceInput) || 3.9) : 0,
      ingredients: ingList.length > 0 ? ingList : ['时令主料 适量', '调味料 少许'],
      steps:
        stepList.length > 0
          ? stepList
          : ['准备好所有新鲜食材，按个人口味调配制作即可享用。'],
    };

    onPublishCreative(newItem);
    setTitle('');
    setIngredientsText('');
    setStepsText('');
    setIsPaid(false);
    setIsPublishOpen(false);
  };

  const handleCardClick = (item: CreativeRecipeItem) => {
    if (item.linkedRecipeId && (!item.isPaid || unlockedPaidIds.includes(item.id))) {
      onOpenRecipeDetail(item.linkedRecipeId);
      return;
    }
    setSelectedItem(item);
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      <SubPageHeader
        title={CATEGORY_TITLES[category]}
        onBack={onBack}
        rightSlot={
          <div className="flex items-center gap-1">
            {(['drinks', 'desserts', 'dishes'] as CreativeCategoryId[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleCategorySwitch(c)}
                className={`px-2 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                  category === c
                    ? 'bg-[#91A982] text-white'
                    : 'bg-[#E8EFE3]/80 text-[#687063]'
                }`}
              >
                {c === 'drinks' ? '饮品' : c === 'desserts' ? '甜品' : '菜肴'}
              </button>
            ))}
          </div>
        }
      />

      <div className="px-4 pt-3 pb-24 space-y-3">
        {/* Search box */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`搜索${CATEGORY_TITLES[category]}或食材...`}
            className="w-full bg-white border border-[#E8EFE3] rounded-full pl-9 pr-4 py-2 text-[13px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982]"
          />
        </div>

        {/* Sub-category filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {subCats.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSubCategory(tag)}
              className={`px-3 py-1 rounded-full text-[12px] whitespace-nowrap cursor-pointer transition-colors ${
                subCategory === tag
                  ? 'bg-[#42483F] text-white font-medium'
                  : 'bg-[#E8EFE3]/80 text-[#5C6657] hover:bg-[#dce7d5]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Recipe list */}
        <div className="space-y-2.5">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-[18px] p-6 text-center text-[13px] text-[#8A9185] border border-[#E8EFE3]">
              暂无匹配的自创食谱，试试换个关键词或点击下方「发表自创」吧！
            </div>
          ) : (
            filtered.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const isFav = favoritedIds.includes(item.id);
              const isUnlocked = !item.isPaid || unlockedPaidIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-[18px] p-2.5 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)] flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleCardClick(item)}
                    className="w-[82px] h-[82px] rounded-[13px] overflow-hidden bg-[#E8EFE3] shrink-0 cursor-pointer"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCardClick(item)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <h3 className="text-[15px] font-bold text-[#42483F] truncate">
                          {item.title}
                        </h3>
                        <p className="text-[11.5px] text-[#8A9185] mt-0.5">
                          {item.subCategory} · {item.author}
                        </p>
                      </button>

                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 tabular-nums ${
                          !item.isPaid
                            ? 'bg-[#E8EFE3] text-[#5B7350]'
                            : isUnlocked
                              ? 'bg-[#E8EFE3] text-[#5B7350]'
                              : 'bg-[#FDF0EA] text-[#C8643B]'
                        }`}
                      >
                        {!item.isPaid
                          ? '免费'
                          : isUnlocked
                            ? '已解锁'
                            : `¥${item.price.toFixed(1)}`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-3 text-[12px] text-[#7B8376] tabular-nums">
                        <button
                          type="button"
                          onClick={() => onToggleLike(item.id)}
                          className={`inline-flex items-center gap-1 cursor-pointer ${
                            isLiked ? 'text-[#E99A68] font-medium' : ''
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
                          {formatNum(item.likes + (isLiked ? 1 : 0))}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(item.id)}
                          className={`inline-flex items-center gap-1 cursor-pointer ${
                            isFav ? 'text-[#5B7350] font-medium' : ''
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                          {formatNum(item.favorites + (isFav ? 1 : 0))}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCardClick(item)}
                        className="text-[12px] font-medium text-[#5B7350] hover:underline cursor-pointer"
                      >
                        {item.isPaid && !isUnlocked ? '查看预览' : '学习做法'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom fixed CTA: 发表自创 */}
      <div className="sticky bottom-0 left-0 right-0 z-20 p-3.5 bg-gradient-to-t from-[#FAFAF6] via-[#FAFAF6] to-transparent">
        <button
          type="button"
          onClick={() => setIsPublishOpen(true)}
          className="w-full py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14px] font-semibold shadow-[0_6px_18px_rgba(233,154,104,0.3)] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          <span>发表自创</span>
        </button>
      </div>

      {/* Item Detail / Paid Unlock Preview Sheet */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-[#42483F]/30 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] max-h-[82%] flex flex-col overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-[#E8EFE3] flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F] truncate">
                  {selectedItem.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar">
                <img
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] rounded-[18px] object-cover"
                />

                {selectedItem.isPaid && !unlockedPaidIds.includes(selectedItem.id) ? (
                  <div className="bg-[#FDF0EA] rounded-[18px] p-4 border border-[#E99A68]/40 text-center space-y-2.5">
                    <Lock className="w-6 h-6 text-[#C8643B] mx-auto" />
                    <div className="text-[14.5px] font-bold text-[#42483F]">
                      收费学习食谱 · ¥{selectedItem.price.toFixed(1)}
                    </div>
                    <p className="text-[12px] text-[#687063]">
                      作者「{selectedItem.author}」分享的独家配方，包含完整比例与火候秘诀（原型演示支持一键模拟解锁）。
                    </p>
                    <button
                      type="button"
                      onClick={() => onUnlockPaid(selectedItem.id)}
                      className="px-5 py-2 rounded-full bg-[#E99A68] text-[#42483F] text-[13px] font-semibold cursor-pointer"
                    >
                      模拟解锁学习（¥{selectedItem.price.toFixed(1)}）
                    </button>
                  </div>
                ) : (
                  <>
                    {selectedItem.isPaid && (
                      <div className="inline-flex items-center gap-1 text-[12px] text-[#5B7350] bg-[#E8EFE3] px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>已解锁完整配方</span>
                      </div>
                    )}
                    <div className="bg-[#E8EFE3]/65 rounded-[16px] p-3">
                      <h4 className="text-[13.5px] font-bold text-[#42483F] mb-2">食材清单</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedItem.ingredients.map((ing) => (
                          <span
                            key={ing}
                            className="bg-white rounded-lg px-2.5 py-1 text-[12px] text-[#42483F]"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-[13.5px] font-bold text-[#42483F]">制作步骤</h4>
                      {selectedItem.steps.map((st, idx) => (
                        <div key={st} className="flex items-start gap-2.5 text-[13px] text-[#42483F]">
                          <span className="w-5 h-5 rounded-full bg-[#91A982] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="leading-relaxed">{st}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 1-6 发布自创 Modal */}
      <AnimatePresence>
        {isPublishOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPublishOpen(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.form
              onSubmit={handlePublish}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-[#FAFAF6] rounded-t-[26px] max-h-[88%] flex flex-col overflow-hidden border-t border-[#E8EFE3]"
            >
              <div className="px-4 py-3.5 border-b border-[#E8EFE3] flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#42483F]">
                  发布自创{category === 'drinks' ? '饮品' : category === 'desserts' ? '甜品' : '菜肴'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsPublishOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5 no-scrollbar">
                {/* Cover uploader */}
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1.5">
                    上传封面图
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-24 rounded-[14px] overflow-hidden bg-[#E8EFE3] shrink-0">
                      <img
                        src={coverUrl}
                        alt="封面预览"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12px] font-medium cursor-pointer">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>选择本地图片</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      <div className="flex flex-wrap gap-1">
                        {COVER_PRESETS.map((p) => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => setCoverUrl(p.url)}
                            className={`text-[11px] px-2 py-0.5 rounded-full cursor-pointer ${
                              coverUrl === p.url
                                ? 'bg-[#91A982] text-white'
                                : 'bg-white border border-[#E8EFE3] text-[#687063]'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1">
                    名称
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="例如：桂花烤奶气泡冰美式"
                    className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982]"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1">
                    所属分类
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {subCats.slice(1).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSubCatInput(tag)}
                        className={`px-2.5 py-1 rounded-full text-[12px] cursor-pointer ${
                          subCatInput === tag
                            ? 'bg-[#91A982] text-white'
                            : 'bg-[#E8EFE3]/70 text-[#5C6657]'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1">
                    食材清单（用逗号或换行分隔）
                  </label>
                  <textarea
                    rows={2}
                    value={ingredientsText}
                    onChange={(e) => setIngredientsText(e.target.value)}
                    placeholder="例如：乌龙茶 200ml，雪梨半个，干桂花 1撮"
                    className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#42483F] mb-1">
                    制作步骤（每行一步）
                  </label>
                  <textarea
                    rows={3}
                    value={stepsText}
                    onChange={(e) => setStepsText(e.target.value)}
                    placeholder="1. 雪梨切块炖煮出香&#10;2. 倒入冷萃乌龙与冰块拌匀"
                    className="w-full bg-white border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[13px] focus:outline-none focus:border-[#91A982] resize-none"
                  />
                </div>

                <div className="bg-white rounded-[16px] p-3 border border-[#E8EFE3] space-y-2.5">
                  <div className="text-[12.5px] font-semibold text-[#42483F]">设置学习费用</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPaid(false)}
                      className={`py-2 rounded-xl text-[12.5px] font-semibold cursor-pointer transition-colors ${
                        !isPaid
                          ? 'bg-[#91A982] text-white'
                          : 'bg-[#FAFAF6] text-[#687063] border border-[#E8EFE3]'
                      }`}
                    >
                      免费公开
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPaid(true)}
                      className={`py-2 rounded-xl text-[12.5px] font-semibold cursor-pointer transition-colors ${
                        isPaid
                          ? 'bg-[#E99A68] text-[#42483F]'
                          : 'bg-[#FAFAF6] text-[#687063] border border-[#E8EFE3]'
                      }`}
                    >
                      收费学习
                    </button>
                  </div>
                  {isPaid && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[13px] font-medium text-[#42483F]">设置价格 ¥</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0.9"
                        max="99"
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        className="w-24 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-1.5 text-[13px] tabular-nums focus:outline-none focus:border-[#91A982]"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3.5 bg-white border-t border-[#E8EFE3]">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[14px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>确认发布</span>
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
