import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Minus, Plus, ShoppingBag, Store, X } from 'lucide-react';
import { FOOD_IMAGES } from '../../data/kitchenData';
import type { ShowcaseProduct } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface ProfileShowcasePageProps {
  items: ShowcaseProduct[];
  onBack: () => void;
  onAddShowcaseItem: (item: ShowcaseProduct) => void;
  onToggleShowcaseOnSale: (id: string) => void;
  onUpdateShowcaseStock: (id: string, delta: number) => void;
}

type ShowcaseFilter = 'all' | 'onsale' | 'offsale';

const IMAGE_EXT_REGEX = /\.(jpe?g|png|gif|webp|bmp|heic|heif|avif|svg)$/i;

export const ProfileShowcasePage: React.FC<ProfileShowcasePageProps> = ({
  items,
  onBack,
  onAddShowcaseItem,
  onToggleShowcaseOnSale,
  onUpdateShowcaseStock,
}) => {
  const [filter, setFilter] = useState<ShowcaseFilter>('all');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'食材' | '水果' | '创新菜谱'>('食材');
  const [price, setPrice] = useState('16.8');
  const [stock, setStock] = useState('20');
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [customImageName, setCustomImageName] = useState('');
  const [imageError, setImageError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const createdUrlsRef = useRef<Set<string>>(new Set());
  const submittedUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const createdSet = createdUrlsRef.current;
    const submittedSet = submittedUrlsRef.current;
    return () => {
      createdSet.forEach((url) => {
        if (!submittedSet.has(url)) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  const onSaleCount = items.filter((item) => item.onSale).length;
  const totalStock = items.reduce((sum, item) => sum + item.stock, 0);

  const filteredItems = items.filter((item) => {
    if (filter === 'onsale') return item.onSale;
    if (filter === 'offsale') return !item.onSale;
    return true;
  });

  const handleImageSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/') && !IMAGE_EXT_REGEX.test(file.name)) {
      setImageError('请选择 JPG、PNG、WebP 等格式的商品图片');
      return;
    }

    if (customImageUrl && !submittedUrlsRef.current.has(customImageUrl)) {
      URL.revokeObjectURL(customImageUrl);
      createdUrlsRef.current.delete(customImageUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    createdUrlsRef.current.add(objectUrl);
    setCustomImageUrl(objectUrl);
    setCustomImageName(file.name);
    setImageError(null);
    if (feedback) setFeedback(null);
  };

  const handleClearImage = () => {
    if (customImageUrl && !submittedUrlsRef.current.has(customImageUrl)) {
      URL.revokeObjectURL(customImageUrl);
      createdUrlsRef.current.delete(customImageUrl);
    }
    setCustomImageUrl(null);
    setCustomImageName('');
    setImageError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const nextPrice = Math.max(1, Number(price) || 9.9);
    const nextStock = Math.max(1, Math.round(Number(stock) || 10));

    const fallbackImage =
      category === '水果'
        ? FOOD_IMAGES.roastedChestnuts
        : category === '创新菜谱'
          ? FOOD_IMAGES.pearDrink
          : FOOD_IMAGES.contestBanner;

    if (customImageUrl) {
      submittedUrlsRef.current.add(customImageUrl);
    }

    onAddShowcaseItem({
      id: `sc-${Date.now()}`,
      title: cleanTitle,
      category,
      price: Number(nextPrice.toFixed(1)),
      stock: nextStock,
      onSale: true,
      image: customImageUrl || fallbackImage,
    });
    setTitle('');
    setCustomImageUrl(null);
    setCustomImageName('');
    setImageError(null);
    setFeedback(`已将「${cleanTitle}」上架到我的小厨橱窗`);
  };

  return (
    <div
      className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]"
      aria-label="我的个人橱窗"
    >
      <SubPageHeader
        title="我的个人橱窗"
        onBack={onBack}
        rightSlot={
          <span className="text-[11px] font-semibold text-[#5B7350] bg-[#E8EFE3] px-2.5 py-1 rounded-full tabular-nums">
            在售 {onSaleCount} 件
          </span>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-16 space-y-3.5">
        {/* 橱窗概览统计 */}
        <section className="bg-[#E8EFE3]/75 rounded-[22px] p-3.5 space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-[12px] bg-white flex items-center justify-center shrink-0">
              <Store className="w-4.5 h-4.5 text-[#E99A68]" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[#42483F]">掌饭个人小厨橱窗</div>
              <p className="text-[11px] text-[#687063]">
                管理应季食材、水果与创新菜谱配方卡，支持库存调整与上下架（模拟演示）
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/90 rounded-2xl py-2">
              <div className="text-[15px] font-bold text-[#42483F] tabular-nums">{items.length}</div>
              <div className="text-[10.5px] text-[#8A9185]">全部商品</div>
            </div>
            <div className="bg-white/90 rounded-2xl py-2">
              <div className="text-[15px] font-bold text-[#5B7350] tabular-nums">{onSaleCount}</div>
              <div className="text-[10.5px] text-[#8A9185]">在售中</div>
            </div>
            <div className="bg-white/90 rounded-2xl py-2">
              <div className="text-[15px] font-bold text-[#E99A68] tabular-nums">{totalStock}</div>
              <div className="text-[10.5px] text-[#8A9185]">总库存</div>
            </div>
          </div>
        </section>

        {/* 上架新商品表单 */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] shadow-[0_2px_10px_rgba(66,72,63,0.04)] space-y-2.5"
        >
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelected}
            className="hidden"
          />

          <div className="flex items-center justify-between">
            <div className="text-[13px] font-bold text-[#42483F] flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-[#E99A68]" />
              <span>上架新商品到橱窗</span>
            </div>
            <div className="flex items-center gap-1">
              {(['食材', '水果', '创新菜谱'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] cursor-pointer transition-colors ${
                    category === cat
                      ? 'bg-[#91A982] text-white font-semibold'
                      : 'bg-[#FAFAF6] text-[#5C6657] border border-[#E8EFE3]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="输入食材、水果或菜谱名称"
            className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
          />

          {/* 添加商品图片区域 */}
          <div className="flex items-center gap-3 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl p-2.5">
            {customImageUrl ? (
              <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#E8EFE3] bg-white shrink-0">
                <img
                  src={customImageUrl}
                  alt={customImageName || '商品预览图'}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleClearImage}
                  aria-label="移除商品图片"
                  className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-[#42483F]/80 hover:bg-[#C8643B] text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                aria-label="添加商品图片"
                className="w-14 h-14 rounded-xl border-2 border-dashed border-[#C8D5C0] hover:border-[#91A982] bg-white text-[#5B7350] flex flex-col items-center justify-center gap-0.5 cursor-pointer shrink-0 transition-colors"
              >
                <ImagePlus className="w-4 h-4" />
                <span className="text-[9.5px] font-semibold">加图片</span>
              </button>
            )}

            <div className="flex-1 min-w-0 space-y-1">
              <div className="text-[12px] font-semibold text-[#42483F]">
                商品图片{customImageUrl ? '已添加' : '（可选）'}
              </div>
              <p className="text-[11px] text-[#8A9185] truncate">
                {customImageUrl
                  ? customImageName || '已选择本地图片'
                  : '从手机相册选择商品实拍图，未选则使用默认配图'}
              </p>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="text-[11px] font-semibold text-[#5B7350] hover:underline cursor-pointer"
              >
                {customImageUrl ? '更换商品图片' : '点击选择图片'}
              </button>
            </div>
          </div>

          {imageError && (
            <p className="text-[11.5px] text-[#C8643B] bg-[#FDF0EA] px-3 py-1.5 rounded-xl">
              {imageError}
            </p>
          )}

          <div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
            <label className="flex items-center gap-1.5 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-2.5 py-1.5 text-[12px] text-[#687063]">
              <span className="shrink-0">¥</span>
              <input
                type="number"
                step="0.1"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                aria-label="价格"
                className="w-full bg-transparent text-[#42483F] font-semibold tabular-nums focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-1.5 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-2.5 py-1.5 text-[12px] text-[#687063]">
              <span className="shrink-0">库存</span>
              <input
                type="number"
                step="1"
                min="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                aria-label="初始库存"
                className="w-full bg-transparent text-[#42483F] font-semibold tabular-nums focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[12px] font-bold cursor-pointer shrink-0 transition-colors"
            >
              上架
            </button>
          </div>

          {feedback && (
            <p className="text-[11.5px] text-[#5B7350] bg-[#E8EFE3]/80 px-3 py-1.5 rounded-xl">
              {feedback}
            </p>
          )}
        </form>

        {/* 状态筛选标签 */}
        <div className="flex items-center gap-1.5">
          {[
            { key: 'all' as const, label: `全部 (${items.length})` },
            { key: 'onsale' as const, label: `在售中 (${onSaleCount})` },
            { key: 'offsale' as const, label: `已下架 (${items.length - onSaleCount})` },
          ].map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#91A982] text-white'
                    : 'bg-white text-[#5C6657] border border-[#E8EFE3]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 橱窗商品列表 */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] text-[12.5px] text-[#8A9185]">
            当前筛选条件下暂无橱窗商品
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] shadow-[0_2px_8px_rgba(66,72,63,0.03)] flex items-center gap-3"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#E8EFE3]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#E8EFE3] text-[#5B7350] font-medium">
                      {item.category}
                    </span>
                    <span
                      className={`text-[10.5px] px-2 py-0.5 rounded-full font-medium ${
                        item.onSale
                          ? 'bg-[#FDF0EA] text-[#A45D41]'
                          : 'bg-[#FAFAF6] text-[#8A9185] border border-[#E8EFE3]'
                      }`}
                    >
                      {item.onSale ? '在售中' : '已下架'}
                    </span>
                  </div>

                  <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                    {item.title}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[13px] font-bold text-[#E99A68] tabular-nums">
                      ¥{item.price}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <div className="inline-flex items-center gap-1 bg-[#FAFAF6] border border-[#E8EFE3] rounded-full px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateShowcaseStock(item.id, -1)}
                          aria-label={`减少${item.title}库存`}
                          className="w-5 h-5 rounded-full hover:bg-[#E8EFE3] flex items-center justify-center text-[#5C6657] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[11px] font-semibold text-[#42483F] tabular-nums min-w-[3.5rem] text-center">
                          库存 {item.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateShowcaseStock(item.id, 1)}
                          aria-label={`增加${item.title}库存`}
                          className="w-5 h-5 rounded-full hover:bg-[#E8EFE3] flex items-center justify-center text-[#5C6657] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleShowcaseOnSale(item.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                          item.onSale
                            ? 'bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350]'
                            : 'bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F]'
                        }`}
                      >
                        {item.onSale ? '下架' : '重新上架'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
