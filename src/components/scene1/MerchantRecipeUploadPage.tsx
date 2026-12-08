import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Film,
  ImagePlus,
  MapPin,
  RefreshCw,
  Search,
  Store,
  Trash2,
  Video,
} from 'lucide-react';
import { findProvinceByCity, searchChinaCities } from '../../data/chinaCitiesData';
import type { CommunityMediaItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

export interface MerchantRecipeUploadPayload {
  merchantName: string;
  dishTitle: string;
  targetCity: string;
  description: string;
  ingredients: string[];
  steps: string[];
  recommendationReason: string;
  storeAddress: string;
  avgPrice: string;
  images: CommunityMediaItem[];
  video: CommunityMediaItem | null;
}

interface MerchantRecipeUploadPageProps {
  initialCity: string;
  initialProvinceName?: string;
  onCancel: () => void;
  onSubmitMerchantRecipe: (payload: MerchantRecipeUploadPayload) => void;
}

function parseListLines(raw: string, splitComma: boolean): string[] {
  const normalized = splitComma ? raw.replace(/[、，,;；]/g, '\n') : raw;
  return normalized
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:\d+[.、)\s]+|[-•·]\s*)/, '').trim())
    .filter(Boolean);
}

export const MerchantRecipeUploadPage: React.FC<MerchantRecipeUploadPageProps> = ({
  initialCity,
  initialProvinceName,
  onCancel,
  onSubmitMerchantRecipe,
}) => {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const replaceImagesInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const draftUrlsRef = useRef<Set<string>>(new Set());
  const submittedRef = useRef(false);

  const [merchantName, setMerchantName] = useState('');
  const [dishTitle, setDishTitle] = useState('');
  const [targetCity, setTargetCity] = useState(initialCity);
  const [isCityPickerInlineOpen, setIsCityPickerInlineOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [description, setDescription] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [recommendationReason, setRecommendationReason] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [avgPrice, setAvgPrice] = useState('');

  const [images, setImages] = useState<CommunityMediaItem[]>([]);
  const [video, setVideo] = useState<CommunityMediaItem | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const draftUrls = draftUrlsRef.current;
    return () => {
      if (!submittedRef.current) {
        for (const url of draftUrls) {
          URL.revokeObjectURL(url);
        }
      }
      draftUrls.clear();
    };
  }, []);

  const resolvedProvince = useMemo(() => {
    const found = findProvinceByCity(targetCity);
    return found?.name ?? (targetCity === initialCity ? initialProvinceName : undefined);
  }, [targetCity, initialCity, initialProvinceName]);

  const inlineCityResults = useMemo(() => {
    const clean = cityQuery.trim();
    if (!clean) return [];
    return searchChinaCities(clean).slice(0, 12);
  }, [cityQuery]);

  const quickCityOptions = useMemo(() => {
    const base = [initialCity, '北京', '上海', '杭州', '成都', '苏州', '拉萨'];
    return Array.from(new Set(base.filter(Boolean)));
  }, [initialCity]);

  const parsedIngredients = useMemo(
    () => parseListLines(ingredientsText, true),
    [ingredientsText]
  );
  const parsedSteps = useMemo(() => parseListLines(stepsText, false), [stepsText]);

  const handleAppendImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const added: CommunityMediaItem[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      draftUrlsRef.current.add(url);
      added.push({
        id: `mimg-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        url,
        name: file.name,
      });
    }

    if (added.length > 0) {
      setImages((prev) => [...prev, ...added]);
      setErrorMsg('');
    }
    e.target.value = '';
  };

  const handleReplaceImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const nextImages: CommunityMediaItem[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      draftUrlsRef.current.add(url);
      nextImages.push({
        id: `mimg-rep-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        url,
        name: file.name,
      });
    }

    if (nextImages.length > 0) {
      for (const prevImg of images) {
        if (prevImg.url.startsWith('blob:')) {
          URL.revokeObjectURL(prevImg.url);
          draftUrlsRef.current.delete(prevImg.url);
        }
      }
      setImages(nextImages);
      setErrorMsg('');
    }
    e.target.value = '';
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target && target.url.startsWith('blob:')) {
        URL.revokeObjectURL(target.url);
        draftUrlsRef.current.delete(target.url);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSelectVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setErrorMsg('请选择有效的视频文件（如 mp4、webm、mov）。');
      e.target.value = '';
      return;
    }

    if (video && video.url.startsWith('blob:')) {
      URL.revokeObjectURL(video.url);
      draftUrlsRef.current.delete(video.url);
    }

    const url = URL.createObjectURL(file);
    draftUrlsRef.current.add(url);
    setVideo({
      id: `mvid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'video',
      url,
      name: file.name,
    });
    setErrorMsg('');
    e.target.value = '';
  };

  const handleRemoveVideo = () => {
    if (video && video.url.startsWith('blob:')) {
      URL.revokeObjectURL(video.url);
      draftUrlsRef.current.delete(video.url);
    }
    setVideo(null);
  };

  const handleCancelClick = () => {
    for (const url of draftUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    draftUrlsRef.current.clear();
    setImages([]);
    setVideo(null);
    onCancel();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanMerchant = merchantName.trim();
    const cleanTitle = dishTitle.trim();
    const cleanCity = targetCity.trim();
    const cleanDesc = description.trim();
    const cleanReason = recommendationReason.trim();

    if (!cleanMerchant) {
      setErrorMsg('请填写商家名称。');
      return;
    }
    if (!cleanTitle) {
      setErrorMsg('请填写菜品名称。');
      return;
    }
    if (!cleanCity) {
      setErrorMsg('请选择或确认菜品所属城市。');
      return;
    }
    if (!cleanDesc) {
      setErrorMsg('请填写菜品介绍。');
      return;
    }
    if (parsedIngredients.length === 0) {
      setErrorMsg('请至少填写 1 项食材（可用换行或顿号分隔）。');
      return;
    }
    if (parsedSteps.length === 0) {
      setErrorMsg('请至少填写 1 条制作步骤（按换行分隔步骤）。');
      return;
    }
    if (!cleanReason) {
      setErrorMsg('请填写菜品特色或推荐理由。');
      return;
    }
    if (images.length === 0 && !video) {
      setErrorMsg('请至少上传 1 张菜品图片或 1 个制作/展示视频。');
      return;
    }

    setIsSubmitting(true);
    submittedRef.current = true;
    onSubmitMerchantRecipe({
      merchantName: cleanMerchant,
      dishTitle: cleanTitle,
      targetCity: cleanCity,
      description: cleanDesc,
      ingredients: parsedIngredients,
      steps: parsedSteps,
      recommendationReason: cleanReason,
      storeAddress: storeAddress.trim(),
      avgPrice: avgPrice.trim(),
      images,
      video,
    });
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6]">
      <SubPageHeader
        title="商家上传菜谱"
        onBack={handleCancelClick}
        rightSlot={
          <button
            type="button"
            onClick={handleCancelClick}
            className="text-[12.5px] font-medium text-[#7A8375] hover:text-[#42483F] px-2.5 py-1 rounded-full bg-[#E8EFE3]/70 cursor-pointer"
          >
            取消上传
          </button>
        }
      />

      <form onSubmit={handleSubmit} noValidate className="px-4 pt-3 pb-8 space-y-4">
        <div className="bg-[#F7EFE8]/85 border border-[#E99A68]/30 rounded-[18px] p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#A45D41]">
            <Store className="w-4 h-4 shrink-0" />
            <span>本地商家特色菜谱录入</span>
          </div>
          <p className="text-[11.5px] text-[#7C5B44] leading-relaxed">
            提交后将同步至「{targetCity}吃点啥」特色推荐列表与「食谱广场」家庭做法，仅归属所属城市展示。
          </p>
        </div>

        {/* 所属城市确认与切换 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[13px] font-bold text-[#42483F]">所属城市 *</div>
              <div className="text-[11.5px] text-[#8A9185] mt-0.5">
                默认带入当前所在城市，可直接在页面内确认或调整归属城市
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCityPickerInlineOpen((v) => !v)}
              className="px-3 py-1.5 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#5B7350]" />
              <span>{isCityPickerInlineOpen ? '收起城市选择' : '更换城市'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between bg-[#FAFAF6] border border-[#E8EFE3] rounded-[14px] px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2.5 py-0.5 rounded-full bg-[#91A982] text-white text-[12px] font-semibold shrink-0">
                {targetCity}
              </span>
              {resolvedProvince && (
                <span className="text-[12px] text-[#687063] truncate">
                  {resolvedProvince}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#5B7350] font-medium shrink-0">
              <Check className="w-3.5 h-3.5" />
              仅在「{targetCity}」展示
            </span>
          </div>

          {isCityPickerInlineOpen && (
            <div className="pt-1 space-y-2.5 border-t border-[#E8EFE3]">
              <div className="flex flex-wrap gap-1.5">
                {quickCityOptions.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setTargetCity(c);
                      setCityQuery('');
                      setIsCityPickerInlineOpen(false);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium cursor-pointer border transition-colors ${
                      targetCity === c
                        ? 'bg-[#91A982] border-[#91A982] text-white'
                        : 'bg-[#FAFAF6] border-[#E8EFE3] text-[#42483F]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8A9185] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="搜索全国省市（如：苏州、拉萨、台北、乌鲁木齐）"
                  className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl pl-8 pr-3 py-2 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
                />
              </div>

              {cityQuery.trim() && (
                <div className="max-h-40 overflow-y-auto space-y-1 no-scrollbar">
                  {inlineCityResults.length === 0 ? (
                    <div className="text-[12px] text-[#8A9185] py-2 text-center">
                      未找到匹配城市，请尝试输入简称或省份名
                    </div>
                  ) : (
                    inlineCityResults.map((res) => (
                      <button
                        key={`${res.provinceName}-${res.city.name}`}
                        type="button"
                        onClick={() => {
                          setTargetCity(res.city.shortName);
                          setCityQuery('');
                          setIsCityPickerInlineOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl bg-[#FAFAF6] hover:bg-[#E8EFE3]/70 flex items-center justify-between text-[12.5px] cursor-pointer"
                      >
                        <span className="font-medium text-[#42483F]">{res.city.name}</span>
                        <span className="text-[11px] text-[#7A8375]">
                          {res.provinceName} · {res.city.divisionType}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 基本信息 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <div className="text-[13.5px] font-bold text-[#42483F]">商家与菜品信息</div>

          <div className="space-y-1">
            <label htmlFor="merchant-name-input" className="block text-[12px] font-medium text-[#5A6256]">
              商家名称 *
            </label>
            <input
              id="merchant-name-input"
              type="text"
              value={merchantName}
              onChange={(e) => {
                setMerchantName(e.target.value);
                setErrorMsg('');
              }}
              placeholder="例如：姑苏小园楼"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="merchant-dish-title" className="block text-[12px] font-medium text-[#5A6256]">
              菜品名称 *
            </label>
            <input
              id="merchant-dish-title"
              type="text"
              value={dishTitle}
              onChange={(e) => {
                setDishTitle(e.target.value);
                setErrorMsg('');
              }}
              placeholder="例如：松鼠桂鱼"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="merchant-dish-desc" className="block text-[12px] font-medium text-[#5A6256]">
              菜品介绍 *
            </label>
            <textarea
              id="merchant-dish-desc"
              rows={2}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrorMsg('');
              }}
              placeholder="介绍菜品风味、口感与当季特色..."
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982] resize-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="merchant-dish-reason" className="block text-[12px] font-medium text-[#5A6256]">
              菜品特色 / 推荐理由 *
            </label>
            <input
              id="merchant-dish-reason"
              type="text"
              value={recommendationReason}
              onChange={(e) => {
                setRecommendationReason(e.target.value);
                setErrorMsg('');
              }}
              placeholder="例如：现杀活鱼花刀酥炸，外脆里嫩淋琥珀酸甜汁"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label htmlFor="merchant-store-addr" className="block text-[12px] font-medium text-[#5A6256]">
                门店地址（选填）
              </label>
              <input
                id="merchant-store-addr"
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                placeholder="如：观前街 88 号"
                className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="merchant-avg-price" className="block text-[12px] font-medium text-[#5A6256]">
                人均消费（选填）
              </label>
              <input
                id="merchant-avg-price"
                type="text"
                value={avgPrice}
                onChange={(e) => setAvgPrice(e.target.value)}
                placeholder="如：¥68/人"
                className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
              />
            </div>
          </div>
        </section>

        {/* 食材与制作步骤 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="merchant-ingredients-input" className="text-[12px] font-medium text-[#5A6256]">
                食材列表 *（每行或用顿号/逗号分隔）
              </label>
              <span className="text-[11px] text-[#6D875E] tabular-nums">
                已识别 {parsedIngredients.length} 项
              </span>
            </div>
            <textarea
              id="merchant-ingredients-input"
              rows={3}
              value={ingredientsText}
              onChange={(e) => {
                setIngredientsText(e.target.value);
                setErrorMsg('');
              }}
              placeholder={'鲜桂鱼 1条\n番茄酱 3勺\n白糖 2勺\n松子仁 15g'}
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="merchant-steps-input" className="text-[12px] font-medium text-[#5A6256]">
                制作步骤 *（每行输入一步）
              </label>
              <span className="text-[11px] text-[#6D875E] tabular-nums">
                已识别 {parsedSteps.length} 步
              </span>
            </div>
            <textarea
              id="merchant-steps-input"
              rows={4}
              value={stepsText}
              onChange={(e) => {
                setStepsText(e.target.value);
                setErrorMsg('');
              }}
              placeholder={'桂鱼改十字花刀后裹匀干淀粉。\n热油炸至定型呈金黄蓬松状捞出。\n锅中熬好酸甜茄汁，浇在鱼身并撒松子即可。'}
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
            />
          </div>
        </section>

        {/* 图片与视频上传（保留原图比例 & 原生视频播放控件） */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[13.5px] font-bold text-[#42483F]">菜品图片与视频 *</h3>
              <p className="text-[11px] text-[#8A9185] mt-0.5">
                支持多图与本地视频上传，保留原始宽高比例展示（至少上传 1 张图片或 1 个视频）
              </p>
            </div>
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleAppendImages}
            className="hidden"
            aria-label="选择菜品图片"
          />
          <input
            ref={replaceImagesInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleReplaceImages}
            className="hidden"
            aria-label="重新选择菜品图片"
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            onChange={handleSelectVideo}
            className="hidden"
            aria-label="选择菜品视频"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="py-2.5 px-3 rounded-2xl bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-[#5B7350]" />
              <span>{images.length > 0 ? '继续添加图片' : '上传菜品图片'}</span>
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="py-2.5 px-3 rounded-2xl bg-[#F7EFE8] hover:bg-[#f0e3d6] text-[#A45D41] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Video className="w-4 h-4" />
              <span>{video ? '更换本地视频' : '上传本地视频'}</span>
            </button>
          </div>

          {images.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#42483F]">
                  已选图片（{images.length} 张 · 原比例预览）
                </span>
                <button
                  type="button"
                  onClick={() => replaceImagesInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#5B7350] hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>重新选择图片</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    className="rounded-[16px] border border-[#E8EFE3] bg-[#FAFAF6] overflow-hidden"
                  >
                    <div className="px-3 py-1.5 flex items-center justify-between border-b border-[#E8EFE3]/80 bg-white">
                      <span className="text-[11px] font-medium text-[#687063] truncate max-w-[210px]">
                        {idx === 0 ? '封面主图 · ' : `图 ${idx + 1} · `}
                        {img.name || '本地图片'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(img.id)}
                        aria-label={`删除图片 ${idx + 1}`}
                        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#B8563A] hover:text-[#963f26] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>删除</span>
                      </button>
                    </div>
                    <div className="p-2 flex justify-center">
                      <img
                        src={img.url}
                        alt={img.name || `菜品图片 ${idx + 1}`}
                        className="w-full h-auto max-h-[340px] object-contain mx-auto rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {video && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#42483F]">
                  <Film className="w-3.5 h-3.5 text-[#A45D41]" />
                  <span className="truncate max-w-[200px]">
                    已选视频：{video.name || '本地视频'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleRemoveVideo}
                  aria-label="删除视频"
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#B8563A] hover:text-[#963f26] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>删除视频</span>
                </button>
              </div>
              <div className="rounded-[16px] border border-[#E8EFE3] bg-black overflow-hidden">
                <video
                  key={video.url}
                  src={video.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-auto max-h-[380px] object-contain mx-auto bg-black"
                />
              </div>
            </div>
          )}

          <p className="text-[11px] text-[#8A9185] leading-relaxed">
            说明：当前前端原型使用浏览器临时文件地址（Object URL）展示本地图片和视频，未上传至真实后端服务器，仅在当前浏览器会话内有效，刷新页面后不保证持久化。
          </p>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="bg-[#FDF0EA] border border-[#E99A68] text-[#9E492D] rounded-[14px] px-3.5 py-2.5 text-[12.5px] font-medium flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCancelClick}
            className="flex-1 py-3 rounded-full bg-white border border-[#D8E1D2] text-[#5A6256] text-[13.5px] font-semibold cursor-pointer"
          >
            取消上传
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-[2] py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14px] font-bold shadow-[0_6px_18px_rgba(233,154,104,0.3)] cursor-pointer disabled:opacity-60"
          >
            提交商家菜谱
          </button>
        </div>
      </form>
    </div>
  );
};
