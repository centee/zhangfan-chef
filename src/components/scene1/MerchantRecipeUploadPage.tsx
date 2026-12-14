import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChefHat,
  Film,
  ImagePlus,
  LocateFixed,
  RefreshCw,
  Store,
  Trash2,
  Video,
} from 'lucide-react';
import type { CommunityMediaItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

export interface MerchantRecipeUploadPayload {
  merchantName: string;
  dishTitle: string;
  targetCity: string;
  locationCoords: { lat: number; lng: number };
  images: CommunityMediaItem[];
  video: CommunityMediaItem | null;
  includeRecipe: boolean;
  ingredients: string[];
  steps: string[];
  recipeNotes: string;
  recipeImages: CommunityMediaItem[];
  recipeVideo: CommunityMediaItem | null;
}

interface MerchantRecipeUploadPageProps {
  initialCity: string;
  onCancel: () => void;
  onSubmitMerchantRecipe: (payload: MerchantRecipeUploadPayload) => void;
}

type GeoState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; lat: number; lng: number }
  | { kind: 'error'; message: string };

function parseListLines(raw: string, splitComma: boolean): string[] {
  const normalized = splitComma ? raw.replace(/[、，,;；]/g, '\n') : raw;
  return normalized
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:\d+[.、)\s]+|[-•·]\s*)/, '').trim())
    .filter(Boolean);
}

export const MerchantRecipeUploadPage: React.FC<MerchantRecipeUploadPageProps> = ({
  initialCity,
  onCancel,
  onSubmitMerchantRecipe,
}) => {
  const dishImageInputRef = useRef<HTMLInputElement | null>(null);
  const dishReplaceImagesInputRef = useRef<HTMLInputElement | null>(null);
  const dishVideoInputRef = useRef<HTMLInputElement | null>(null);

  const recipeImageInputRef = useRef<HTMLInputElement | null>(null);
  const recipeReplaceImagesInputRef = useRef<HTMLInputElement | null>(null);
  const recipeVideoInputRef = useRef<HTMLInputElement | null>(null);

  const draftUrlsRef = useRef<Set<string>>(new Set());
  const submittedRef = useRef(false);

  // 基础推荐字段（情况 A）
  const [dishTitle, setDishTitle] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [geoState, setGeoState] = useState<GeoState>({ kind: 'idle' });
  const [images, setImages] = useState<CommunityMediaItem[]>([]);
  const [video, setVideo] = useState<CommunityMediaItem | null>(null);

  // 是否同时上传菜谱开关（默认不勾选）
  const [includeRecipe, setIncludeRecipe] = useState(false);

  // 制作方法字段（情况 B）
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [recipeNotes, setRecipeNotes] = useState('');
  const [recipeImages, setRecipeImages] = useState<CommunityMediaItem[]>([]);
  const [recipeVideo, setRecipeVideo] = useState<CommunityMediaItem | null>(null);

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

  const parsedIngredients = useMemo(
    () => parseListLines(ingredientsText, true),
    [ingredientsText]
  );
  const parsedSteps = useMemo(() => parseListLines(stepsText, false), [stepsText]);

  const handleRequestLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoState({
        kind: 'error',
        message: '当前浏览器不支持地理定位，无法获取店铺经纬度坐标。',
      });
      return;
    }

    setGeoState({ kind: 'loading' });
    setErrorMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoState({
          kind: 'success',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoState({
            kind: 'error',
            message:
              '定位权限被拒绝：请允许浏览器定位授权（需 HTTPS 或 localhost 环境）后点击「重新获取定位」。',
          });
        } else if (err.code === err.TIMEOUT) {
          setGeoState({
            kind: 'error',
            message: '定位请求超时，请检查定位权限后点击「重新获取定位」。',
          });
        } else {
          setGeoState({
            kind: 'error',
            message: '定位失败：暂时无法获取设备当前位置，请点击「重新获取定位」重试。',
          });
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const appendImages = (
    files: FileList | null,
    setter: React.Dispatch<React.SetStateAction<CommunityMediaItem[]>>,
    prefix: string
  ) => {
    if (!files || files.length === 0) return;
    const added: CommunityMediaItem[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      draftUrlsRef.current.add(url);
      added.push({
        id: `${prefix}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        url,
        name: file.name,
      });
    }
    if (added.length > 0) {
      setter((prev) => [...prev, ...added]);
      setErrorMsg('');
    }
  };

  const replaceImages = (
    files: FileList | null,
    currentList: CommunityMediaItem[],
    setter: React.Dispatch<React.SetStateAction<CommunityMediaItem[]>>,
    prefix: string
  ) => {
    if (!files || files.length === 0) return;
    const nextList: CommunityMediaItem[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      draftUrlsRef.current.add(url);
      nextList.push({
        id: `${prefix}-rep-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        url,
        name: file.name,
      });
    }
    if (nextList.length > 0) {
      for (const prevImg of currentList) {
        if (prevImg.url.startsWith('blob:')) {
          URL.revokeObjectURL(prevImg.url);
          draftUrlsRef.current.delete(prevImg.url);
        }
      }
      setter(nextList);
      setErrorMsg('');
    }
  };

  const removeSingleImage = (
    id: string,
    setter: React.Dispatch<React.SetStateAction<CommunityMediaItem[]>>
  ) => {
    setter((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target && target.url.startsWith('blob:')) {
        URL.revokeObjectURL(target.url);
        draftUrlsRef.current.delete(target.url);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const selectSingleVideo = (
    file: File | undefined,
    currentVideo: CommunityMediaItem | null,
    setter: React.Dispatch<React.SetStateAction<CommunityMediaItem | null>>,
    prefix: string
  ) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setErrorMsg('请选择有效的视频文件（如 mp4、webm、mov）。');
      return;
    }
    if (currentVideo && currentVideo.url.startsWith('blob:')) {
      URL.revokeObjectURL(currentVideo.url);
      draftUrlsRef.current.delete(currentVideo.url);
    }
    const url = URL.createObjectURL(file);
    draftUrlsRef.current.add(url);
    setter({
      id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'video',
      url,
      name: file.name,
    });
    setErrorMsg('');
  };

  const removeSingleVideo = (
    currentVideo: CommunityMediaItem | null,
    setter: React.Dispatch<React.SetStateAction<CommunityMediaItem | null>>
  ) => {
    if (currentVideo && currentVideo.url.startsWith('blob:')) {
      URL.revokeObjectURL(currentVideo.url);
      draftUrlsRef.current.delete(currentVideo.url);
    }
    setter(null);
  };

  const handleCancelClick = () => {
    for (const url of draftUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    draftUrlsRef.current.clear();
    setImages([]);
    setVideo(null);
    setRecipeImages([]);
    setRecipeVideo(null);
    onCancel();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanDish = dishTitle.trim();
    const cleanMerchant = merchantName.trim();

    if (!cleanDish) {
      setErrorMsg('请填写菜品名称。');
      return;
    }
    if (!cleanMerchant) {
      setErrorMsg('请填写店铺名称。');
      return;
    }
    if (geoState.kind !== 'success') {
      setErrorMsg('请先点击获取店铺当前位置并授权定位，获取经纬度后方可提交。');
      return;
    }
    if (images.length === 0 && !video) {
      setErrorMsg('请至少上传 1 张菜品图片或 1 个菜品视频。');
      return;
    }

    if (includeRecipe) {
      const hasAnyRecipeContent =
        parsedIngredients.length > 0 ||
        parsedSteps.length > 0 ||
        recipeNotes.trim().length > 0 ||
        recipeImages.length > 0 ||
        recipeVideo !== null;
      if (!hasAnyRecipeContent) {
        setErrorMsg(
          '已勾选「同时上传这道菜的制作方法」，请至少填写食材/步骤文字，或上传制作过程图片/视频。'
        );
        return;
      }
    }

    setIsSubmitting(true);
    submittedRef.current = true;
    onSubmitMerchantRecipe({
      merchantName: cleanMerchant,
      dishTitle: cleanDish,
      targetCity: initialCity,
      locationCoords: { lat: geoState.lat, lng: geoState.lng },
      images,
      video,
      includeRecipe,
      ingredients: includeRecipe ? parsedIngredients : [],
      steps: includeRecipe ? parsedSteps : [],
      recipeNotes: includeRecipe ? recipeNotes.trim() : '',
      recipeImages: includeRecipe ? recipeImages : [],
      recipeVideo: includeRecipe ? recipeVideo : null,
    });
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6]">
      <SubPageHeader
        title="我也要推荐 · 商家菜品"
        onBack={handleCancelClick}
        rightSlot={
          <button
            type="button"
            onClick={handleCancelClick}
            className="text-[12.5px] font-medium text-[#7A8375] hover:text-[#42483F] px-2.5 py-1 rounded-full bg-[#E8EFE3]/70 cursor-pointer"
          >
            取消
          </button>
        }
      />

      <form onSubmit={handleSubmit} noValidate className="px-4 pt-3 pb-8 space-y-4">
        <div className="bg-[#F7EFE8]/85 border border-[#E99A68]/30 rounded-[18px] p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#A45D41]">
            <Store className="w-4 h-4 shrink-0" />
            <span>「{initialCity}」门店与菜品推荐</span>
          </div>
          <p className="text-[11.5px] text-[#7C5B44] leading-relaxed">
            支持推荐门店招牌菜品；如需分享家庭复刻方法，可勾选下方选项一并上传菜谱。
          </p>
        </div>

        {/* 1 & 2. 菜品名称与店铺名称 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <div className="text-[13.5px] font-bold text-[#42483F]">推荐基本信息</div>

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
              placeholder="例如：松鼠桂鱼 / 糖炒栗子"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="merchant-name-input" className="block text-[12px] font-medium text-[#5A6256]">
              店铺名称 *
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
        </section>

        {/* 3. 店铺位置（通过浏览器 Geolocation 获取经纬度，无需手输地址或选城市） */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[13.5px] font-bold text-[#42483F]">店铺位置 *</div>
              <p className="text-[11.5px] text-[#8A9185] mt-0.5">
                通过浏览器定位获取当前所在地理位置经纬度，无需手动输入地址
              </p>
            </div>
            <button
              type="button"
              onClick={handleRequestLocation}
              disabled={geoState.kind === 'loading'}
              className="px-3 py-1.5 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-60"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#5B7350]" />
              <span>
                {geoState.kind === 'loading'
                  ? '定位中...'
                  : geoState.kind === 'idle'
                    ? '获取当前位置'
                    : '重新获取定位'}
              </span>
            </button>
          </div>

          {geoState.kind === 'idle' && (
            <div className="bg-[#FAFAF6] border border-[#E8EFE3] rounded-[14px] px-3 py-2.5 text-[12px] text-[#7A8375]">
              尚未获取定位，请点击右上角「获取当前位置」授权浏览器定位。
            </div>
          )}

          {geoState.kind === 'success' && (
            <div
              role="status"
              className="bg-[#E8EFE3]/70 border border-[#91A982]/45 rounded-[14px] px-3 py-2.5 flex items-center justify-between gap-2 text-[12px] text-[#42483F]"
            >
              <div className="inline-flex items-center gap-1.5 font-medium min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#5B7350] shrink-0" />
                <span className="truncate tabular-nums">
                  已获取位置：纬度 {geoState.lat.toFixed(4)}，经度 {geoState.lng.toFixed(4)}
                </span>
              </div>
              <span className="text-[11px] text-[#5B7350] font-semibold shrink-0">
                已绑定门店
              </span>
            </div>
          )}

          {geoState.kind === 'error' && (
            <div
              role="alert"
              className="bg-[#FDF0EA] border border-[#E99A68]/50 rounded-[14px] px-3 py-2.5 space-y-2 text-[12px] text-[#9E492D]"
            >
              <p className="leading-relaxed">{geoState.message}</p>
              <button
                type="button"
                onClick={handleRequestLocation}
                className="px-3 py-1 rounded-full bg-white border border-[#E99A68]/60 text-[#9E492D] text-[11.5px] font-semibold cursor-pointer"
              >
                重新获取定位
              </button>
            </div>
          )}
        </section>

        {/* 4 & 5. 菜品图片与菜品视频 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <div>
            <h3 className="text-[13.5px] font-bold text-[#42483F]">菜品展示媒体 *</h3>
            <p className="text-[11px] text-[#8A9185] mt-0.5">
              支持上传菜品图片或视频，至少上传其中一种（保持原比例展示）
            </p>
          </div>

          <input
            ref={dishImageInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              appendImages(e.target.files, setImages, 'dimg');
              e.target.value = '';
            }}
            className="hidden"
            aria-label="选择菜品图片"
          />
          <input
            ref={dishReplaceImagesInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              replaceImages(e.target.files, images, setImages, 'dimg');
              e.target.value = '';
            }}
            className="hidden"
            aria-label="重新选择菜品图片"
          />
          <input
            ref={dishVideoInputRef}
            type="file"
            accept="video/*"
            onChange={(e) => {
              selectSingleVideo(e.target.files?.[0], video, setVideo, 'dvid');
              e.target.value = '';
            }}
            className="hidden"
            aria-label="选择菜品视频"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => dishImageInputRef.current?.click()}
              className="py-2.5 px-3 rounded-2xl bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-[#5B7350]" />
              <span>{images.length > 0 ? '继续添加图片' : '上传菜品图片'}</span>
            </button>

            <button
              type="button"
              onClick={() => dishVideoInputRef.current?.click()}
              className="py-2.5 px-3 rounded-2xl bg-[#F7EFE8] hover:bg-[#f0e3d6] text-[#A45D41] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Video className="w-4 h-4" />
              <span>{video ? '更换菜品视频' : '上传菜品视频'}</span>
            </button>
          </div>

          {images.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#42483F]">
                  菜品图片（{images.length} 张 · 原比例预览）
                </span>
                <button
                  type="button"
                  onClick={() => dishReplaceImagesInputRef.current?.click()}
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
                        {idx === 0 ? '主图 · ' : `图 ${idx + 1} · `}
                        {img.name || '本地图片'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSingleImage(img.id, setImages)}
                        aria-label={`删除菜品图片 ${idx + 1}`}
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
                    菜品视频：{video.name || '本地视频'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removeSingleVideo(video, setVideo)}
                  aria-label="删除菜品视频"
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
        </section>

        {/* 是否同时上传制作方法勾选框（默认不勾选） */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeRecipe}
              onChange={(e) => {
                setIncludeRecipe(e.target.checked);
                setErrorMsg('');
              }}
              className="mt-0.5 w-4 h-4 accent-[#91A982] rounded cursor-pointer shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-[#42483F] inline-flex items-center gap-1.5">
                <ChefHat className="w-4 h-4 text-[#5B7350]" />
                <span>同时上传这道菜的制作方法</span>
              </div>
              <p className="text-[11.5px] text-[#8A9185] mt-0.5 leading-relaxed">
                不勾选则仅作为普通门店菜品推荐；勾选后可补充文字、过程图片或过程视频，与该菜品绑定关联。
              </p>
            </div>
          </label>

          {/* 情况 B：动态展示菜品制作方法填写区域 */}
          {includeRecipe && (
            <div className="pt-3 border-t border-[#E8EFE3] space-y-3">
              <div className="bg-[#E8EFE3]/55 rounded-[14px] px-3 py-2 text-[11.5px] text-[#5B7350]">
                支持使用文字、过程图片、过程视频中的一种或多种方式介绍制作方法。
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="merchant-ingredients-input"
                    className="text-[12px] font-medium text-[#5A6256]"
                  >
                    食材与用量（文字，每行或顿号分隔）
                  </label>
                  <span className="text-[11px] text-[#6D875E] tabular-nums">
                    {parsedIngredients.length} 项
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
                  placeholder={'鲜桂鱼 1条\n番茄酱 3勺\n白糖 2勺'}
                  className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="merchant-steps-input"
                    className="text-[12px] font-medium text-[#5A6256]"
                  >
                    制作步骤（文字，每行一步）
                  </label>
                  <span className="text-[11px] text-[#6D875E] tabular-nums">
                    {parsedSteps.length} 步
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
                  placeholder={'处理食材并改花刀。\n热油炸至金黄酥脆。\n熬制酱汁淋上即可。'}
                  className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="merchant-recipe-notes"
                  className="block text-[12px] font-medium text-[#5A6256]"
                >
                  火候技巧 / 做法说明（选填）
                </label>
                <input
                  id="merchant-recipe-notes"
                  type="text"
                  value={recipeNotes}
                  onChange={(e) => {
                    setRecipeNotes(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="例如：复炸十秒外皮更酥脆"
                  className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
                />
              </div>

              {/* 制作过程图片 & 视频上传 */}
              <input
                ref={recipeImageInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  appendImages(e.target.files, setRecipeImages, 'rimg');
                  e.target.value = '';
                }}
                className="hidden"
                aria-label="选择制作过程图片"
              />
              <input
                ref={recipeReplaceImagesInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  replaceImages(e.target.files, recipeImages, setRecipeImages, 'rimg');
                  e.target.value = '';
                }}
                className="hidden"
                aria-label="重新选择制作过程图片"
              />
              <input
                ref={recipeVideoInputRef}
                type="file"
                accept="video/*"
                onChange={(e) => {
                  selectSingleVideo(e.target.files?.[0], recipeVideo, setRecipeVideo, 'rvid');
                  e.target.value = '';
                }}
                className="hidden"
                aria-label="选择制作过程视频"
              />

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => recipeImageInputRef.current?.click()}
                  className="py-2.5 px-3 rounded-2xl bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-[#5B7350]" />
                  <span>{recipeImages.length > 0 ? '添加过程图片' : '上传过程图片'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => recipeVideoInputRef.current?.click()}
                  className="py-2.5 px-3 rounded-2xl bg-[#F7EFE8] hover:bg-[#f0e3d6] text-[#A45D41] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  <span>{recipeVideo ? '更换过程视频' : '上传过程视频'}</span>
                </button>
              </div>

              {recipeImages.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#42483F]">
                      制作过程图片（{recipeImages.length} 张）
                    </span>
                    <button
                      type="button"
                      onClick={() => recipeReplaceImagesInputRef.current?.click()}
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#5B7350] hover:underline cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>重新选择</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {recipeImages.map((img, idx) => (
                      <div
                        key={img.id}
                        className="rounded-[14px] border border-[#E8EFE3] bg-[#FAFAF6] overflow-hidden"
                      >
                        <div className="px-3 py-1.5 flex items-center justify-between border-b border-[#E8EFE3]/80 bg-white">
                          <span className="text-[11px] font-medium text-[#687063] truncate max-w-[210px]">
                            过程图 {idx + 1} · {img.name || '本地图片'}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeSingleImage(img.id, setRecipeImages)}
                            aria-label={`删除过程图片 ${idx + 1}`}
                            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#B8563A] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>删除</span>
                          </button>
                        </div>
                        <div className="p-2 flex justify-center">
                          <img
                            src={img.url}
                            alt={img.name || `制作过程图片 ${idx + 1}`}
                            className="w-full h-auto max-h-[300px] object-contain mx-auto rounded-lg"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {recipeVideo && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#42483F]">
                      <Film className="w-3.5 h-3.5 text-[#A45D41]" />
                      <span className="truncate max-w-[200px]">
                        制作过程视频：{recipeVideo.name || '本地视频'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSingleVideo(recipeVideo, setRecipeVideo)}
                      aria-label="删除过程视频"
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#B8563A] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>删除视频</span>
                    </button>
                  </div>
                  <div className="rounded-[14px] border border-[#E8EFE3] bg-black overflow-hidden">
                    <video
                      key={recipeVideo.url}
                      src={recipeVideo.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-auto max-h-[340px] object-contain mx-auto bg-black"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <p className="text-[11px] text-[#8A9185] px-1 leading-relaxed">
          说明：本地上传的图片与视频通过浏览器临时文件地址（Object URL）展示，仅在当前浏览器会话内有效；定位坐标来自浏览器地理定位接口。
        </p>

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
            取消
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-[2] py-3 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14px] font-bold shadow-[0_6px_18px_rgba(233,154,104,0.3)] cursor-pointer disabled:opacity-60"
          >
            发布推荐
          </button>
        </div>
      </form>
    </div>
  );
};
