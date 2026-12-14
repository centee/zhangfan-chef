import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  Film,
  Hash,
  ImagePlus,
  Layers,
  Play,
  RefreshCw,
  Send,
  Trophy,
  Video,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChallengeItem, CommunityMediaItem } from '../../types/kitchen';

interface CommunityComposePageProps {
  challenges: ChallengeItem[];
  joinedChallengeIds: string[];
  onClose: () => void;
  onPublish: (draft: {
    title: string;
    content: string;
    topicTag: string;
    mediaType: 'image' | 'video';
    mediaItems: CommunityMediaItem[];
    image: string;
    challengeId?: string;
  }) => void;
}

const SUGGESTED_TOPICS = [
  '#今日好好吃饭',
  '#秋日家常菜',
  '#减脂轻食',
  '#周末烘焙',
  '#一人食记录',
];

const IMAGE_EXT_REGEX = /\.(jpe?g|png|gif|webp|bmp|heic|heif|avif|svg)$/i;
const VIDEO_EXT_REGEX = /\.(mp4|mov|m4v|webm|ogg|avi|mkv)$/i;

function detectMediaType(file: File): 'image' | 'video' | null {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (IMAGE_EXT_REGEX.test(file.name)) return 'image';
  if (VIDEO_EXT_REGEX.test(file.name)) return 'video';
  return null;
}

export const CommunityComposePage: React.FC<CommunityComposePageProps> = ({
  challenges,
  joinedChallengeIds,
  onClose,
  onPublish,
}) => {
  const [mediaItems, setMediaItems] = useState<CommunityMediaItem[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [topics, setTopics] = useState<string[]>([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPreviewCard, setShowPreviewCard] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const mixedInputRef = useRef<HTMLInputElement | null>(null);

  // 跟踪所有由本页面创建的 Object URL，便于精确释放，同时在发布时保留已发布 URL
  const createdUrlsRef = useRef<Set<string>>(new Set());
  const publishedUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const createdSet = createdUrlsRef.current;
    const publishedSet = publishedUrlsRef.current;
    return () => {
      createdSet.forEach((url) => {
        if (!publishedSet.has(url)) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  const hasUnsavedChanges =
    mediaItems.length > 0 ||
    title.trim().length > 0 ||
    content.trim().length > 0 ||
    topics.length > 0 ||
    topicInput.trim().length > 0 ||
    selectedChallengeId.length > 0;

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
          id: `media-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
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
        `以下文件格式不支持或读取失败：${rejectedNames.join('、')}，请选择本地图片或视频文件。`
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
      if (target) {
        revokeUrlSafe(target.url);
      }
      return prev.filter((m) => m.id !== id);
    });
  };

  const handleReselectAll = () => {
    mixedInputRef.current?.click();
  };

  const handleClearAllMedia = () => {
    setMediaItems((prev) => {
      prev.forEach((item) => revokeUrlSafe(item.url));
      return [];
    });
    setUploadError(null);
  };

  const normalizeTopic = (raw: string): string => {
    const trimmed = raw.trim().replace(/^#+/, '');
    return trimmed ? `#${trimmed}` : '';
  };

  const handleAddTopic = (rawValue?: string) => {
    const normalized = normalizeTopic(rawValue ?? topicInput);
    if (!normalized) return;
    setTopics((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    if (!rawValue) setTopicInput('');
  };

  const handleToggleSuggestedTopic = (tag: string) => {
    setTopics((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleRequestExit = () => {
    if (hasUnsavedChanges) {
      setShowDiscardConfirm(true);
      return;
    }
    onClose();
  };

  const handleConfirmDiscard = () => {
    mediaItems.forEach((item) => revokeUrlSafe(item.url));
    setShowDiscardConfirm(false);
    onClose();
  };

  const selectedChallenge = challenges.find((c) => c.id === selectedChallengeId) ?? null;

  const combinedTopicTag = (() => {
    const pendingTopic = normalizeTopic(topicInput);
    const list = pendingTopic && !topics.includes(pendingTopic) ? [...topics, pendingTopic] : topics;
    return list.join(' ');
  })();

  const derivedTitle =
    title.trim() ||
    content
      .trim()
      .split(/[\n。！？!?]/)[0]
      .slice(0, 24);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mediaItems.length === 0) {
      setSubmitError('请至少从本地设备选择 1 张图片或 1 个视频后再发布。');
      return;
    }
    if (!derivedTitle) {
      setSubmitError('请填写作品标题或描述内容后再发布。');
      return;
    }

    const firstImage = mediaItems.find((m) => m.type === 'image');
    const coverMedia = firstImage ?? mediaItems[0];
    const hasVideo = mediaItems.some((m) => m.type === 'video');

    mediaItems.forEach((item) => {
      publishedUrlsRef.current.add(item.url);
    });

    onPublish({
      title: derivedTitle,
      content: content.trim() || derivedTitle,
      topicTag: combinedTopicTag || (selectedChallenge ? `#${selectedChallenge.title}` : ''),
      mediaType: hasVideo ? 'video' : 'image',
      mediaItems,
      image: coverMedia.url,
      challengeId: selectedChallengeId || undefined,
    });
  };

  const imageCount = mediaItems.filter((m) => m.type === 'image').length;
  const videoCount = mediaItems.filter((m) => m.type === 'video').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 bg-[#FAFAF6] flex flex-col"
      role="dialog"
      aria-label="发表作品"
    >
      {/* 全屏顶部栏 */}
      <header className="shrink-0 px-3.5 py-3 bg-[#FAFAF6] border-b border-[#E8EFE3] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleRequestExit}
          className="w-8 h-8 rounded-full bg-[#E8EFE3]/80 hover:bg-[#dce7d5] text-[#42483F] flex items-center justify-center cursor-pointer shrink-0"
          aria-label="返回上一页"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <h1 className="text-[16px] font-bold text-[#42483F]">发表作品</h1>

        <button
          type="button"
          onClick={handleRequestExit}
          className="px-2.5 py-1 rounded-full text-[12px] font-medium text-[#687063] hover:bg-[#E8EFE3]/60 cursor-pointer shrink-0"
        >
          取消
        </button>
      </header>

      {/* 隐藏的浏览器本地文件选择器（支持多图、多视频、混选） */}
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

      {/* 纵向可滚动内容区 */}
      <form
        id="community-compose-form"
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto no-scrollbar px-4 py-3.5 space-y-4"
      >
        {/* 1. 本地素材上传与预览区 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-bold text-[#42483F]">本地图片 / 视频素材</h2>
              <p className="text-[11px] text-[#8A9185] mt-0.5">
                请从您的设备选择真实图片或视频（支持多图、多视频与混合选择）
              </p>
            </div>
            {mediaItems.length > 0 && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#E8EFE3] text-[#5B7350] font-semibold shrink-0 tabular-nums">
                共 {mediaItems.length} 项
              </span>
            )}
          </div>

          {/* 真实本地素材预览网格 */}
          {mediaItems.length > 0 ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                {mediaItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="relative aspect-square rounded-[14px] overflow-hidden bg-[#E8EFE3]/50 border border-[#E8EFE3] group"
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

                    {/* 左上角素材类型角标 */}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[9.5px] inline-flex items-center gap-0.5 pointer-events-none">
                      {item.type === 'video' ? (
                        <>
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>视频</span>
                        </>
                      ) : (
                        <span>{idx === 0 ? '封面图' : '图片'}</span>
                      )}
                    </span>

                    {/* 右上角独立删除按钮 */}
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(item.id)}
                      aria-label={`删除素材 ${item.name}`}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#42483F]/80 hover:bg-[#C8643B] text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    {/* 底部文件名提示 */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-1.5 py-1 pointer-events-none">
                      <div className="text-[9.5px] text-white truncate">{item.name}</div>
                    </div>
                  </div>
                ))}

                {/* 继续追加本地素材快捷格 */}
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="aspect-square rounded-[14px] border-2 border-dashed border-[#C8D5C0] bg-[#FAFAF6] hover:bg-[#E8EFE3]/45 flex flex-col items-center justify-center gap-1 text-[#5B7350] cursor-pointer transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-[10.5px] font-semibold">继续添加</span>
                </button>
              </div>

              {/* 素材统计与重选/清空操作 */}
              <div className="flex items-center justify-between gap-2 pt-1 text-[11.5px]">
                <span className="text-[#7A8375] tabular-nums">
                  已选：{imageCount} 张图片 · {videoCount} 个视频
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReselectAll}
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
            <div className="rounded-[16px] border-2 border-dashed border-[#C8D5C0] bg-[#FAFAF6] p-4 text-center space-y-2.5">
              <div className="w-11 h-11 rounded-full bg-[#E8EFE3] text-[#5B7350] mx-auto flex items-center justify-center">
                <ImagePlus className="w-5 h-5" />
              </div>
              <div className="text-[12.5px] font-semibold text-[#42483F]">
                从本地设备添加美食照片或视频
              </div>
              <p className="text-[11px] text-[#8A9185]">
                未提供预设素材库，必须选择至少 1 份真实本地图片或视频
              </p>
            </div>
          )}

          {/* 3 种本地选择触发按钮 */}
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
              onClick={() => {
                if (mixedInputRef.current) mixedInputRef.current.click();
              }}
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

        {/* 2. 作品标题与描述 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#42483F]">文字描述</h2>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSubmitError(null);
            }}
            placeholder="填写作品标题（如：今天炖了一锅番茄牛腩）"
            className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982]"
          />
          <textarea
            rows={4}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setSubmitError(null);
            }}
            placeholder="分享菜品口感、制作小窍门、食材搭配或今天的心情..."
            className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[13px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none focus:border-[#91A982] resize-none"
          />
        </section>

        {/* 3. 添加话题 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
          <div className="flex items-center gap-1.5">
            <Hash className="w-4 h-4 text-[#91A982]" />
            <h2 className="text-[14px] font-bold text-[#42483F]">添加话题</h2>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTopic();
                }
              }}
              placeholder="输入自定义话题，如 家常快手菜"
              className="flex-1 bg-[#FAFAF6] border border-[#E8EFE3] rounded-full px-3.5 py-1.5 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
            />
            <button
              type="button"
              onClick={() => handleAddTopic()}
              className="px-3.5 py-1.5 rounded-full bg-[#91A982] text-white text-[12px] font-semibold cursor-pointer shrink-0"
            >
              添加
            </button>
          </div>

          {topics.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {topics.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[11.5px] font-semibold"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => setTopics((prev) => prev.filter((t) => t !== tag))}
                    aria-label={`移除话题 ${tag}`}
                    className="w-4 h-4 rounded-full hover:bg-white/70 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {SUGGESTED_TOPICS.map((tag) => {
              const active = topics.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleToggleSuggestedTopic(tag)}
                  className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#42483F] border-[#42483F] text-white font-medium'
                      : 'bg-[#FAFAF6] border-[#E8EFE3] text-[#687063] hover:border-[#91A982]/50'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. 关联挑战（可选） */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#E99A68]" />
              <h2 className="text-[14px] font-bold text-[#42483F]">关联挑战（可选）</h2>
            </div>
            <span className="text-[11px] text-[#8A9185]">
              {selectedChallenge ? '已关联 1 项挑战' : '可不关联'}
            </span>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setSelectedChallengeId('')}
              className={`w-full px-3 py-2 rounded-xl border text-left text-[12.5px] flex items-center justify-between cursor-pointer transition-colors ${
                selectedChallengeId === ''
                  ? 'bg-[#E8EFE3]/85 border-[#91A982] text-[#42483F] font-semibold'
                  : 'bg-[#FAFAF6] border-[#E8EFE3] text-[#687063]'
              }`}
            >
              <span>不关联任何挑战，直接发表社区作品</span>
              {selectedChallengeId === '' && <Check className="w-4 h-4 text-[#5B7350]" />}
            </button>

            {challenges.map((ch) => {
              const selected = selectedChallengeId === ch.id;
              const isJoined = joinedChallengeIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChallengeId(ch.id)}
                  className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#FDF0EA] border-[#E99A68] text-[#42483F]'
                      : 'bg-[#FAFAF6] border-[#E8EFE3] text-[#5C6657] hover:border-[#91A982]/45'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12.5px] font-semibold truncate">{ch.title}</span>
                      {isJoined && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[9.5px] font-semibold shrink-0">
                          已参加
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] text-[#8A9185] truncate mt-0.5">
                      {ch.ruleSummary}
                    </div>
                  </div>
                  {selected && <Check className="w-4 h-4 text-[#D88246] shrink-0" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. 发布前预览开关与预览卡片 */}
        <section className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
          <button
            type="button"
            onClick={() => setShowPreviewCard((v) => !v)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-[#5B7350]" />
              <span className="text-[14px] font-bold text-[#42483F]">发布前作品预览</span>
            </div>
            <span className="text-[11.5px] text-[#5B7350] font-semibold">
              {showPreviewCard ? '收起预览' : '展开查看'}
            </span>
          </button>

          {showPreviewCard && (
            <div className="rounded-[16px] border border-[#E8EFE3] bg-[#FAFAF6] p-3 space-y-2.5">
              {mediaItems.length === 0 ? (
                <div className="text-[12px] text-[#8A9185] text-center py-4">
                  上传本地图片或视频后即可在此预览真实排版效果
                </div>
              ) : (
                <>
                  <div className="relative rounded-[14px] overflow-hidden aspect-[16/10] bg-[#E8EFE3]">
                    {mediaItems[0].type === 'video' ? (
                      <video
                        src={mediaItems[0].url}
                        controls
                        playsInline
                        muted
                        preload="metadata"
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : (
                      <img
                        src={mediaItems[0].url}
                        alt={mediaItems[0].name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#42483F]/75 text-white text-[10px] inline-flex items-center gap-1">
                      <Film className="w-3 h-3" />
                      <span>
                        {imageCount > 0 ? `${imageCount}图` : ''}
                        {imageCount > 0 && videoCount > 0 ? ' · ' : ''}
                        {videoCount > 0 ? `${videoCount}视频` : ''}
                      </span>
                    </span>
                  </div>

                  {combinedTopicTag && (
                    <div className="text-[11px] text-[#5B7350] font-medium">{combinedTopicTag}</div>
                  )}
                  <div className="text-[14px] font-bold text-[#42483F]">
                    {derivedTitle || '（未填写标题）'}
                  </div>
                  {content.trim() && (
                    <p className="text-[12px] text-[#5C6657] leading-relaxed">{content.trim()}</p>
                  )}
                  {selectedChallenge && (
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8EFE3] text-[#5B7350] text-[11px] font-semibold">
                      <Trophy className="w-3 h-3 text-[#D88246]" />
                      <span>参与挑战：{selectedChallenge.title}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>

        {/* 底部留白提示：说明当前为本地前端演示 */}
        <p className="text-[11px] text-[#8A9185] text-center pb-2">
          提示：当前为纯前端本地演示，所选图片与视频仅在本次浏览器会话中预览，不会上传至远端服务器。
        </p>
      </form>

      {/* 底部固定发布栏（独立 flex 块，不遮挡上方预览与输入） */}
      <footer className="shrink-0 px-4 py-3 bg-[#FAFAF6] border-t border-[#E8EFE3] space-y-2">
        {submitError && (
          <div className="text-[11.5px] text-[#C8643B] font-medium flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}
        <button
          type="submit"
          form="community-compose-form"
          className={`w-full py-2.5 rounded-full text-[14px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            mediaItems.length > 0 && Boolean(derivedTitle)
              ? 'bg-[#91A982] hover:bg-[#829b72] text-white shadow-[0_6px_16px_rgba(91,115,80,0.22)]'
              : 'bg-[#DDE5D7] text-[#687063]'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>发布作品</span>
        </button>
      </footer>

      {/* 放弃编辑确认弹框 */}
      <AnimatePresence>
        {showDiscardConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDiscardConfirm(false)}
              className="absolute inset-0 bg-[#42483F]/35 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              role="alertdialog"
              aria-label="确认放弃编辑"
              className="relative z-10 w-full max-w-[300px] bg-[#FAFAF6] rounded-[22px] p-4 border border-[#E8EFE3] shadow-2xl space-y-3 text-center"
            >
              <h3 className="text-[15px] font-bold text-[#42483F]">放弃本次编辑？</h3>
              <p className="text-[12px] text-[#7A8375] leading-relaxed">
                离开后已选择的本地素材与编辑内容将被清空，不会生成帖子。
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDiscardConfirm(false)}
                  className="flex-1 py-2 rounded-full bg-[#E8EFE3] text-[#42483F] text-[12.5px] font-semibold cursor-pointer"
                >
                  继续编辑
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDiscard}
                  className="flex-1 py-2 rounded-full bg-[#E99A68] text-[#42483F] text-[12.5px] font-bold cursor-pointer"
                >
                  确认放弃
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Re-export Plus icon helper usage safely
function Plus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className={className}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}
