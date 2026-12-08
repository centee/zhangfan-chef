import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  Info,
  RefreshCw,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import type { ChallengeItem } from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

interface DraftLocalImage {
  id: string;
  url: string;
  name: string;
}

interface ChallengeCheckInPageProps {
  challengeId: string;
  challengeTitle: string;
  communityChallenges: ChallengeItem[];
  onCancel: () => void;
  onSubmitCheckIn: (payload: {
    challengeId: string;
    challengeTitle: string;
    dishTitle: string;
    note: string;
    images: string[];
    isLocalMedia: boolean;
    shareToCommunity: boolean;
    communityChallengeId?: string;
  }) => void;
}

export const ChallengeCheckInPage: React.FC<ChallengeCheckInPageProps> = ({
  challengeId,
  challengeTitle,
  communityChallenges,
  onCancel,
  onSubmitCheckIn,
}) => {
  const [dishTitle, setDishTitle] = useState(challengeTitle);
  const [note, setNote] = useState('');
  const [draftImages, setDraftImages] = useState<DraftLocalImage[]>([]);
  const [shareToCommunity, setShareToCommunity] = useState(false);
  const [selectedCommunityId, setSelectedCommunityId] = useState<string>(() => {
    const official = communityChallenges.find((c) => c.id === 'ch-official-autumn');
    return official?.id ?? communityChallenges[0]?.id ?? '';
  });
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const draftUrlsRef = useRef<string[]>([]);
  const submittedRef = useRef(false);

  useEffect(() => {
    draftUrlsRef.current = draftImages.map((img) => img.url);
  }, [draftImages]);

  // 组件卸载时，如未提交则释放全部临时 Object URL
  useEffect(() => {
    return () => {
      if (!submittedRef.current) {
        for (const url of draftUrlsRef.current) {
          URL.revokeObjectURL(url);
        }
      }
    };
  }, []);

  const handleSelectFiles = (
    e: React.ChangeEvent<HTMLInputElement>,
    replaceExisting = false
  ) => {
    const files = Array.from(e.target.files ?? []).filter((f) =>
      f.type.startsWith('image/')
    );
    e.target.value = '';
    if (files.length === 0) return;

    const added: DraftLocalImage[] = files.map((file, idx) => ({
      id: `chk-img-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setDraftImages((prev) => {
      if (replaceExisting) {
        for (const old of prev) {
          URL.revokeObjectURL(old.url);
        }
        return added;
      }
      return [...prev, ...added];
    });
    setFormError(null);
  };

  const handleRemoveImage = (id: string) => {
    setDraftImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((img) => img.id !== id);
    });
  };

  const handleClearAndReselect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.dataset.replace = 'true';
      fileInputRef.current.click();
    }
  };

  const handleCancelClick = () => {
    for (const item of draftImages) {
      URL.revokeObjectURL(item.url);
    }
    draftUrlsRef.current = [];
    onCancel();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNote = note.trim();
    const cleanTitle = dishTitle.trim() || challengeTitle;

    if (!cleanNote && draftImages.length === 0) {
      setFormError('请填写打卡心得，或至少上传一张作品图片后再提交。');
      return;
    }

    if (shareToCommunity && !selectedCommunityId) {
      setFormError('当前没有可关联的社区挑战活动，请取消勾选或稍后再试。');
      return;
    }

    submittedRef.current = true;
    onSubmitCheckIn({
      challengeId,
      challengeTitle,
      dishTitle: cleanTitle,
      note: cleanNote || `完成了「${challengeTitle}」打卡记录！`,
      images: draftImages.map((img) => img.url),
      isLocalMedia: draftImages.length > 0,
      shareToCommunity,
      communityChallengeId: shareToCommunity ? selectedCommunityId : undefined,
    });
  };

  return (
    <div className="flex flex-col min-h-full bg-[#FAFAF6] relative">
      <SubPageHeader title="记录挑战打卡" onBack={handleCancelClick} />

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        <div className="flex-1 px-4 pt-3 pb-28 space-y-4">
          {/* 所属挑战提示卡 */}
          <div className="bg-[#F7EFE8] rounded-[18px] p-3.5 border border-[#EBDCD1] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#A45D41]">
                当前打卡所属挑战
              </span>
              <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white text-[#7C685B]">
                {challengeId}
              </span>
            </div>
            <div className="text-[15.5px] font-bold text-[#42483F]">{challengeTitle}</div>
          </div>

          {/* 作品名称与打卡心得 */}
          <div className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-semibold text-[#42483F]">
                本次料理名称
              </span>
              <input
                type="text"
                value={dishTitle}
                onChange={(e) => setDishTitle(e.target.value)}
                placeholder="例如：金汤番茄滑蛋盖饭"
                className="w-full bg-[#FAFAF6] border border-[#E8EFE3] focus:border-[#91A982] rounded-xl px-3.5 py-2 text-[13.5px] text-[#42483F] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-semibold text-[#42483F]">
                打卡心得 / 做法记录
              </span>
              <textarea
                rows={4}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="写下今天番茄处理的小技巧、调味心得或下厨感受..."
                className="w-full bg-[#FAFAF6] border border-[#E8EFE3] focus:border-[#91A982] rounded-xl px-3.5 py-2.5 text-[13px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none resize-none leading-relaxed"
              />
            </label>
          </div>

          {/* 本地多图上传与预览 */}
          <div className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[13.5px] font-bold text-[#42483F]">
                  上传美食图片（可选，支持多张）
                </h3>
                <p className="text-[11px] text-[#8A9185] mt-0.5">
                  仅在当前浏览器会话内展示，页面刷新后本地图片不会持久化恢复
                </p>
              </div>
              {draftImages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAndReselect}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAFAF6] hover:bg-[#E8EFE3] text-[#5B7350] text-[11px] font-semibold border border-[#E8EFE3] cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>重新选择</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const shouldReplace = e.currentTarget.dataset.replace === 'true';
                e.currentTarget.dataset.replace = 'false';
                handleSelectFiles(e, shouldReplace);
              }}
              className="hidden"
            />

            {draftImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {draftImages.map((img, index) => (
                  <div
                    key={img.id}
                    className="relative aspect-square rounded-xl overflow-hidden bg-[#E8EFE3] border border-[#E8EFE3]"
                  >
                    <img
                      src={img.url}
                      alt={`打卡预览图 ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-[#42483F]/70 text-white text-[9.5px] tabular-nums">
                      {index === 0 ? '封面' : `#${index + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#42483F]/75 hover:bg-[#42483F] text-white flex items-center justify-center cursor-pointer"
                      aria-label={`删除第 ${index + 1} 张图片`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.dataset.replace = 'false';
                      fileInputRef.current.click();
                    }
                  }}
                  className="aspect-square rounded-xl border-2 border-dashed border-[#CBD6C3] hover:border-[#91A982] bg-[#FAFAF6] flex flex-col items-center justify-center gap-1 text-[#5B7350] cursor-pointer transition-colors"
                >
                  <ImagePlus className="w-5 h-5" />
                  <span className="text-[11px] font-medium">继续添加</span>
                </button>
              </div>
            )}

            {draftImages.length === 0 ? (
              <button
                type="button"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.dataset.replace = 'false';
                    fileInputRef.current.click();
                  }
                }}
                className="w-full py-5 rounded-2xl border-2 border-dashed border-[#CBD6C3] hover:border-[#91A982] bg-[#FAFAF6] flex flex-col items-center justify-center gap-1.5 text-[#5B7350] cursor-pointer transition-colors"
              >
                <ImagePlus className="w-6 h-6" />
                <span className="text-[13px] font-semibold">选择本地图片（可多选）</span>
                <span className="text-[11px] text-[#8A9185]">支持 JPG、PNG、WebP 等格式</span>
              </button>
            ) : (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDraftImages((prev) => {
                      for (const item of prev) {
                        URL.revokeObjectURL(item.url);
                      }
                      return [];
                    });
                  }}
                  className="inline-flex items-center gap-1 text-[11.5px] text-[#8A9185] hover:text-[#A45D41] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空已选图片</span>
                </button>
              </div>
            )}
          </div>

          {/* 社区分享可选项（默认不勾选，严格隔离挑战 ID） */}
          <div className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
            <button
              type="button"
              onClick={() => {
                setShareToCommunity((v) => !v);
                setFormError(null);
              }}
              role="checkbox"
              aria-checked={shareToCommunity}
              className="w-full flex items-start gap-2.5 text-left cursor-pointer"
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  shareToCommunity
                    ? 'bg-[#91A982] text-white'
                    : 'border-2 border-[#C8D2C2] bg-white'
                }`}
              >
                {shareToCommunity && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#42483F]">
                  <Share2 className="w-3.5 h-3.5 text-[#E99A68]" />
                  <span>同时分享到社区挑战作品</span>
                </div>
                <p className="text-[11.5px] text-[#8A9185] mt-0.5 leading-relaxed">
                  默认仅保存到你的个人打卡记录；勾选后将额外创建一条独立社区作品并关联所选社区挑战赛。
                </p>
              </div>
            </button>

            {shareToCommunity && (
              <div className="pt-2 border-t border-[#E8EFE3] space-y-2">
                <div className="text-[12px] font-semibold text-[#42483F]">
                  选择要关联的社区挑战活动：
                </div>
                {communityChallenges.length === 0 ? (
                  <p className="text-[12px] text-[#A45D41]">
                    暂无可关联的社区挑战活动，仅支持保存个人打卡记录。
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {communityChallenges.map((ch) => {
                      const active = selectedCommunityId === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setSelectedCommunityId(ch.id)}
                          className={`px-3 py-1.5 rounded-xl text-[12px] font-medium border cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#E8EFE3] border-[#91A982] text-[#42483F] font-bold'
                              : 'bg-[#FAFAF6] border-[#E8EFE3] text-[#687063] hover:border-[#91A982]/50'
                          }`}
                        >
                          {ch.title}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 独立状态提示 */}
          <div className="rounded-[16px] bg-[#E8EFE3]/60 px-3.5 py-2.5 flex items-start gap-2 text-[11.5px] text-[#5C6657] leading-relaxed">
            <Info className="w-4 h-4 text-[#5B7350] shrink-0 mt-0.5" />
            <span>
              提交后将生成独立的个人打卡记录，不会自动勾选或完成「今日挑战」的任务步骤。
            </span>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-[#FDF0EA] border border-[#E99A68]/45 px-3 py-2 text-[12px] text-[#A45D41] font-medium"
            >
              {formError}
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="sticky bottom-0 left-0 right-0 z-20 p-3.5 bg-[#FAFAF6]/95 backdrop-blur-md border-t border-[#E8EFE3] flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCancelClick}
            className="px-5 py-2.5 rounded-full bg-white border border-[#E8EFE3] hover:bg-[#E8EFE3]/50 text-[#687063] text-[13.5px] font-semibold cursor-pointer"
          >
            取消
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[14px] font-bold shadow-[0_6px_18px_rgba(233,154,104,0.28)] cursor-pointer transition-colors"
          >
            确认打卡
          </button>
        </div>
      </form>
    </div>
  );
};
