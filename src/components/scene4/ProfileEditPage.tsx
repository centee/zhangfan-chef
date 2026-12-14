import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  ImagePlus,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { CHEF_HAT_IMAGE, CHEF_HUMAN_IMAGE } from '../../data/kitchenData';
import type { AssistantForm, UserProfileInfo } from '../../types/kitchen';

interface ProfileEditPageProps {
  profile: UserProfileInfo;
  city: string;
  assistantForm: AssistantForm;
  onBack: () => void;
  onToggleAssistantForm: () => void;
  onOpenCityPicker: () => void;
  onSaveProfile: (next: UserProfileInfo) => void;
}

type EditSubView =
  | 'main'
  | 'preview'
  | 'edit-nickname'
  | 'edit-kitchenId'
  | 'edit-cover'
  | 'edit-bio'
  | 'edit-gender'
  | 'edit-birthday'
  | 'edit-occupation'
  | 'edit-school';

const BIO_SUGGESTIONS = [
  '把一日三餐煮出温柔烟火气',
  '热爱时令食材与快手家常菜',
  '在厨房里慢炖生活的小确幸',
];

const OCCUPATION_SUGGESTIONS = [
  '美食博主',
  '上班族',
  '学生',
  '自由职业',
  '设计师',
  '厨师 / 烘焙师',
  '全职照料家庭',
];

const GENDER_OPTIONS = ['女', '男', '保密'];

const COVER_PRESETS: { id: string; label: string; value: string; style: string }[] = [
  {
    id: 'sky',
    label: '晴空淡蓝',
    value: 'preset:linear-gradient(135deg, #7CC4F2 0%, #BBE3FA 55%, #E4F4FE 100%)',
    style: 'linear-gradient(135deg, #7CC4F2 0%, #BBE3FA 55%, #E4F4FE 100%)',
  },
  {
    id: 'sage',
    label: '鼠尾草绿',
    value: 'preset:linear-gradient(135deg, #91A982 0%, #C8D9BE 60%, #E8EFE3 100%)',
    style: 'linear-gradient(135deg, #91A982 0%, #C8D9BE 60%, #E8EFE3 100%)',
  },
  {
    id: 'peach',
    label: '暖阳杏粉',
    value: 'preset:linear-gradient(135deg, #E99A68 0%, #F5C4A2 55%, #FDF0EA 100%)',
    style: 'linear-gradient(135deg, #E99A68 0%, #F5C4A2 55%, #FDF0EA 100%)',
  },
  {
    id: 'cream',
    label: '奶油米白',
    value: 'preset:linear-gradient(135deg, #E6E3D8 0%, #F3F0E6 55%, #FAFAF6 100%)',
    style: 'linear-gradient(135deg, #E6E3D8 0%, #F3F0E6 55%, #FAFAF6 100%)',
  },
];

function getCoverBackgroundProps(coverImage?: string): {
  isPreset: boolean;
  backgroundStyle?: string;
  imageUrl?: string;
} {
  if (!coverImage) {
    return { isPreset: true, backgroundStyle: COVER_PRESETS[0].style };
  }
  if (coverImage.startsWith('preset:')) {
    return { isPreset: true, backgroundStyle: coverImage.slice('preset:'.length) };
  }
  return { isPreset: false, imageUrl: coverImage };
}

export const ProfileEditPage: React.FC<ProfileEditPageProps> = ({
  profile,
  city,
  assistantForm,
  onBack,
  onToggleAssistantForm,
  onOpenCityPicker,
  onSaveProfile,
}) => {
  const [subView, setSubView] = useState<EditSubView>('main');
  const [draftValue, setDraftValue] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const defaultChefAvatar = assistantForm === 'hat' ? CHEF_HAT_IMAGE : CHEF_HUMAN_IMAGE;
  const activeAvatarSrc = profile.avatarUrl || defaultChefAvatar;
  const coverVisual = getCoverBackgroundProps(profile.coverImage);

  const handleAvatarSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') && !/\.(jpe?g|png|gif|webp|bmp|heic|heif|avif|svg)$/i.test(file.name)) {
      setErrorMsg('请选择相册中的图片文件作为头像');
      return;
    }
    setErrorMsg(null);
    const url = URL.createObjectURL(file);
    onSaveProfile({
      ...profile,
      avatarUrl: url,
    });
  };

  const handleCoverFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') && !/\.(jpe?g|png|gif|webp|bmp|heic|heif|avif|svg)$/i.test(file.name)) {
      setErrorMsg('请选择图片文件作为主页背景图');
      return;
    }
    setErrorMsg(null);
    const url = URL.createObjectURL(file);
    onSaveProfile({
      ...profile,
      coverImage: url,
    });
  };

  const openTextEditor = (
    target: 'edit-nickname' | 'edit-kitchenId' | 'edit-bio' | 'edit-birthday' | 'edit-occupation' | 'edit-school',
    initialVal: string
  ) => {
    setDraftValue(initialVal);
    setErrorMsg(null);
    setSubView(target);
  };

  const saveSingleField = (field: keyof UserProfileInfo, value: string, requiredLabel?: string) => {
    const trimmed = value.trim();
    if (requiredLabel && !trimmed) {
      setErrorMsg(`请输入${requiredLabel}后再保存`);
      return;
    }
    setErrorMsg(null);
    onSaveProfile({
      ...profile,
      [field]: trimmed || undefined,
    });
    setSubView('main');
  };

  // 子页面：主页预览
  if (subView === 'preview') {
    const metaTags = [
      profile.gender,
      profile.birthday ? `生日 ${profile.birthday}` : '',
      city,
      profile.occupation,
      profile.school,
    ].filter(Boolean);

    return (
      <div className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]" aria-label="资料预览">
        <header className="shrink-0 h-12 px-3.5 flex items-center justify-between bg-[#FAFAF6] border-b border-[#E8EFE3]">
          <button
            type="button"
            onClick={() => setSubView('main')}
            aria-label="返回编辑资料"
            className="w-9 h-9 rounded-full hover:bg-[#E8EFE3]/60 text-[#42483F] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-bold text-[#42483F]">主页资料预览</h1>
          <span className="w-9" aria-hidden="true" />
        </header>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          <div className="rounded-[24px] overflow-hidden border border-[#E8EFE3] bg-white shadow-xs">
            <div className="relative h-36 w-full">
              {coverVisual.isPreset ? (
                <div
                  className="w-full h-full"
                  style={{ background: coverVisual.backgroundStyle }}
                />
              ) : (
                <img
                  src={coverVisual.imageUrl}
                  alt="主页背景图"
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            </div>

            <div className="px-4 pb-4 -mt-9 relative z-10 space-y-2.5">
              <div className="w-[72px] h-[72px] rounded-full bg-white p-1 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center">
                <img
                  src={activeAvatarSrc}
                  alt="头像预览"
                  className={`w-full h-full rounded-full ${
                    profile.avatarUrl ? 'object-cover' : 'object-contain bg-[#E8EFE3]/65'
                  }`}
                />
              </div>

              <div>
                <h2 className="text-[18px] font-bold text-[#42483F]">{profile.nickname}</h2>
                <p className="text-[12px] text-[#7A8375] tabular-nums mt-0.5">
                  小厨号：{profile.kitchenId}
                </p>
              </div>

              <p className="text-[13px] text-[#5C6657] leading-relaxed">
                {profile.bio || '把一日三餐煮出温柔烟火气'}
              </p>

              {metaTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {metaTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full bg-[#E8EFE3]/80 text-[#5B7350] text-[11px] font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSubView('main')}
            className="w-full py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-bold cursor-pointer transition-colors"
          >
            返回继续编辑
          </button>
        </div>
      </div>
    );
  }

  // 子页面：修改背景图
  if (subView === 'edit-cover') {
    return (
      <div className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]" aria-label="设置背景图">
        <header className="shrink-0 h-12 px-3.5 flex items-center justify-between bg-[#FAFAF6] border-b border-[#E8EFE3]">
          <button
            type="button"
            onClick={() => setSubView('main')}
            aria-label="返回编辑资料"
            className="w-9 h-9 rounded-full hover:bg-[#E8EFE3]/60 text-[#42483F] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-bold text-[#42483F]">设置主页背景图</h1>
          <span className="w-9" aria-hidden="true" />
        </header>

        <input
          ref={coverInputRef}
          type="file"
          accept="image/*"
          onChange={handleCoverFileSelected}
          className="hidden"
        />

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          <div className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-3">
            <div className="text-[13px] font-bold text-[#42483F]">当前背景预览</div>
            <div className="h-36 rounded-[16px] overflow-hidden border border-[#E8EFE3]">
              {coverVisual.isPreset ? (
                <div
                  className="w-full h-full"
                  style={{ background: coverVisual.backgroundStyle }}
                />
              ) : (
                <img
                  src={coverVisual.imageUrl}
                  alt="当前背景图"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="w-full py-2.5 rounded-full bg-[#91A982] hover:bg-[#829b72] text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <ImagePlus className="w-4 h-4" />
              <span>从手机相册选择背景图</span>
            </button>
          </div>

          <div className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5">
            <div className="text-[13px] font-bold text-[#42483F]">推荐纯色渐变背景</div>
            <div className="grid grid-cols-2 gap-2.5">
              {COVER_PRESETS.map((preset) => {
                const isSelected =
                  profile.coverImage === preset.value ||
                  (!profile.coverImage && preset.id === 'sky');
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSaveProfile({ ...profile, coverImage: preset.value });
                      setSubView('main');
                    }}
                    className={`rounded-[14px] p-2 border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#91A982] bg-[#E8EFE3]/45'
                        : 'border-[#E8EFE3] bg-[#FAFAF6]'
                    }`}
                  >
                    <div
                      className="h-14 rounded-[10px] mb-1.5"
                      style={{ background: preset.style }}
                    />
                    <div className="flex items-center justify-between text-[12px] font-medium text-[#42483F]">
                      <span>{preset.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#5B7350]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 子页面：选择性别
  if (subView === 'edit-gender') {
    return (
      <div className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]" aria-label="选择性别">
        <header className="shrink-0 h-12 px-3.5 flex items-center justify-between bg-[#FAFAF6] border-b border-[#E8EFE3]">
          <button
            type="button"
            onClick={() => setSubView('main')}
            aria-label="返回编辑资料"
            className="w-9 h-9 rounded-full hover:bg-[#E8EFE3]/60 text-[#42483F] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-bold text-[#42483F]">选择性别</h1>
          <span className="w-9" aria-hidden="true" />
        </header>

        <div className="p-4">
          <div className="bg-white rounded-[18px] divide-y divide-[#F0F2ED] overflow-hidden border border-[#E8EFE3]">
            {GENDER_OPTIONS.map((opt) => {
              const active = profile.gender === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onSaveProfile({ ...profile, gender: opt });
                    setSubView('main');
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-[14.5px] text-[#42483F] hover:bg-[#FAFAF6] cursor-pointer"
                >
                  <span className={active ? 'font-bold text-[#5B7350]' : ''}>{opt}</span>
                  {active && <Check className="w-4 h-4 text-[#5B7350]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 子页面：文本/日期单字段全屏编辑视图
  if (subView !== 'main') {
    const editorConfig: Record<
      Exclude<EditSubView, 'main' | 'preview' | 'edit-cover' | 'edit-gender'>,
      {
        title: string;
        field: keyof UserProfileInfo;
        placeholder: string;
        maxLength?: number;
        requiredLabel?: string;
        multiline?: boolean;
        inputType?: 'text' | 'date';
        suggestions?: string[];
      }
    > = {
      'edit-nickname': {
        title: '修改名字',
        field: 'nickname',
        placeholder: '输入你的厨友昵称',
        maxLength: 16,
        requiredLabel: '名字',
      },
      'edit-kitchenId': {
        title: '修改小厨号',
        field: 'kitchenId',
        placeholder: '输入你的专属小厨号',
        maxLength: 20,
        requiredLabel: '小厨号',
      },
      'edit-bio': {
        title: '编辑简介',
        field: 'bio',
        placeholder: '介绍一下自己吧，比如擅长菜系或下厨心情...',
        maxLength: 60,
        multiline: true,
        suggestions: BIO_SUGGESTIONS,
      },
      'edit-birthday': {
        title: '选择生日',
        field: 'birthday',
        placeholder: '请选择生日日期',
        inputType: 'date',
      },
      'edit-occupation': {
        title: '填写职业',
        field: 'occupation',
        placeholder: '输入你的职业或生活身份',
        maxLength: 20,
        suggestions: OCCUPATION_SUGGESTIONS,
      },
      'edit-school': {
        title: '填写学校',
        field: 'school',
        placeholder: '输入所在或毕业院校名称',
        maxLength: 30,
      },
    };

    const cfg = editorConfig[subView];

    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveSingleField(cfg.field, draftValue, cfg.requiredLabel);
        }}
        className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]"
        aria-label={cfg.title}
      >
        <header className="shrink-0 h-12 px-3.5 flex items-center justify-between bg-[#FAFAF6] border-b border-[#E8EFE3]">
          <button
            type="button"
            onClick={() => setSubView('main')}
            aria-label="返回编辑资料"
            className="w-9 h-9 rounded-full hover:bg-[#E8EFE3]/60 text-[#42483F] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-bold text-[#42483F]">{cfg.title}</h1>
          <button
            type="submit"
            className="px-3 py-1 rounded-full bg-[#91A982] text-white text-[12.5px] font-semibold cursor-pointer"
          >
            保存
          </button>
        </header>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          <div className="bg-white rounded-[18px] p-3.5 border border-[#E8EFE3] space-y-2">
            {cfg.multiline ? (
              <textarea
                rows={4}
                maxLength={cfg.maxLength}
                value={draftValue}
                onChange={(e) => {
                  setDraftValue(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={cfg.placeholder}
                className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[14px] text-[#42483F] resize-none leading-relaxed focus:outline-none focus:border-[#91A982]"
              />
            ) : (
              <input
                type={cfg.inputType ?? 'text'}
                maxLength={cfg.maxLength}
                value={draftValue}
                onChange={(e) => {
                  setDraftValue(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={cfg.placeholder}
                className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3.5 py-2.5 text-[14px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
              />
            )}

            {cfg.maxLength && (
              <div className="flex items-center justify-between text-[11px] text-[#8A9185] tabular-nums">
                <span>支持随时修改</span>
                <span>
                  {draftValue.length}/{cfg.maxLength}
                </span>
              </div>
            )}

            {errorMsg && (
              <p className="text-[12px] text-[#C8643B] bg-[#FDF0EA] px-3 py-1.5 rounded-xl">
                {errorMsg}
              </p>
            )}
          </div>

          {cfg.suggestions && (
            <div className="bg-white rounded-[18px] p-3.5 border border-[#E8EFE3] space-y-2">
              <div className="text-[12px] font-semibold text-[#687063]">快捷填入</div>
              <div className="flex flex-wrap gap-1.5">
                {cfg.suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setDraftValue(item)}
                    className="px-3 py-1.5 rounded-full bg-[#E8EFE3]/75 hover:bg-[#E8EFE3] text-[#42483F] text-[12px] font-medium cursor-pointer transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </form>
    );
  }

  // 主编辑资料页面（参考图清单式排版，已移除实名认证与原创信息）
  return (
    <div
      className="h-full flex flex-col overflow-hidden bg-[#F5F6F3]"
      aria-label="编辑个人主页"
    >
      {/* 隐藏的手机相册照片选择框 */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarSelected}
        className="hidden"
      />

      {/* 顶部栏：<  编辑资料  预览 */}
      <header className="shrink-0 h-12 px-3.5 flex items-center justify-between bg-[#F5F6F3]">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="w-9 h-9 rounded-full hover:bg-white/70 text-[#42483F] flex items-center justify-center cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[16px] font-bold text-[#42483F]">编辑资料</h1>

        <button
          type="button"
          onClick={() => setSubView('preview')}
          className="px-2.5 py-1 rounded-full hover:bg-white/70 text-[13.5px] font-medium text-[#5C6657] cursor-pointer transition-colors"
        >
          预览
        </button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-8 space-y-3">
        {/* 顶部居中头像：点击直接从手机相册选照片 */}
        <div className="flex flex-col items-center justify-center py-3 space-y-2">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            aria-label="更换头像照片"
            className="relative w-[84px] h-[84px] rounded-full bg-[#E8EFE3] p-0.5 shadow-xs cursor-pointer group"
          >
            <img
              src={activeAvatarSrc}
              alt="当前用户头像"
              className={`w-full h-full rounded-full ${
                profile.avatarUrl ? 'object-cover' : 'object-contain bg-white/90 p-1.5'
              }`}
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#2B2E29] text-white border-2 border-[#F5F6F3] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Camera className="w-3.5 h-3.5" />
            </span>
          </button>

          <div className="flex items-center gap-3 text-[11.5px]">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="text-[#687063] hover:text-[#42483F] font-medium cursor-pointer"
            >
              点击头像从手机相册选择照片
            </button>
            {profile.avatarUrl ? (
              <button
                type="button"
                onClick={() => onSaveProfile({ ...profile, avatarUrl: undefined })}
                className="text-[#A45D41] hover:underline cursor-pointer"
              >
                恢复默认
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleAssistantForm}
                className="inline-flex items-center gap-0.5 text-[#5B7350] hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>切换默认形象</span>
              </button>
            )}
          </div>

          {errorMsg && (
            <p className="text-[11.5px] text-[#C8643B] bg-[#FDF0EA] px-3 py-1 rounded-full">
              {errorMsg}
            </p>
          )}
        </div>

        {/* 第一组资料卡片：名字、小厨号、背景图（已按要求去除实名认证） */}
        <section className="bg-white rounded-[18px] divide-y divide-[#F1F3EE] overflow-hidden shadow-[0_1px_4px_rgba(66,72,63,0.03)]">
          <ProfileRow
            label="名字"
            value={profile.nickname}
            onClick={() => openTextEditor('edit-nickname', profile.nickname)}
          />
          <ProfileRow
            label="小厨号"
            value={profile.kitchenId}
            tabular
            onClick={() => openTextEditor('edit-kitchenId', profile.kitchenId)}
          />
          <button
            type="button"
            onClick={() => setSubView('edit-cover')}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAF6] transition-colors cursor-pointer"
          >
            <span className="text-[14px] text-[#7A8375] shrink-0 w-16">背景图</span>
            <div className="flex-1 flex items-center">
              <div className="w-11 h-9 rounded-[8px] overflow-hidden border border-[#E8EFE3]">
                {coverVisual.isPreset ? (
                  <div
                    className="w-full h-full"
                    style={{ background: coverVisual.backgroundStyle }}
                  />
                ) : (
                  <img
                    src={coverVisual.imageUrl}
                    alt="背景图缩略图"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B4BCB0] shrink-0" />
          </button>
        </section>

        {/* 第二组资料卡片：简介 */}
        <section className="bg-white rounded-[18px] overflow-hidden shadow-[0_1px_4px_rgba(66,72,63,0.03)]">
          <ProfileRow
            label="简介"
            value={profile.bio}
            placeholder="介绍一下自己"
            onClick={() => openTextEditor('edit-bio', profile.bio)}
          />
        </section>

        {/* 第三组资料卡片：性别、生日、地区、职业、学校（已按要求去除原创信息） */}
        <section className="bg-white rounded-[18px] divide-y divide-[#F1F3EE] overflow-hidden shadow-[0_1px_4px_rgba(66,72,63,0.03)]">
          <ProfileRow
            label="性别"
            value={profile.gender}
            placeholder="选择性别"
            onClick={() => setSubView('edit-gender')}
          />
          <ProfileRow
            label="生日"
            value={profile.birthday}
            placeholder="选择生日"
            tabular
            onClick={() => openTextEditor('edit-birthday', profile.birthday ?? '')}
          />
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAF6] transition-colors cursor-pointer"
          >
            <span className="text-[14px] text-[#7A8375] shrink-0 w-16">地区</span>
            <span className="flex-1 text-[14px] text-[#42483F] truncate inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#E99A68] shrink-0" />
              <span className="truncate">{city || '选择所在的地区'}</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#B4BCB0] shrink-0" />
          </button>
          <ProfileRow
            label="职业"
            value={profile.occupation}
            placeholder="选择职业"
            onClick={() => openTextEditor('edit-occupation', profile.occupation ?? '')}
          />
          <ProfileRow
            label="学校"
            value={profile.school}
            placeholder="选择学校"
            onClick={() => openTextEditor('edit-school', profile.school ?? '')}
          />
        </section>
      </div>
    </div>
  );
};

interface ProfileRowProps {
  label: string;
  value?: string;
  placeholder?: string;
  tabular?: boolean;
  onClick: () => void;
}

const ProfileRow: React.FC<ProfileRowProps> = ({
  label,
  value,
  placeholder,
  tabular = false,
  onClick,
}) => {
  const hasValue = Boolean(value && value.trim().length > 0);
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAF6] transition-colors cursor-pointer"
    >
      <span className="text-[14px] text-[#7A8375] shrink-0 w-16">{label}</span>
      <span
        className={`flex-1 text-[14px] truncate ${tabular ? 'tabular-nums' : ''} ${
          hasValue ? 'text-[#42483F]' : 'text-[#A6ADA1]'
        }`}
      >
        {hasValue ? value : placeholder}
      </span>
      <ChevronRight className="w-4 h-4 text-[#B4BCB0] shrink-0" />
    </button>
  );
};
