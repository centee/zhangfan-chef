import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Mic,
  MicOff,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CHEF_HAT_IMAGE } from '../../data/kitchenData';
import {
  INGREDIENT_CATEGORIES,
  parseIngredientsFromText,
  resolveIngredientMeta,
} from '../../data/scene2Data';
import type {
  AiIngredientDraftItem,
  IngredientCategory,
  PantryIngredient,
} from '../../types/kitchen';

interface AiIngredientEntryPageProps {
  onClose: () => void;
  onConfirmAddItems: (items: PantryIngredient[]) => void;
}

interface EntryMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imageUrl?: string;
  imageName?: string;
  draftItems?: AiIngredientDraftItem[];
  confirmed?: boolean;
  canManualAdd?: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

const EXAMPLE_PROMPTS = [
  '我今天买了两个西红柿、一把菠菜和一盒鸡蛋。',
  '买了500克牛腩、一瓶生抽和两颗贝贝南瓜',
  '刚买了3根黄瓜、一盒鲜牛奶和一把手擀面',
];

export const AiIngredientEntryPage: React.FC<AiIngredientEntryPageProps> = ({
  onClose,
  onConfirmAddItems,
}) => {
  const [messages, setMessages] = useState<EntryMessage[]>([
    {
      id: 'ai-welcome',
      role: 'assistant',
      text: '你好呀！我是小厨助手～直接告诉我你今天买了什么食材（比如「我今天买了两个西红柿、一把菠菜和一盒鸡蛋」），也可以用语音输入或选择本地照片辅助记录，确认后才会加入「我的食材」。',
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);

  const [pendingPhoto, setPendingPhoto] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [photoManualText, setPhotoManualText] = useState('');
  const [confirmFeedback, setConfirmFeedback] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const activeBlobUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, pendingPhoto]);

  useEffect(() => {
    const urls = activeBlobUrlsRef.current;
    return () => {
      recognitionRef.current?.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleSelectPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (pendingPhoto) {
      URL.revokeObjectURL(pendingPhoto.url);
      activeBlobUrlsRef.current.delete(pendingPhoto.url);
    }

    const url = URL.createObjectURL(file);
    activeBlobUrlsRef.current.add(url);
    setPendingPhoto({ url, name: file.name });
  };

  const handleCancelPhoto = () => {
    if (pendingPhoto) {
      URL.revokeObjectURL(pendingPhoto.url);
      activeBlobUrlsRef.current.delete(pendingPhoto.url);
      setPendingPhoto(null);
    }
    setPhotoManualText('');
  };

  const handleToggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechCtor = getSpeechRecognitionConstructor();
    if (!SpeechCtor) {
      setVoiceNotice({
        type: 'error',
        text: '当前浏览器暂不支持 Web Speech API 语音识别，请直接使用文字输入或上传照片后手动填写。',
      });
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = 'zh-CN';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0]?.transcript ?? '';
        }
        if (combined.trim()) {
          setInputText(combined.trim());
        }
      };

      recognition.onerror = (ev) => {
        setIsListening(false);
        const msg =
          ev.error === 'not-allowed' || ev.error === 'service-not-allowed'
            ? '未获得麦克风权限，请在浏览器设置中允许麦克风访问，或改用文字输入。'
            : ev.error === 'no-speech'
              ? '未检测到清晰语音，请再试一次或直接输入文字。'
              : `语音识别中断（${ev.error}），当前环境受限时可直接改用文字输入。`;
        setVoiceNotice({ type: 'error', text: msg });
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setVoiceNotice({
        type: 'info',
        text: '正在聆听，请说出你购买的食材（如：两个西红柿、一把菠菜）...',
      });
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice({
        type: 'error',
        text: '无法启动浏览器语音识别，请直接使用文字输入。',
      });
    }
  };

  const processUserSubmission = (rawText: string, photoToSend: { url: string; name: string } | null) => {
    const trimmed = rawText.trim();
    if (!trimmed && !photoToSend) return;

    const userMsgId = `u-${Date.now()}`;
    const userMsg: EntryMessage = {
      id: userMsgId,
      role: 'user',
      text: trimmed || `上传了本地图片：${photoToSend?.name ?? '食材照片'}`,
      imageUrl: photoToSend?.url,
      imageName: photoToSend?.name,
    };

    const parsed = trimmed ? parseIngredientsFromText(trimmed) : [];
    const aiMsgId = `a-${Date.now() + 1}`;

    let aiReplyText = '';
    if (photoToSend && parsed.length === 0) {
      aiReplyText =
        '已收到你上传的本地照片（注：当前未接入真实图像识别接口，不会自动假装识别图片中的食材）。请直接在下方补充食材名称与数量，确认后加入「我的食材」：';
    } else if (parsed.length > 0) {
      const namesList =
        parsed.length === 1
          ? parsed[0].name
          : parsed.length === 2
            ? `${parsed[0].name}和${parsed[1].name}`
            : `${parsed
                .slice(0, -1)
                .map((p) => p.name)
                .join('、')}和${parsed[parsed.length - 1].name}`;
      aiReplyText = `好的，我帮你整理一下，识别到了${namesList}。请确认是否加入食材清单？（前端关键词匹配模拟识别，可修改或删除后再确认）`;
    } else {
      aiReplyText =
        '暂未从这句话中匹配到常见食材关键词（当前由前端关键词匹配模拟识别）。你可以换种说法再发给我，或点击下方按钮直接手动添加一条待确认食材：';
    }

    const aiMsg: EntryMessage = {
      id: aiMsgId,
      role: 'assistant',
      text: aiReplyText,
      draftItems:
        parsed.length > 0
          ? parsed
          : photoToSend
            ? [
                {
                  tempId: `photo-manual-${Date.now()}`,
                  name: '',
                  amount: 1,
                  unit: '份',
                  category: '鲜蔬',
                  daysLeft: 3,
                  emoji: '🥬',
                },
              ]
            : undefined,
      confirmed: false,
      canManualAdd: parsed.length === 0,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInputText('');
    setPendingPhoto(null);
    setPhotoManualText('');
    setConfirmFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const combinedText = [inputText.trim(), photoManualText.trim()].filter(Boolean).join('，');
    processUserSubmission(combinedText, pendingPhoto);
  };

  const handleUpdateDraftItem = (
    msgId: string,
    tempId: string,
    patch: Partial<AiIngredientDraftItem>
  ) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || m.confirmed || !m.draftItems) return m;
        return {
          ...m,
          draftItems: m.draftItems.map((it) => {
            if (it.tempId !== tempId) return it;
            const nextItem = { ...it, ...patch };
            if (patch.name !== undefined && patch.name.trim()) {
              const meta = resolveIngredientMeta(patch.name.trim());
              if (!patch.emoji) nextItem.emoji = meta.emoji;
            }
            return nextItem;
          }),
        };
      })
    );
  };

  const handleDeleteDraftItem = (msgId: string, tempId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && !m.confirmed && m.draftItems
          ? { ...m, draftItems: m.draftItems.filter((it) => it.tempId !== tempId) }
          : m
      )
    );
  };

  const handleAppendEmptyDraft = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || m.confirmed) return m;
        const nextDrafts = [
          ...(m.draftItems ?? []),
          {
            tempId: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: '',
            amount: 1,
            unit: '份',
            category: '鲜蔬' as IngredientCategory,
            daysLeft: 3,
            emoji: '🥬',
          },
        ];
        return { ...m, draftItems: nextDrafts };
      })
    );
  };

  const handleConfirmBatch = (msgId: string) => {
    const targetMsg = messages.find((m) => m.id === msgId);
    if (!targetMsg || targetMsg.confirmed || !targetMsg.draftItems) return;

    const validDrafts = targetMsg.draftItems.filter((d) => d.name.trim().length > 0);
    if (validDrafts.length === 0) return;

    const now = Date.now();
    const pantryItems: PantryIngredient[] = validDrafts.map((d, idx) => {
      const cleanName = d.name.trim();
      const meta = resolveIngredientMeta(cleanName);
      const isCond = d.category === '调料';
      return {
        id: `p-ai-${now}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        name: cleanName,
        amount: Math.max(1, d.amount),
        unit: d.unit.trim() || meta.defaultUnit,
        category: d.category,
        daysLeft: Math.max(0, d.daysLeft),
        shelfLifeDays: Math.max(1, d.daysLeft),
        isCondiment: isCond,
        emoji: d.emoji || meta.emoji,
        inStock: true,
      };
    });

    onConfirmAddItems(pantryItems);

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? { ...m, draftItems: validDrafts, confirmed: true }
          : m
      )
    );
    setConfirmFeedback(
      `已确认添加 ${pantryItems.map((i) => `${i.name} ${i.amount}${i.unit}`).join('、')} 到「我的食材」！`
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-label="AI 对话式食材录入"
      className="fixed inset-0 z-50 bg-[#FAFAF6] flex flex-col"
    >
      {/* 顶部栏 */}
      <header className="shrink-0 px-3.5 py-2.5 bg-[#E8EFE3]/85 border-b border-[#dce6d5] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回我的食材"
            className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#42483F] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#5B7350] shrink-0" />
              <h2 className="text-[15.5px] font-bold text-[#42483F] truncate">
                AI 录入食材
              </h2>
            </div>
            <p className="text-[10.5px] text-[#687063] truncate">
              前端关键词匹配模拟识别 · 确认后同步至我的食材
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-2.5 py-1 rounded-full bg-white text-[#5B7350] text-[11.5px] font-semibold cursor-pointer shrink-0 hover:bg-[#FAFAF6]"
        >
          返回列表
        </button>
      </header>

      {/* 对话内容区 */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3.5 space-y-3"
      >
        {/* 快捷示例句 */}
        <div className="space-y-1.5">
          <div className="text-[11px] text-[#8A9185]">点击示例快速体验：</div>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => processUserSubmission(sample, null)}
                className="text-left text-[11px] bg-white hover:bg-[#E8EFE3]/70 border border-[#E8EFE3] text-[#42483F] px-2.5 py-1 rounded-full cursor-pointer transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const validCount =
            msg.draftItems?.filter((d) => d.name.trim().length > 0).length ?? 0;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-[#E8EFE3] p-1 shrink-0 flex items-center justify-center">
                  <img
                    src={CHEF_HAT_IMAGE}
                    alt="小厨助手"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-[18px] px-3.5 py-2.5 text-[12.5px] leading-relaxed space-y-2.5 ${
                  isUser
                    ? 'bg-[#91A982] text-white rounded-tr-xs'
                    : 'bg-white text-[#42483F] border border-[#E8EFE3] shadow-2xs rounded-tl-xs'
                }`}
              >
                {msg.imageUrl && (
                  <div className="rounded-[12px] overflow-hidden bg-black/10 border border-white/25">
                    <img
                      src={msg.imageUrl}
                      alt={msg.imageName || '用户上传的本地图片'}
                      className="w-full max-h-48 object-contain bg-black/5"
                    />
                  </div>
                )}

                <p className="whitespace-pre-wrap">{msg.text}</p>

                {/* 待确认食材清单（未确认前绝不写入正式食材） */}
                {!isUser && msg.draftItems && (
                  <div className="bg-[#FAFAF6] rounded-[14px] p-2.5 border border-[#E8EFE3] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#42483F]">
                        待添加食材清单（{msg.draftItems.length} 项）
                      </span>
                      {msg.confirmed ? (
                        <span className="inline-flex items-center gap-1 text-[#5B7350] font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>已确认加入</span>
                        </span>
                      ) : (
                        <span className="text-[#A45D41] font-medium">待确认</span>
                      )}
                    </div>

                    {msg.draftItems.length === 0 ? (
                      <div className="text-[11.5px] text-[#8A9185] py-2 text-center">
                        待确认清单已清空，可点击下方按钮补充食材。
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {msg.draftItems.map((item) => (
                          <div
                            key={item.tempId}
                            className="bg-white rounded-[12px] p-2 border border-[#E8EFE3] space-y-1.5"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="text-[16px] shrink-0">{item.emoji}</span>
                              <input
                                type="text"
                                disabled={msg.confirmed}
                                value={item.name}
                                onChange={(e) =>
                                  handleUpdateDraftItem(msg.id, item.tempId, {
                                    name: e.target.value,
                                  })
                                }
                                placeholder="填写食材名称"
                                className="flex-1 min-w-0 bg-[#FAFAF6] disabled:bg-transparent border border-[#E8EFE3] disabled:border-transparent rounded-lg px-2 py-1 text-[12px] font-bold text-[#42483F] focus:outline-none focus:border-[#91A982]"
                              />
                              {!msg.confirmed && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDraftItem(msg.id, item.tempId)}
                                  aria-label={`删除待添加项${item.name || ''}`}
                                  className="w-6 h-6 rounded-full text-[#8A9185] hover:text-[#DF6D51] flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                              <label className="flex items-center bg-[#FAFAF6] border border-[#E8EFE3] rounded-lg px-1.5 py-1">
                                <span className="text-[#8A9185] mr-1 shrink-0">量</span>
                                <input
                                  type="number"
                                  min={1}
                                  disabled={msg.confirmed}
                                  value={item.amount}
                                  onChange={(e) =>
                                    handleUpdateDraftItem(msg.id, item.tempId, {
                                      amount: Math.max(1, Number(e.target.value) || 1),
                                    })
                                  }
                                  className="w-full min-w-0 bg-transparent text-[#42483F] font-semibold tabular-nums focus:outline-none"
                                />
                              </label>

                              <label className="flex items-center bg-[#FAFAF6] border border-[#E8EFE3] rounded-lg px-1.5 py-1">
                                <input
                                  type="text"
                                  disabled={msg.confirmed}
                                  value={item.unit}
                                  onChange={(e) =>
                                    handleUpdateDraftItem(msg.id, item.tempId, {
                                      unit: e.target.value,
                                    })
                                  }
                                  placeholder="单位"
                                  className="w-full min-w-0 bg-transparent text-[#42483F] text-center focus:outline-none"
                                />
                              </label>

                              <select
                                disabled={msg.confirmed}
                                value={item.category}
                                onChange={(e) =>
                                  handleUpdateDraftItem(msg.id, item.tempId, {
                                    category: e.target.value as IngredientCategory,
                                  })
                                }
                                aria-label="食材分类"
                                className="bg-[#FAFAF6] border border-[#E8EFE3] rounded-lg px-1 py-1 text-[#42483F] focus:outline-none"
                              >
                                {INGREDIENT_CATEGORIES.slice(1).map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>

                              <label className="flex items-center bg-[#FAFAF6] border border-[#E8EFE3] rounded-lg px-1.5 py-1">
                                <input
                                  type="number"
                                  min={0}
                                  disabled={msg.confirmed}
                                  value={item.daysLeft}
                                  onChange={(e) =>
                                    handleUpdateDraftItem(msg.id, item.tempId, {
                                      daysLeft: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  className="w-full min-w-0 bg-transparent text-[#42483F] text-center tabular-nums focus:outline-none"
                                />
                                <span className="text-[#8A9185] shrink-0">天</span>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!msg.confirmed ? (
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleAppendEmptyDraft(msg.id)}
                          className="px-2.5 py-1.5 rounded-full bg-white border border-[#E8EFE3] text-[#5C6657] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer hover:bg-[#E8EFE3]/50"
                        >
                          <Plus className="w-3 h-3" />
                          <span>补充一项</span>
                        </button>
                        <button
                          type="button"
                          disabled={validCount === 0}
                          onClick={() => handleConfirmBatch(msg.id)}
                          className="flex-1 py-1.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] disabled:opacity-45 text-[#42483F] text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>确认加入我的食材（{validCount}）</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-1.5 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350] text-[11.5px] font-bold cursor-pointer"
                      >
                        返回「我的食材」查看更新
                      </button>
                    )}
                  </div>
                )}

                {!isUser && !msg.draftItems && msg.canManualAdd && !msg.confirmed && (
                  <button
                    type="button"
                    onClick={() => handleAppendEmptyDraft(msg.id)}
                    className="px-3 py-1.5 rounded-full bg-[#E8EFE3] text-[#5B7350] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>手动添加待确认食材</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 录入成功提示条 */}
      {confirmFeedback && (
        <div className="shrink-0 mx-3.5 mb-2 rounded-[14px] bg-[#E8EFE3] border border-[#91A982] px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] text-[#42483F]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#5B7350] shrink-0" />
            <span>{confirmFeedback}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-0.5 rounded-full bg-white text-[#5B7350] font-bold shrink-0 cursor-pointer"
          >
            去查看
          </button>
        </div>
      )}

      {/* 语音状态提示条 */}
      {voiceNotice && (
        <div
          className={`shrink-0 mx-3.5 mb-2 rounded-[14px] px-3 py-2 border text-[11.5px] flex items-center justify-between gap-2 ${
            voiceNotice.type === 'error'
              ? 'bg-[#FDF0EA] border-[#E99A68]/50 text-[#A45D41]'
              : 'bg-[#E8EFE3] border-[#91A982]/50 text-[#42483F]'
          }`}
        >
          <span>{voiceNotice.text}</span>
          <button
            type="button"
            onClick={() => setVoiceNotice(null)}
            aria-label="关闭语音提示"
            className="w-5 h-5 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* 本地拍照/选图真实预览卡片 */}
      {pendingPhoto && (
        <div className="shrink-0 mx-3.5 mb-2 rounded-[16px] bg-white border border-[#E8EFE3] p-2.5 space-y-2 shadow-xs">
          <div className="flex items-start gap-2.5">
            <img
              src={pendingPhoto.url}
              alt={pendingPhoto.name}
              className="w-16 h-16 rounded-[12px] object-cover shrink-0 bg-[#E8EFE3]"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="text-[12px] font-bold text-[#42483F] truncate">
                {pendingPhoto.name}
              </div>
              <p className="text-[10.5px] text-[#8A9185] leading-snug">
                未接入真实图像识别接口，不会自动识别照片内容；请直接手动填写照片中的食材：
              </p>
              <div className="flex items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-0.5 rounded-full bg-[#E8EFE3] text-[#42483F] text-[10.5px] font-semibold cursor-pointer"
                >
                  重新选择
                </button>
                <button
                  type="button"
                  onClick={handleCancelPhoto}
                  className="px-2.5 py-0.5 rounded-full bg-[#FDF0EA] text-[#A45D41] text-[10.5px] font-semibold cursor-pointer"
                >
                  取消图片
                </button>
              </div>
            </div>
          </div>

          <input
            type="text"
            value={photoManualText}
            onChange={(e) => setPhotoManualText(e.target.value)}
            placeholder="手动填写照片中的食材（如：两个西红柿、一盒鸡蛋）"
            className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-1.5 text-[12px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
          />
        </div>
      )}

      {/* 隐藏真实本地图片选择器 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleSelectPhoto}
        className="hidden"
      />

      {/* 底部输入栏：拍照/选图 | 文字输入 | 语音识别 | 发送 */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 p-2.5 bg-white border-t border-[#E8EFE3] flex items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="拍照或选择本地图片"
          title="选择本地食材照片"
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
            pendingPhoto
              ? 'bg-[#E8EFE3] text-[#5B7350]'
              : 'bg-[#FAFAF6] text-[#5C6657] hover:bg-[#E8EFE3]'
          }`}
        >
          <Camera className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="说说你买了什么食材，如：两个西红柿、一把菠菜"
          className="flex-1 min-w-0 bg-[#FAFAF6] border border-[#E8EFE3] focus:border-[#91A982] rounded-full px-3.5 py-2 text-[12.5px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none"
        />

        <button
          type="button"
          onClick={handleToggleVoice}
          aria-label={isListening ? '停止语音识别' : '语音录入'}
          title={isListening ? '点击停止语音识别' : '语音录入食材'}
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
            isListening
              ? 'bg-[#E99A68] text-white animate-pulse'
              : 'bg-[#FAFAF6] text-[#5C6657] hover:bg-[#E8EFE3]'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <button
          type="submit"
          disabled={!inputText.trim() && !photoManualText.trim() && !pendingPhoto}
          aria-label="发送"
          className="w-9 h-9 rounded-full bg-[#91A982] hover:bg-[#829b72] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </motion.div>
  );
};
