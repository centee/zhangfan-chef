import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ImagePlus,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Smile,
  Utensils,
  Video,
  X,
} from 'lucide-react';
import { MOOD_OPTIONS } from '../../data/kitchenData';
import type { CommunityMediaItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface ProfileCheckInComposePageProps {
  onCancel: () => void;
  onSubmit: (draft: {
    title: string;
    note: string;
    moodLabel?: string;
    mediaItems: CommunityMediaItem[];
  }) => void;
}

const IMAGE_EXT_REGEX = /\.(jpe?g|png|gif|webp|bmp|heic|heif|avif|svg)$/i;
const VIDEO_EXT_REGEX = /\.(mp4|mov|m4v|webm|ogg|avi|mkv)$/i;

function detectMediaType(file: File): 'image' | 'video' | null {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (IMAGE_EXT_REGEX.test(file.name)) return 'image';
  if (VIDEO_EXT_REGEX.test(file.name)) return 'video';
  return null;
}

export const ProfileCheckInComposePage: React.FC<ProfileCheckInComposePageProps> = ({
  onCancel,
  onSubmit,
}) => {
  const [dishTitle, setDishTitle] = useState('');
  const [selectedMoodLabel, setSelectedMoodLabel] = useState<string>('');
  const [note, setNote] = useState('');
  const [mediaItems, setMediaItems] = useState<CommunityMediaItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const mixedInputRef = useRef<HTMLInputElement | null>(null);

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

  const revokeUrlSafe = (url: string) => {
    URL.revokeObjectURL(url);
    createdUrlsRef.current.delete(url);
  };

  const handleFilesSelected = (
    e: React.ChangeEvent<HTMLInputElement>,
    replaceAll = false
  ) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    const validNewItems: CommunityMediaItem[] = [];
    const rejectedNames: string[] = [];

    files.forEach((file, idx) => {
      const detected = detectMediaType(file);
      if (!detected) {
        rejectedNames.push(file.name);
        return;
      }
      try {
        const objectUrl = URL.createObjectURL(file);
        createdUrlsRef.current.add(objectUrl);
        validNewItems.push({
          id: `chk-media-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          type: detected,
          url: objectUrl,
          name: file.name,
        });
      } catch {
        rejectedNames.push(file.name);
      }
    });

    if (rejectedNames.length > 0) {
      setUploadError(
        `以下文件格式不支持或读取失败：${rejectedNames.join('、')}，请选择图片或视频文件。`
      );
    } else {
      setUploadError(null);
    }

    if (validNewItems.length > 0) {
      setSubmitError(null);
      setMediaItems((prev) => {
        if (replaceAll) {
          prev.forEach((item) => revokeUrlSafe(item.url));
          return validNewItems;
        }
        return [...prev, ...validNewItems];
      });
    }
  };

  const handleRemoveMedia = (id: string) => {
    setMediaItems((prev) => {
      const target = prev.find((m) => m.id === id);
      if (target) revokeUrlSafe(target.url);
      return prev.filter((m) => m.id !== id);
    });
  };

  const handleClearAllMedia = () => {
    setMediaItems((prev) => {
      prev.forEach((item) => revokeUrlSafe(item.url));
      return [];
    });
    setUploadError(null);
  };

  const handleCancelClick = () => {
    mediaItems.forEach((item) => revokeUrlSafe(item.url));
    onCancel();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = dishTitle.trim();
    if (!cleanTitle) {
      setSubmitError('请先填写本次打卡的菜品名称');
      return;
    }

    const cleanNote = note.trim();
    const fallbackNote = selectedMoodLabel
      ? `下厨心情「${selectedMoodLabel}」，认真做好每一顿饭！`
      : '认真记录下厨日常，美味打卡 +1！';

    mediaItems.forEach((item) => {
      submittedUrlsRef.current.add(item.url);
    });

    onSubmit({
      title: cleanTitle,
      note: cleanNote || fallbackNote,
      moodLabel: selectedMoodLabel || undefined,
      mediaItems,
    });
  };

  const imageCount = mediaItems.filter((m) => m.type === 'image').length;
  const videoCount = mediaItems.filter((m) => m.type === 'video').length;

  return (
    <form
      onSubmit={handleSubmit}
      className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]"
      aria-label="记一笔打卡"
    >
      <SubPageHeader title="记一笔打卡" onBack={handleCancelClick} />

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFilesSelected(e, false)}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        onChange={(e) => handleFilesSelected(e, false)}
        className="hidden"
      />
      <input
        ref={mixedInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={(e) => handleFilesSelected(e, mediaItems.length > 0)}
        className="hidden"
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-6 space-y-4">
        {/* 1. 菜名与今日心情 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3.5">
          <div>
            <label
              htmlFor="checkin-dish-title"
              className="text-[13px] font-bold text-[#42483F] inline-flex items-center gap-1.5 mb-1.5"
            >
              <Utensils className="w-3.5 h-3.5 text-[#5B7350]" />
              <span>打卡菜品名称</span>
            </label>
            <input
              id="checkin-dish-title"
              type="text"
              value={dishTitle}
              onChange={(e) => {
                setDishTitle(e.target.value);
                if (submitError) setSubmitError(null);
              }}
              placeholder="输入今天做的菜名（如：番茄滑蛋拌饭）"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13.5px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#42483F] inline-flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-[#E99A68]" />
                <span>做菜心情</span>
              </span>
              {selectedMoodLabel && (
                <span className="text-[11px] text-[#5B7350] font-semibold">
                  当前心情：{selectedMoodLabel}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MOOD_OPTIONS.map((m) => {
                const active = selectedMoodLabel === m.label;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setSelectedMoodLabel((prev) => (prev === m.label ? '' : m.label))
                    }
                    className={`px-3 py-1.5 rounded-full text-[12px] font-medium border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#E8EFE3] border-[#91A982] text-[#42483F] font-bold'
                        : 'bg-[#FAFAF6] border-[#E8EFE3] text-[#687063] hover:border-[#91A982]/50'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <textarea
              id="checkin-mood-note"
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (submitError) setSubmitError(null);
              }}
              placeholder="写下今天下厨的心情、口感或小感悟..."
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] placeholder:text-[#8A9185] resize-none leading-relaxed focus:outline-none focus:border-[#91A982]"
            />
          </div>
        </section>

        {/* 2. 做菜时的图片或视频记录 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[13.5px] font-bold text-[#42483F]">做菜图片 / 视频记录</h2>
              <p className="text-[11px] text-[#8A9185] mt-0.5">
                支持从设备相册选择多张做菜照片或下厨视频留念
              </p>
            </div>
            {mediaItems.length > 0 && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#E8EFE3] text-[#5B7350] font-semibold shrink-0 tabular-nums">
                共 {mediaItems.length} 项
              </span>
            )}
          </div>

          {mediaItems.length > 0 ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                {mediaItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="relative aspect-square rounded-[14px] overflow-hidden bg-[#E8EFE3]/50 border border-[#E8EFE3]"
                  >
                    {item.type === 'image' ? (
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={item.url}
                        controls
                        playsInline
                        muted
                        preload="metadata"
                        className="w-full h-full object-cover bg-black"
                      />
                    )}

                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[9.5px] inline-flex items-center gap-0.5 pointer-events-none">
                      {item.type === 'video' ? (
                        <>
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>视频</span>
                        </>
                      ) : (
                        <span>{idx === 0 ? '封面' : '图片'}</span>
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(item.id)}
                      aria-label={`移除素材 ${item.name}`}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#42483F]/80 hover:bg-[#C8643B] text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => mixedInputRef.current?.click()}
                  className="aspect-square rounded-[14px] border-2 border-dashed border-[#C8D5C0] bg-[#FAFAF6] hover:bg-[#E8EFE3]/45 flex flex-col items-center justify-center gap-1 text-[#5B7350] cursor-pointer transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-[10.5px] font-semibold">继续添加</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-[11.5px]">
                <span className="text-[#7A8375] tabular-nums">
                  已选：{imageCount} 张图片 · {videoCount} 个视频
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => mixedInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] font-medium cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>重新选择</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllMedia}
                    className="px-2.5 py-1 rounded-full bg-[#FDF0EA] text-[#A45D41] font-medium cursor-pointer"
                  >
                    清空
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[16px] border-2 border-dashed border-[#C8D5C0] bg-[#FAFAF6] p-4 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-[#E8EFE3] text-[#5B7350] mx-auto flex items-center justify-center">
                <ImagePlus className="w-5 h-5" />
              </div>
              <div className="text-[12.5px] font-semibold text-[#42483F]">
                添加做菜时的照片或视频记录
              </div>
              <p className="text-[11px] text-[#8A9185]">
                拍下食材准备、翻炒过程或成品出锅的样子
              </p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="py-2 px-2 rounded-xl bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#5B7350]" />
              <span>选图片</span>
            </button>
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="py-2 px-2 rounded-xl bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Video className="w-3.5 h-3.5 text-[#E99A68]" />
              <span>选视频</span>
            </button>
            <button
              type="button"
              onClick={() => mixedInputRef.current?.click()}
              className="py-2 px-2 rounded-xl bg-[#FAFAF6] hover:bg-[#E8EFE3]/60 border border-[#E8EFE3] text-[#42483F] text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-[#687063]" />
              <span>混选添加</span>
            </button>
          </div>

          {uploadError && (
            <div className="rounded-xl bg-[#FDF0EA] border border-[#E99A68]/50 px-3 py-2 text-[11.5px] text-[#A45D41] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}
        </section>
      </div>

      <footer className="shrink-0 px-4 py-3 bg-[#FAFAF6]/95 border-t border-[#E8EFE3] space-y-2">
        {submitError && (
          <div className="text-[11.5px] text-[#C8643B] font-medium flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCancelClick}
            className="px-5 py-2.5 rounded-full bg-white border border-[#E8EFE3] hover:bg-[#E8EFE3]/50 text-[#5C6657] text-[13px] font-semibold cursor-pointer transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs"
          >
            <Check className="w-4 h-4" />
            <span>完成今日打卡</span>
          </button>
        </div>
      </footer>
    </form>
  );
};
