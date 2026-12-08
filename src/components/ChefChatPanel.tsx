import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Image as ImageIcon,
  Mic,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CHEF_HAT_IMAGE, CHEF_HUMAN_IMAGE } from '../data/kitchenData';
import type { AssistantForm, ChatMessage } from '../types/kitchen';

interface ChefChatPanelProps {
  isOpen: boolean;
  form: AssistantForm;
  messages: ChatMessage[];
  isLoading: boolean;
  city: string;
  weather?: string;
  moodLabel: string | null;
  onClose: () => void;
  onToggleForm: () => void;
  onSendMessage: (text: string) => void;
}

const QUICK_PROMPTS = [
  '今天下班想吃点清淡又暖胃的',
  '番茄除了炒蛋还能做什么？',
  '秋天容易燥，推荐一款润肺饮品',
  '家里有栗子和南瓜怎么做好吃？',
];

export const ChefChatPanel: React.FC<ChefChatPanelProps> = ({
  isOpen,
  form,
  messages,
  isLoading,
  city,
  weather,
  moodLabel,
  onClose,
  onToggleForm,
  onSendMessage,
}) => {
  const [input, setInput] = useState('');
  const [showQuickBar, setShowQuickBar] = useState(false);
  const [isVoiceHint, setIsVoiceHint] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    setShowQuickBar(false);
    onSendMessage(trimmed);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          {/* Dimmed backdrop showing current page behind */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#42483F]/30 backdrop-blur-[2px]"
          />

          {/* Floating panel (4-5 小厨助手) */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mx-3 mb-4 mt-12 h-[78%] bg-[#FAFAF6] rounded-[26px] shadow-[0_16px_44px_rgba(66,72,63,0.22)] border border-[#E8EFE3] flex flex-col overflow-hidden"
            role="dialog"
            aria-label="小厨助手聊天窗口"
          >
            {/* Header matching 4-5 小厨助手 (« 返回 + 标题 + 切换形态/关闭) */}
            <div className="px-3.5 py-2.5 bg-[#E8EFE3]/85 border-b border-[#dce6d5] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full hover:bg-white/70 flex items-center justify-center text-[#42483F] cursor-pointer shrink-0"
                  aria-label="返回"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="min-w-0">
                  <h3 className="text-[15.5px] font-bold text-[#42483F] truncate">
                    小厨助手
                  </h3>
                  <p className="text-[10.5px] text-[#7A8375] truncate">
                    {city}时令{weather ? ` · ${weather}` : ''}
                    {moodLabel ? ` · 今日心情「${moodLabel}」` : ' · 随时陪伴你的厨房灵感'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onToggleForm}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 hover:bg-white text-[#5B7350] text-[11px] font-semibold transition-colors cursor-pointer"
                  aria-label="切换助手形象"
                  title="切换厨师帽 / 人形小厨"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{form === 'hat' ? '变人形' : '变厨帽'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full hover:bg-white/70 flex items-center justify-center text-[#42483F] transition-colors cursor-pointer"
                  aria-label="关闭聊天窗口"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 no-scrollbar"
            >
              {/* 4-5 Hero greeting with transparent chef hat / character */}
              <div className="flex flex-col items-center justify-center py-2 text-center">
                <button
                  type="button"
                  onClick={onToggleForm}
                  className="w-16 h-16 bg-transparent flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                  title="点击切换小厨形态"
                >
                  <img
                    src={form === 'hat' ? CHEF_HAT_IMAGE : CHEF_HUMAN_IMAGE}
                    alt="小厨助手形象"
                    className="w-full h-full object-contain"
                  />
                </button>
                <div className="text-[14px] font-bold text-[#42483F] mt-1">
                  快来问问小厨吧！
                </div>
              </div>

              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 bg-transparent flex items-center justify-center shrink-0">
                        <img
                          src={form === 'hat' ? CHEF_HAT_IMAGE : CHEF_HUMAN_IMAGE}
                          alt="小厨"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    <div
                      className={`max-w-[78%] rounded-[18px] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#91A982] text-white rounded-br-md'
                          : 'bg-white text-[#42483F] border border-[#E8EFE3] shadow-2xs rounded-bl-md'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-end gap-2 justify-start">
                  <div className="w-8 h-8 bg-transparent flex items-center justify-center shrink-0">
                    <img
                      src={form === 'hat' ? CHEF_HAT_IMAGE : CHEF_HUMAN_IMAGE}
                      alt="小厨思考中"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="bg-white border border-[#E8EFE3] rounded-[18px] rounded-bl-md px-3.5 py-2.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#91A982] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#91A982] animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#91A982] animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}

              {(messages.length <= 2 || showQuickBar) && !isLoading && (
                <div className="pt-1">
                  <div className="flex items-center gap-1 text-[11px] text-[#8A9185] mb-2">
                    <Sparkles className="w-3 h-3 text-[#E99A68]" />
                    <span>试试这样问小厨：</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          setShowQuickBar(false);
                          onSendMessage(q);
                        }}
                        className="text-left text-[11.5px] bg-[#E8EFE3]/85 hover:bg-[#dce7d5] text-[#42483F] px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Simulated voice indicator */}
            {isVoiceHint && (
              <div className="px-4 py-1.5 bg-[#FDF0EA] border-t border-[#E99A68]/30 flex items-center justify-between text-[11.5px] text-[#A45D41]">
                <span>模拟语音识别已就绪：点击右侧预设句快速发送</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsVoiceHint(false);
                    onSendMessage('语音提问：冰箱里的西红柿和鸡蛋怎么做最下饭？');
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-[#E99A68] text-white font-semibold cursor-pointer"
                >
                  说好了
                </button>
              </div>
            )}

            {/* 4-5 底部输入栏：图片识别 | 输入框 | 语音 | +快捷 */}
            <form
              onSubmit={handleSubmit}
              className="p-2.5 bg-white border-t border-[#E8EFE3] flex items-center gap-1.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => onSendMessage('帮我拍照识别一下冰箱里的食材能做什么菜？')}
                disabled={isLoading}
                className="w-8 h-8 rounded-full bg-[#FAFAF6] hover:bg-[#E8EFE3] text-[#5C6657] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="拍照识菜"
                title="模拟拍照识别冰箱食材"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="问做菜技巧、食材搭配..."
                className="flex-1 min-w-0 bg-[#FAFAF6] border border-[#E8EFE3] focus:border-[#91A982] rounded-full px-3 py-1.5 text-[12.5px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none"
              />

              <button
                type="button"
                onClick={() => setIsVoiceHint((v) => !v)}
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0 ${
                  isVoiceHint ? 'bg-[#FDF0EA] text-[#E99A68]' : 'bg-[#FAFAF6] text-[#5C6657] hover:bg-[#E8EFE3]'
                }`}
                aria-label="语音输入"
                title="模拟语音提问"
              >
                <Mic className="w-4 h-4" />
              </button>

              {input.trim() ? (
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-8 h-8 rounded-full bg-[#E99A68] hover:bg-[#e18d58] disabled:opacity-45 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="发送消息"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowQuickBar((v) => !v)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0 ${
                    showQuickBar ? 'bg-[#91A982] text-white' : 'bg-[#E8EFE3] text-[#42483F]'
                  }`}
                  aria-label="更多快捷提问"
                  title="展开快捷问题"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
