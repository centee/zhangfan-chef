import React, { useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Edit3,
  FileEdit,
  Headphones,
  History,
  MapPin,
  Minus,
  Package,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  ScanLine,
  Search,
  Send,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Store,
  Trash2,
  Truck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { FOOD_IMAGES } from '../../data/kitchenData';
import type {
  BrowsingHistoryItem,
  CartItem,
  DraftWorkItem,
  FlavorFilter,
  FriendProfile,
  OrderRecord,
  OrderStatus,
  ProfileDrawerMenuKey,
  UserPreferences,
} from '../../types/kitchen';
import { SubPageHeader } from '../common/SubPageHeader';

export interface AppSettingsState {
  interactionAlert: boolean;
  logisticsAlert: boolean;
  defaultPrivateWork: boolean;
  autoRecordHistory: boolean;
}

interface ProfileMenuPageProps {
  menuKey: ProfileDrawerMenuKey;
  nickname: string;
  kitchenId: string;
  city: string;
  preferences: UserPreferences;
  friends: FriendProfile[];
  drafts: DraftWorkItem[];
  history: BrowsingHistoryItem[];
  orders: OrderRecord[];
  cartItems: CartItem[];
  hasAgreedGuidelines: boolean;
  appSettings: AppSettingsState;
  onBack: () => void;
  onNavigateMenu: (menuKey: ProfileDrawerMenuKey) => void;
  onOpenEditProfile: () => void;
  onOpenMarket: () => void;
  onOpenChefAssistant: () => void;
  onUpdatePreferences: (next: UserPreferences) => void;
  onUpdateFriendStatus: (friendId: string, status: FriendProfile['status']) => void;
  onSaveDraft: (draft: DraftWorkItem) => void;
  onPublishDraft: (draft: DraftWorkItem) => void;
  onDeleteDraft: (draftId: string) => void;
  onOpenHistoryTarget: (item: BrowsingHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onReorderToCart: (order: OrderRecord) => void;
  onToggleCartSelect: (cartId: string) => void;
  onToggleCartSelectAll: (selected: boolean) => void;
  onUpdateCartQty: (cartId: string, delta: number) => void;
  onRemoveCartItem: (cartId: string) => void;
  onCheckoutCart: () => OrderRecord | null;
  onToggleAgreeGuidelines: () => void;
  onUpdateAppSettings: (next: AppSettingsState) => void;
}

const MENU_TITLE_MAP: Record<ProfileDrawerMenuKey, string> = {
  personalization: '个性化设置',
  'add-friends': '添加好友',
  drafts: '我的草稿',
  history: '浏览记录',
  orders: '订单',
  cart: '购物车',
  guidelines: '社区公约',
  scan: '扫一扫',
  support: '联系客服',
  settings: '设置',
};

const FLAVOR_OPTIONS: Exclude<FlavorFilter, '不限'>[] = ['清淡', '酸甜', '香辣', '咸鲜'];

const PRESET_RESTRICTIONS = ['少油', '低糖', '不吃香菜', '不吃辣', '海鲜过敏', '乳糖不耐'];

const FAQ_LIST = [
  {
    q: '如何把社区作品设置为「仅自己可见」？',
    a: '点击自己的作品进入详情页，右上角管理栏支持一键切换公开与私密；也可以在「设置」里开启默认私密发布。',
  },
  {
    q: '市集和橱窗购买的商品在哪里查看物流？',
    a: '所有市集下单及购物车结算生成的模拟订单，都会实时同步到「订单」页面，可查看待发货、运输中及已完成状态。',
  },
  {
    q: '「食材」冰箱库里的保质期提醒如何触发？',
    a: '当「个性化设置」中开启临期食材提醒后，距离过期 2 天内的食材会在冰箱列表和首页提示优先使用。',
  },
  {
    q: '发表草稿后为什么草稿箱数量减少了？',
    a: '从「我的草稿」点击直接发布后，作品会自动发表到个人作品墙或打卡日历，并从未发布草稿箱中移除。',
  },
];

const GUIDELINES_SECTIONS = [
  {
    title: '一、真实分享与原创尊重',
    body: '鼓励分享真实可复现的厨房体验、食材搭配和火候心得。转载他人菜谱或图文时请注明出处，保护每一位厨友的创作热情。',
  },
  {
    title: '二、友善交流与建设性建议',
    body: '不同地区的饮食习惯和口味偏好各有特色，欢迎在评论区友好交流改良技巧，禁止人身攻击、恶意刷屏或无关广告。',
  },
  {
    title: '三、安全下厨与饮食提示',
    body: '发布空气炸锅、烤箱、高压锅及明火操作经验时，尽量标注温度与时长提醒；涉及易致敏食材请主动在正文补充说明。',
  },
  {
    title: '四、风物市集与橱窗诚信',
    body: '个人橱窗与风物市集展示需与真实实物或配方内容相符，本版本中下单与物流状态为原型交互演示，不会产生真实扣款。',
  },
];

export const ProfileMenuPage: React.FC<ProfileMenuPageProps> = ({
  menuKey,
  nickname,
  kitchenId,
  city,
  preferences,
  friends,
  drafts,
  history,
  orders,
  cartItems,
  hasAgreedGuidelines,
  appSettings,
  onBack,
  onNavigateMenu,
  onOpenEditProfile,
  onOpenMarket,
  onOpenChefAssistant,
  onUpdatePreferences,
  onUpdateFriendStatus,
  onSaveDraft,
  onPublishDraft,
  onDeleteDraft,
  onOpenHistoryTarget,
  onDeleteHistoryItem,
  onClearHistory,
  onUpdateOrderStatus,
  onReorderToCart,
  onToggleCartSelect,
  onToggleCartSelectAll,
  onUpdateCartQty,
  onRemoveCartItem,
  onCheckoutCart,
  onToggleAgreeGuidelines,
  onUpdateAppSettings,
}) => {
  // 个性化设置局部输入
  const [customRestriction, setCustomRestriction] = useState('');

  // 添加好友局部状态
  const [friendQuery, setFriendQuery] = useState('');
  const [friendFilter, setFriendFilter] = useState<'all' | 'friend' | 'requested'>('all');

  // 我的草稿局部状态
  const [draftFilter, setDraftFilter] = useState<'all' | 'work' | 'checkin'>('all');
  const [isDraftEditorOpen, setIsDraftEditorOpen] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [draftMode, setDraftMode] = useState<'work' | 'checkin'>('work');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftTopic, setDraftTopic] = useState('#今日厨房日记');
  const [draftNotice, setDraftNotice] = useState<string | null>(null);

  // 浏览记录筛选
  const [historyFilter, setHistoryFilter] = useState<'all' | 'recipe' | 'post'>('all');

  // 订单筛选 & 提示
  const [orderFilter, setOrderFilter] = useState<'全部' | OrderStatus>('全部');
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  // 购物车结算成功回执
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  // 扫一扫（仅保留扫好友名片 + 生成我的名片码）
  const [scanTab, setScanTab] = useState<'scan' | 'my-code'>('scan');
  const [scanInput, setScanInput] = useState('');
  const [scanMatchFriendId, setScanMatchFriendId] = useState<string | null>(null);
  const [scanEmptyQuery, setScanEmptyQuery] = useState<string | null>(null);
  const [myQrVersion, setMyQrVersion] = useState(1);
  const [myQrNotice, setMyQrNotice] = useState<string | null>(null);

  // 联系客服状态
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [ticketCategory, setTicketCategory] = useState('订单与市集');
  const [ticketContent, setTicketContent] = useState('');
  const [ticketSubmitted, setTicketSubmitted] = useState<string | null>(null);

  // 设置缓存大小模拟
  const [cacheSizeMb, setCacheSizeMb] = useState(24.6);
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const pageTitle = MENU_TITLE_MAP[menuKey];

  // ================= 1. 个性化设置 =================
  const renderPersonalization = () => {
    const toggleFlavor = (flavor: Exclude<FlavorFilter, '不限'>) => {
      const exists = preferences.preferredFlavors.includes(flavor);
      const next = exists
        ? preferences.preferredFlavors.filter((f) => f !== flavor)
        : [...preferences.preferredFlavors, flavor];
      onUpdatePreferences({ ...preferences, preferredFlavors: next });
    };

    const toggleRestriction = (tag: string) => {
      const exists = preferences.dietaryRestrictions.includes(tag);
      const next = exists
        ? preferences.dietaryRestrictions.filter((t) => t !== tag)
        : [...preferences.dietaryRestrictions, tag];
      onUpdatePreferences({ ...preferences, dietaryRestrictions: next });
    };

    const handleAddCustomRestriction = (e: React.FormEvent) => {
      e.preventDefault();
      const val = customRestriction.trim();
      if (!val) return;
      if (!preferences.dietaryRestrictions.includes(val)) {
        onUpdatePreferences({
          ...preferences,
          dietaryRestrictions: [...preferences.dietaryRestrictions, val],
        });
      }
      setCustomRestriction('');
    };

    return (
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3.5">
        <div className="bg-[#E8EFE3]/75 rounded-[20px] p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-white flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-5 h-5 text-[#5B7350]" />
          </div>
          <div>
            <div className="text-[14px] font-bold text-[#42483F]">定制你的厨房推荐口味</div>
            <p className="text-[11.5px] text-[#687063]">
              已选口味 {preferences.preferredFlavors.length} 项 · 忌口标签 {preferences.dietaryRestrictions.length} 项
            </p>
          </div>
        </div>

        <section className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] space-y-3">
          <h2 className="text-[14px] font-bold text-[#42483F]">偏爱口味（可多选）</h2>
          <div className="grid grid-cols-2 gap-2">
            {FLAVOR_OPTIONS.map((flavor) => {
              const active = preferences.preferredFlavors.includes(flavor);
              return (
                <button
                  key={flavor}
                  type="button"
                  onClick={() => toggleFlavor(flavor)}
                  className={`py-2.5 px-3 rounded-2xl text-[13px] font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#91A982] text-white'
                      : 'bg-[#FAFAF6] text-[#5C6657] border border-[#E8EFE3]'
                  }`}
                >
                  <span>{flavor}</span>
                  {active && <Check className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] space-y-3">
          <h2 className="text-[14px] font-bold text-[#42483F]">饮食忌口与偏好标签</h2>
          <div className="flex flex-wrap gap-1.5">
            {Array.from(
              new Set([...PRESET_RESTRICTIONS, ...preferences.dietaryRestrictions])
            ).map((tag) => {
              const active = preferences.dietaryRestrictions.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleRestriction(tag)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FDF0EA] text-[#A45D41] border border-[#E99A68]/60 font-semibold'
                      : 'bg-[#FAFAF6] text-[#687063] border border-[#E8EFE3]'
                  }`}
                >
                  {active ? `✓ ${tag}` : `+ ${tag}`}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAddCustomRestriction} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={customRestriction}
              onChange={(e) => setCustomRestriction(e.target.value)}
              placeholder="添加自定义忌口（如：不吃葱蒜）"
              className="flex-1 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-bold cursor-pointer shrink-0"
            >
              添加
            </button>
          </form>
        </section>

        <section className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] space-y-3">
          <h2 className="text-[14px] font-bold text-[#42483F]">智能提醒</h2>
          <SettingToggleRow
            label="每日下厨灵感提醒"
            desc="每天傍晚根据天气与心情推荐 1 道顺手好菜"
            checked={preferences.dailyReminder}
            onToggle={() =>
              onUpdatePreferences({
                ...preferences,
                dailyReminder: !preferences.dailyReminder,
              })
            }
          />
          <div className="h-px bg-[#E8EFE3]" />
          <SettingToggleRow
            label="临期食材优先消耗提醒"
            desc="冰箱内食材剩余保质期 ≤ 2 天时自动提示"
            checked={preferences.expiryAlert}
            onToggle={() =>
              onUpdatePreferences({
                ...preferences,
                expiryAlert: !preferences.expiryAlert,
              })
            }
          />
        </section>
      </div>
    );
  };

  // ================= 2. 添加好友 =================
  const renderAddFriends = () => {
    const q = friendQuery.trim().toLowerCase();
    const filtered = friends.filter((f) => {
      const matchTab =
        friendFilter === 'all' ||
        (friendFilter === 'friend' && f.status === 'friend') ||
        (friendFilter === 'requested' && f.status === 'requested');
      const matchQuery =
        !q ||
        f.nickname.toLowerCase().includes(q) ||
        f.kitchenId.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q) ||
        f.specialty.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });

    const friendCount = friends.filter((f) => f.status === 'friend').length;
    const requestedCount = friends.filter((f) => f.status === 'requested').length;

    return (
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3">
        {/* 我的厨友名片 */}
        <div className="bg-[#E8EFE3]/80 rounded-[20px] p-3.5 flex items-center justify-between gap-2">
          <div>
            <div className="text-[13px] font-bold text-[#42483F]">{nickname}</div>
            <div className="text-[11.5px] text-[#5B7350] tabular-nums mt-0.5">
              我的厨友号：{kitchenId} · {city}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setScanTab('my-code');
                onNavigateMenu('scan');
              }}
              className="px-2.5 py-1.5 rounded-full bg-white text-[#42483F] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-[#E99A68]" />
              <span>我的名片码</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setScanTab('scan');
                onNavigateMenu('scan');
              }}
              className="px-2.5 py-1.5 rounded-full bg-white text-[#42483F] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <ScanLine className="w-3.5 h-3.5 text-[#5B7350]" />
              <span>扫码加友</span>
            </button>
          </div>
        </div>

        {/* 搜索框 */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={friendQuery}
            onChange={(e) => setFriendQuery(e.target.value)}
            placeholder="搜索厨友昵称、厨友号、城市或拿手菜"
            className="w-full bg-white border border-[#E8EFE3] rounded-full pl-9 pr-8 py-2 text-[12.5px] text-[#42483F] focus:outline-none focus:border-[#91A982]"
          />
          {friendQuery && (
            <button
              type="button"
              onClick={() => setFriendQuery('')}
              aria-label="清空厨友搜索"
              className="w-5 h-5 rounded-full bg-[#E8EFE3] flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* 筛选 Tab */}
        <div className="flex items-center gap-1.5">
          {[
            { key: 'all' as const, label: `全部厨友 (${friends.length})` },
            { key: 'friend' as const, label: `我的好友 (${friendCount})` },
            { key: 'requested' as const, label: `申请中 (${requestedCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFriendFilter(tab.key)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer transition-colors ${
                friendFilter === tab.key
                  ? 'bg-[#91A982] text-white'
                  : 'bg-white text-[#5C6657] border border-[#E8EFE3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 厨友列表 */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] text-[12.5px] text-[#8A9185]">
            没有找到匹配的厨友，试试其他关键词吧
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((friend) => (
              <div
                key={friend.id}
                className="bg-white rounded-[18px] p-3.5 border border-[#E8EFE3] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[14px] font-bold text-[#42483F]">
                        {friend.nickname}
                      </span>
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] text-[#7A8375] tabular-nums">
                        {friend.kitchenId}
                      </span>
                      <span className="text-[10.5px] text-[#5B7350] inline-flex items-center gap-0.5">
                        <MapPin className="w-3 h-3 text-[#E99A68]" />
                        {friend.city}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#687063] mt-1">{friend.bio}</p>
                  </div>

                  {friend.status === 'none' && (
                    <button
                      type="button"
                      onClick={() => onUpdateFriendStatus(friend.id, 'requested')}
                      className="px-3 py-1.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>加好友</span>
                    </button>
                  )}

                  {friend.status === 'requested' && (
                    <button
                      type="button"
                      onClick={() => onUpdateFriendStatus(friend.id, 'friend')}
                      className="px-3 py-1.5 rounded-full bg-[#91A982] hover:bg-[#809970] text-white text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>通过验证</span>
                    </button>
                  )}

                  {friend.status === 'friend' && (
                    <button
                      type="button"
                      onClick={() => onUpdateFriendStatus(friend.id, 'none')}
                      className="px-3 py-1.5 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#5B7350] text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>已是好友</span>
                    </button>
                  )}
                </div>

                <div className="text-[11px] text-[#7A8375] bg-[#FAFAF6] rounded-xl px-2.5 py-1.5">
                  擅长菜式：{friend.specialty}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ================= 3. 我的草稿 =================
  const openNewDraftForm = () => {
    setEditingDraftId(null);
    setDraftMode('work');
    setDraftTitle('');
    setDraftContent('');
    setDraftTopic('#今日厨房日记');
    setIsDraftEditorOpen(true);
  };

  const openEditDraftForm = (draft: DraftWorkItem) => {
    setEditingDraftId(draft.id);
    setDraftMode(draft.mode);
    setDraftTitle(draft.title);
    setDraftContent(draft.content);
    setDraftTopic(draft.topicTag || '#今日厨房日记');
    setIsDraftEditorOpen(true);
  };

  const handleSaveDraftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    const nowLabel = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    onSaveDraft({
      id: editingDraftId ?? `draft-${Date.now()}`,
      mode: draftMode,
      title: draftTitle.trim(),
      content: draftContent.trim() || '先记录下今天的配方灵感，准备好了再公开分享。',
      topicTag: draftTopic.trim() || '#今日厨房日记',
      mediaType: 'image',
      image: draftMode === 'checkin' ? FOOD_IMAGES.pearDrink : FOOD_IMAGES.contestBanner,
      updatedAt: `今天 ${nowLabel}`,
    });
    setIsDraftEditorOpen(false);
    setDraftNotice(editingDraftId ? '草稿已更新保存' : '已存入草稿箱');
  };

  const renderDrafts = () => {
    const filtered = drafts.filter(
      (d) => draftFilter === 'all' || d.mode === draftFilter
    );

    return (
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[
              { key: 'all' as const, label: `全部 (${drafts.length})` },
              {
                key: 'work' as const,
                label: `作品草稿 (${drafts.filter((d) => d.mode === 'work').length})`,
              },
              {
                key: 'checkin' as const,
                label: `打卡草稿 (${drafts.filter((d) => d.mode === 'checkin').length})`,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setDraftFilter(tab.key)}
                className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                  draftFilter === tab.key
                    ? 'bg-[#91A982] text-white'
                    : 'bg-white text-[#5C6657] border border-[#E8EFE3]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openNewDraftForm}
            className="px-3 py-1 rounded-full bg-[#E99A68] text-[#42483F] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新建草稿</span>
          </button>
        </div>

        {draftNotice && (
          <div className="bg-[#E8EFE3] text-[#5B7350] px-3 py-2 rounded-xl text-[12px] font-medium flex items-center justify-between">
            <span>{draftNotice}</span>
            <button
              type="button"
              onClick={() => setDraftNotice(null)}
              className="cursor-pointer"
              aria-label="关闭草稿提示"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isDraftEditorOpen && (
          <form
            onSubmit={handleSaveDraftSubmit}
            className="bg-white rounded-[20px] p-4 border border-[#91A982]/60 shadow-xs space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-[#42483F]">
                {editingDraftId ? '编辑草稿内容' : '新建草稿'}
              </span>
              <button
                type="button"
                onClick={() => setIsDraftEditorOpen(false)}
                className="w-6 h-6 rounded-full bg-[#FAFAF6] flex items-center justify-center cursor-pointer"
                aria-label="取消编辑草稿"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraftMode('work')}
                className={`py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  draftMode === 'work'
                    ? 'bg-[#91A982] text-white'
                    : 'bg-[#FAFAF6] text-[#5C6657] border border-[#E8EFE3]'
                }`}
              >
                社区作品草稿
              </button>
              <button
                type="button"
                onClick={() => setDraftMode('checkin')}
                className={`py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  draftMode === 'checkin'
                    ? 'bg-[#91A982] text-white'
                    : 'bg-[#FAFAF6] text-[#5C6657] border border-[#E8EFE3]'
                }`}
              >
                饮食打卡草稿
              </button>
            </div>

            <input
              type="text"
              required
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="输入菜品或作品标题"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px]"
            />
            <textarea
              rows={3}
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              placeholder="记录步骤要点、口味笔记或下次改进方向..."
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] resize-none"
            />
            <input
              type="text"
              value={draftTopic}
              onChange={(e) => setDraftTopic(e.target.value)}
              placeholder="话题标签（如 #秋日烤南瓜）"
              className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-1.5 text-[12px]"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-full bg-[#91A982] text-white text-[12.5px] font-bold cursor-pointer"
            >
              保存到草稿箱
            </button>
          </form>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-2">
            <FileEdit className="w-7 h-7 text-[#91A982] mx-auto" />
            <p className="text-[13px] text-[#8A9185]">草稿箱暂时空空如也</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((draft) => (
              <div
                key={draft.id}
                className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] space-y-2.5"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={draft.image}
                    alt={draft.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#E8EFE3]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10.5px] px-2 py-0.5 rounded-full font-semibold ${
                          draft.mode === 'work'
                            ? 'bg-[#E8EFE3] text-[#5B7350]'
                            : 'bg-[#FDF0EA] text-[#A45D41]'
                        }`}
                      >
                        {draft.mode === 'work' ? '作品草稿' : '打卡草稿'}
                      </span>
                      <span className="text-[10.5px] text-[#8A9185]">{draft.updatedAt}</span>
                    </div>
                    <h3 className="text-[13.5px] font-bold text-[#42483F] truncate mt-1">
                      {draft.title}
                    </h3>
                    <p className="text-[11.5px] text-[#687063] line-clamp-2 mt-0.5">
                      {draft.content}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#E8EFE3]/70">
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(draft.id)}
                    className="px-2.5 py-1 rounded-full text-[11.5px] text-[#8A9185] hover:text-[#B85038] hover:bg-[#FDF0EA] cursor-pointer inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>删除</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditDraftForm(draft)}
                    className="px-3 py-1 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] text-[11.5px] font-semibold text-[#42483F] cursor-pointer inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>编辑</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPublishDraft(draft);
                      setDraftNotice(
                        draft.mode === 'work'
                          ? `已将「${draft.title}」发布到我的作品墙`
                          : `已将「${draft.title}」发布到饮食打卡日历`
                      );
                    }}
                    className="px-3.5 py-1 rounded-full bg-[#91A982] hover:bg-[#809970] text-white text-[11.5px] font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>直接发布</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ================= 4. 浏览记录 =================
  const renderHistory = () => {
    const filtered = history.filter((item) => {
      if (historyFilter === 'all') return true;
      return item.targetType === historyFilter;
    });

    return (
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[
              { key: 'all' as const, label: `全部 (${history.length})` },
              {
                key: 'recipe' as const,
                label: `食谱 (${history.filter((h) => h.targetType === 'recipe').length})`,
              },
              {
                key: 'post' as const,
                label: `社区笔记 (${history.filter((h) => h.targetType === 'post').length})`,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setHistoryFilter(tab.key)}
                className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                  historyFilter === tab.key
                    ? 'bg-[#91A982] text-white'
                    : 'bg-white text-[#5C6657] border border-[#E8EFE3]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[#8A9185]">点击记录可直接打开</span>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-2">
            <History className="w-7 h-7 text-[#91A982] mx-auto" />
            <p className="text-[13px] text-[#8A9185]">暂无浏览足迹，去食谱或社区逛逛吧</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-[18px] p-2.5 border border-[#E8EFE3] flex items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => onOpenHistoryTarget(item)}
                  className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-14 rounded-xl object-cover shrink-0 bg-[#E8EFE3]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#7A8375] truncate mt-0.5">
                      {item.subtitle}
                    </div>
                    <div className="text-[10.5px] text-[#8A9185] inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{item.viewedAt}</span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteHistoryItem(item.id)}
                  aria-label={`删除浏览记录 ${item.title}`}
                  className="w-8 h-8 rounded-full hover:bg-[#FDF0EA] text-[#8A9185] hover:text-[#B85038] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ================= 5. 订单 =================
  const renderOrders = () => {
    const filtered = orders.filter(
      (o) => orderFilter === '全部' || o.status === orderFilter
    );

    return (
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['全部', '待发货', '运输中', '已完成'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setOrderFilter(status)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${
                orderFilter === status
                  ? 'bg-[#91A982] text-white'
                  : 'bg-white text-[#5C6657] border border-[#E8EFE3]'
              }`}
            >
              {status}
              {status === '全部'
                ? ` (${orders.length})`
                : ` (${orders.filter((o) => o.status === status).length})`}
            </button>
          ))}
        </div>

        {orderNotice && (
          <div className="bg-[#E8EFE3] text-[#5B7350] px-3 py-2 rounded-xl text-[12px] font-medium flex items-center justify-between">
            <span>{orderNotice}</span>
            <button
              type="button"
              onClick={() => onNavigateMenu('cart')}
              className="underline font-bold cursor-pointer shrink-0 ml-2"
            >
              看购物车
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-2.5">
            <ReceiptText className="w-7 h-7 text-[#91A982] mx-auto" />
            <p className="text-[13px] text-[#8A9185]">当前分类暂无订单记录</p>
            <button
              type="button"
              onClick={onOpenMarket}
              className="px-4 py-1.5 rounded-full bg-[#E99A68] text-[#42483F] text-[12px] font-bold cursor-pointer"
            >
              去掌饭风物市集逛逛
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="text-[#7A8375] tabular-nums">订单号：{order.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      order.status === '已完成'
                        ? 'bg-[#E8EFE3] text-[#5B7350]'
                        : order.status === '运输中'
                          ? 'bg-[#FDF0EA] text-[#A45D41]'
                          : 'bg-[#F6E3BA]/60 text-[#7A5440]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}`}
                      className="flex items-center gap-2.5"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-13 h-13 rounded-xl object-cover shrink-0 bg-[#E8EFE3]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-bold text-[#42483F] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#8A9185]">
                          {item.seller} · {item.unit} × {item.quantity}
                        </div>
                      </div>
                      <div className="text-[13px] font-bold text-[#42483F] tabular-nums shrink-0">
                        ¥{(item.price * item.quantity).toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E8EFE3]/80 flex items-center justify-between gap-2">
                  <div className="text-[11.5px] text-[#7A8375]">
                    {order.createdAt} · 合计{' '}
                    <span className="text-[13.5px] font-bold text-[#E99A68] tabular-nums">
                      ¥{order.totalPrice.toFixed(1)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onReorderToCart(order);
                        setOrderNotice('已将订单商品重新加入购物车');
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#FAFAF6] border border-[#E8EFE3] text-[11px] font-semibold text-[#42483F] cursor-pointer"
                    >
                      加回购物车
                    </button>

                    {order.status === '待发货' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.id, '运输中')}
                        className="px-2.5 py-1 rounded-full bg-[#FDF0EA] text-[#A45D41] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Truck className="w-3 h-3" />
                        <span>模拟发货</span>
                      </button>
                    )}

                    {order.status === '运输中' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.id, '已完成')}
                        className="px-2.5 py-1 rounded-full bg-[#91A982] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Package className="w-3 h-3" />
                        <span>确认收货</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ================= 6. 购物车 =================
  const renderCart = () => {
    const selectedItems = cartItems.filter((c) => c.selected);
    const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length;
    const totalAmount = selectedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-6 space-y-3">
          {lastOrder && (
            <div className="bg-[#E8EFE3] border border-[#91A982]/40 rounded-[18px] p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#42483F] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#5B7350] shrink-0" />
                  <span>结算成功！订单号 {lastOrder.id}</span>
                </div>
                <p className="text-[11.5px] text-[#5B7350] mt-0.5 tabular-nums">
                  实付 ¥{lastOrder.totalPrice.toFixed(1)} · 状态：{lastOrder.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateMenu('orders')}
                className="px-3 py-1.5 rounded-full bg-white text-[#42483F] text-[11.5px] font-bold cursor-pointer shrink-0"
              >
                查看订单
              </button>
            </div>
          )}

          {cartItems.length === 0 ? (
            <div className="bg-white rounded-[20px] p-8 text-center border border-[#E8EFE3] space-y-3">
              <ShoppingCart className="w-8 h-8 text-[#91A982] mx-auto" />
              <div className="space-y-1">
                <p className="text-[13.5px] font-bold text-[#42483F]">购物车还是空的</p>
                <p className="text-[11.5px] text-[#8A9185]">
                  去掌饭风物市集挑选应季食材、酱料或配方课吧
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenMarket}
                className="px-4 py-2 rounded-full bg-[#E99A68] text-[#42483F] text-[12.5px] font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <Store className="w-3.5 h-3.5" />
                <span>去市集逛逛</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-[18px] p-3 border border-[#E8EFE3] flex items-center gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onToggleCartSelect(item.id)}
                    aria-label={item.selected ? `取消选中 ${item.title}` : `选中 ${item.title}`}
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      item.selected
                        ? 'bg-[#91A982] border-[#91A982] text-white'
                        : 'bg-white border-[#C5D0BE]'
                    }`}
                  >
                    {item.selected && <Check className="w-3 h-3" />}
                  </button>

                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-15 h-15 rounded-xl object-cover shrink-0 bg-[#E8EFE3]"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="text-[13px] font-bold text-[#42483F] line-clamp-1">
                        {item.title}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveCartItem(item.id)}
                        aria-label={`移除 ${item.title}`}
                        className="text-[#8A9185] hover:text-[#B85038] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[11px] text-[#8A9185]">
                      {item.seller} · {item.unit}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[13.5px] font-bold text-[#E99A68] tabular-nums">
                        ¥{(item.price * item.quantity).toFixed(1)}
                      </span>
                      <div className="inline-flex items-center gap-1.5 bg-[#FAFAF6] border border-[#E8EFE3] rounded-full px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(item.id, -1)}
                          aria-label={`减少 ${item.title} 数量`}
                          className="w-5 h-5 rounded-full hover:bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[12px] font-bold text-[#42483F] tabular-nums min-w-[1.25rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(item.id, 1)}
                          aria-label={`增加 ${item.title} 数量`}
                          className="w-5 h-5 rounded-full hover:bg-[#E8EFE3] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 底部固定结算栏 */}
        {cartItems.length > 0 && (
          <footer className="shrink-0 px-4 py-3 bg-white border-t border-[#E8EFE3] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleCartSelectAll(!allSelected)}
              className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#42483F] cursor-pointer"
            >
              <span
                className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                  allSelected
                    ? 'bg-[#91A982] border-[#91A982] text-white'
                    : 'bg-white border-[#C5D0BE]'
                }`}
              >
                {allSelected && <Check className="w-3 h-3" />}
              </span>
              <span>全选</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[11px] text-[#8A9185] mr-1">合计</span>
                <span className="text-[16px] font-bold text-[#E99A68] tabular-nums">
                  ¥{totalAmount.toFixed(1)}
                </span>
              </div>
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  const created = onCheckoutCart();
                  if (created) setLastOrder(created);
                }}
                className="px-4 py-2 rounded-full bg-[#E99A68] hover:bg-[#e18d58] disabled:opacity-45 text-[#42483F] text-[12.5px] font-bold cursor-pointer disabled:cursor-not-allowed tabular-nums"
              >
                去结算({selectedItems.length})
              </button>
            </div>
          </footer>
        )}
      </div>
    );
  };

  // ================= 7. 社区公约 =================
  const renderGuidelines = () => (
    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3">
      <div className="bg-[#E8EFE3]/80 rounded-[20px] p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-[14px] bg-white flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-[#5B7350]" />
        </div>
        <div>
          <div className="text-[14.5px] font-bold text-[#42483F]">掌饭小厨社区公约</div>
          <p className="text-[11.5px] text-[#687063]">
            共同守护温暖、真实、互助的家常厨房分享氛围
          </p>
        </div>
      </div>

      {GUIDELINES_SECTIONS.map((sec) => (
        <section
          key={sec.title}
          className="bg-white rounded-[18px] p-3.5 border border-[#E8EFE3] space-y-1.5"
        >
          <h2 className="text-[13.5px] font-bold text-[#42483F]">{sec.title}</h2>
          <p className="text-[12px] text-[#5C6657] leading-relaxed">{sec.body}</p>
        </section>
      ))}

      <div className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] font-bold text-[#42483F]">
            {hasAgreedGuidelines ? '你已签署并同意社区公约' : '阅读后可确认签署公约'}
          </div>
          <p className="text-[11px] text-[#8A9185] mt-0.5">
            感谢和所有厨友一起把每一餐分享得更有温度
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleAgreeGuidelines}
          className={`px-4 py-2 rounded-full text-[12px] font-bold cursor-pointer shrink-0 transition-colors ${
            hasAgreedGuidelines
              ? 'bg-[#E8EFE3] text-[#5B7350]'
              : 'bg-[#91A982] text-white'
          }`}
        >
          {hasAgreedGuidelines ? '已阅读并同意' : '我已阅读并同意'}
        </button>
      </div>
    </div>
  );

  // ================= 8. 扫一扫（仅扫好友名片 + 生成我的名片码） =================
  const handleSearchFriendAccount = (rawQuery?: string) => {
    const q = (rawQuery ?? scanInput).trim();
    if (!q) {
      const defaultFriend =
        friends.find((f) => f.status !== 'friend') ?? friends[0] ?? null;
      setScanMatchFriendId(defaultFriend ? defaultFriend.id : null);
      setScanEmptyQuery(defaultFriend ? null : '暂无可匹配的好友账号');
      return;
    }

    const lower = q.toLowerCase();
    const matched = friends.find(
      (f) =>
        f.kitchenId.toLowerCase().includes(lower) ||
        f.nickname.toLowerCase().includes(lower)
    );
    if (matched) {
      setScanMatchFriendId(matched.id);
      setScanEmptyQuery(null);
    } else {
      setScanMatchFriendId(null);
      setScanEmptyQuery(q);
    }
  };

  const matchedScanFriend =
    friends.find((f) => f.id === scanMatchFriendId) ?? null;

  const myCodeToken = `ZFC-${kitchenId}-${String(myQrVersion).padStart(2, '0')}`;

  const renderScan = () => (
    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3.5">
      <div className="grid grid-cols-2 gap-1.5 bg-white p-1 rounded-2xl border border-[#E8EFE3]">
        {[
          { key: 'scan' as const, label: '扫好友名片' },
          { key: 'my-code' as const, label: '我的名片码' },
        ].map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setScanTab(m.key)}
            className={`py-2 rounded-xl text-[12.5px] font-semibold cursor-pointer transition-colors ${
              scanTab === m.key
                ? 'bg-[#91A982] text-white'
                : 'text-[#5C6657] hover:bg-[#FAFAF6]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {scanTab === 'scan' ? (
        <>
          {/* 扫好友名片取景框 */}
          <div className="bg-[#42483F] rounded-[24px] p-5 text-white flex flex-col items-center justify-center gap-3 relative overflow-hidden">
            <div className="w-44 h-44 rounded-[22px] border-2 border-dashed border-[#E8EFE3]/80 flex flex-col items-center justify-center gap-2 bg-white/5">
              <ScanLine className="w-11 h-11 text-[#E99A68]" />
              <span className="text-[11.5px] text-[#E8EFE3] text-center px-3">
                对准好友名片二维码即可添加好友
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setScanInput('ZD-385920');
                handleSearchFriendAccount('ZD-385920');
              }}
              className="px-4 py-1.5 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[12px] font-bold cursor-pointer"
            >
              模拟扫好友名片
            </button>
          </div>

          {/* 搜索好友账号 */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearchFriendAccount();
            }}
            className="bg-white rounded-[20px] p-3.5 border border-[#E8EFE3] space-y-2.5"
          >
            <div className="text-[12.5px] font-bold text-[#42483F]">搜索好友账号</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="输入好友厨友号或昵称（如：ZD-385920）"
                className="flex-1 bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#91A982] text-white text-[12px] font-bold cursor-pointer shrink-0"
              >
                搜索
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setScanInput('ZD-385920');
                  handleSearchFriendAccount('ZD-385920');
                }}
                className="px-2.5 py-1 rounded-full bg-[#E8EFE3]/80 text-[#5B7350] text-[11px] font-semibold cursor-pointer"
              >
                搜「小禾同学 · ZD-385920」
              </button>
              <button
                type="button"
                onClick={() => {
                  setScanInput('ZD-512039');
                  handleSearchFriendAccount('ZD-512039');
                }}
                className="px-2.5 py-1 rounded-full bg-[#E8EFE3]/80 text-[#5B7350] text-[11px] font-semibold cursor-pointer"
              >
                搜「周末慢煮 · ZD-512039」
              </button>
            </div>
          </form>

          {matchedScanFriend && (
            <div className="bg-[#E8EFE3] border border-[#91A982]/40 rounded-[20px] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Sparkles className="w-4 h-4 text-[#E99A68] shrink-0" />
                    <span className="text-[14px] font-bold text-[#42483F]">
                      {matchedScanFriend.nickname}
                    </span>
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white text-[#5B7350] tabular-nums font-medium">
                      {matchedScanFriend.kitchenId}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#5C6657] mt-1">
                    {matchedScanFriend.city} · 擅长：{matchedScanFriend.specialty}
                  </p>
                </div>

                {matchedScanFriend.status === 'none' && (
                  <button
                    type="button"
                    onClick={() => onUpdateFriendStatus(matchedScanFriend.id, 'requested')}
                    className="px-3 py-1.5 rounded-full bg-[#E99A68] text-[#42483F] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>加好友</span>
                  </button>
                )}

                {matchedScanFriend.status === 'requested' && (
                  <button
                    type="button"
                    onClick={() => onUpdateFriendStatus(matchedScanFriend.id, 'friend')}
                    className="px-3 py-1.5 rounded-full bg-[#91A982] text-white text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>通过验证</span>
                  </button>
                )}

                {matchedScanFriend.status === 'friend' && (
                  <span className="px-3 py-1.5 rounded-full bg-white text-[#5B7350] text-[11.5px] font-semibold inline-flex items-center gap-1 shrink-0">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>已是好友</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigateMenu('add-friends')}
                className="w-full py-2 rounded-full bg-white hover:bg-[#FAFAF6] text-[#42483F] text-[12.5px] font-bold cursor-pointer"
              >
                前往添加好友列表
              </button>
            </div>
          )}

          {scanEmptyQuery && (
            <div className="bg-white border border-[#E8EFE3] rounded-[18px] p-3.5 text-[12px] text-[#7A8375]">
              未找到账号「{scanEmptyQuery}」，请核对好友厨友号或昵称后重试。
            </div>
          )}
        </>
      ) : (
        /* 生成我的好友名片码 */
        <div className="space-y-3.5">
          <div className="bg-white rounded-[24px] p-5 border border-[#E8EFE3] shadow-[0_2px_12px_rgba(66,72,63,0.05)] flex flex-col items-center text-center space-y-3">
            <div>
              <div className="text-[16px] font-bold text-[#42483F]">{nickname}</div>
              <div className="text-[12px] text-[#5B7350] tabular-nums mt-0.5">
                厨友号：{kitchenId} · {city}
              </div>
            </div>

            <div className="p-3.5 rounded-[20px] bg-[#FAFAF6] border border-[#E8EFE3]">
              <FriendQrMatrix seed={myCodeToken} />
            </div>

            <div className="text-[11px] text-[#8A9185] tabular-nums">
              名片口令：{myCodeToken}
            </div>
            <p className="text-[12px] text-[#687063]">
              让其他厨友打开「扫好友名片」扫描此二维码，即可添加你为好友
            </p>

            <div className="w-full grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMyQrVersion((v) => v + 1);
                  setMyQrNotice('已生成新的专属好友名片码');
                }}
                className="py-2 rounded-full bg-[#91A982] hover:bg-[#809970] text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>重新生成我的码</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(kitchenId).catch(() => {});
                  }
                  setMyQrNotice(`已复制我的厨友号：${kitchenId}`);
                }}
                className="py-2 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制我的账号</span>
              </button>
            </div>

            {myQrNotice && (
              <div className="w-full text-[11.5px] text-[#5B7350] bg-[#E8EFE3]/80 px-3 py-1.5 rounded-xl">
                {myQrNotice}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  // ================= 9. 联系客服 =================
  const renderSupport = () => (
    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3.5">
      {/* 快捷转接小厨 AI 助手 */}
      <section className="bg-[#E8EFE3]/80 rounded-[22px] p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-[14px] bg-white flex items-center justify-center shrink-0">
            <Bot className="w-5.5 h-5.5 text-[#5B7350]" />
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-bold text-[#42483F]">小厨在线客服助手</div>
            <p className="text-[11.5px] text-[#687063]">
              食材替换、做菜疑难或功能引导，秒级响应
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenChefAssistant}
          className="px-3.5 py-2 rounded-full bg-[#E99A68] hover:bg-[#e18d58] text-[#42483F] text-[12px] font-bold cursor-pointer shrink-0"
        >
          问小厨助手
        </button>
      </section>

      {/* 常见问题手风琴 */}
      <section className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] space-y-2">
        <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#42483F] pb-1">
          <Headphones className="w-4 h-4 text-[#5B7350]" />
          <span>常见问题解答</span>
        </div>

        {FAQ_LIST.map((item, idx) => {
          const open = openFaqIndex === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl bg-[#FAFAF6] border border-[#E8EFE3] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFaqIndex(open ? null : idx)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span className="text-[12.5px] font-semibold text-[#42483F]">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#7A8375] shrink-0 transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open && (
                <div className="px-3.5 pb-3 text-[12px] text-[#5C6657] leading-relaxed border-t border-[#E8EFE3]/70 pt-2">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* 问题反馈表单 */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!ticketContent.trim()) return;
          setTicketSubmitted(
            `已收到你的「${ticketCategory}」反馈工单（编号 FB-${Date.now().toString().slice(-6)}），我们会尽快跟进处理！`
          );
          setTicketContent('');
        }}
        className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] space-y-2.5"
      >
        <div className="text-[14px] font-bold text-[#42483F]">提交意见反馈</div>
        <div className="flex flex-wrap gap-1.5">
          {['订单与市集', '菜谱内容', '功能建议', '账号问题'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setTicketCategory(cat)}
              className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                ticketCategory === cat
                  ? 'bg-[#91A982] text-white'
                  : 'bg-[#FAFAF6] text-[#5C6657] border border-[#E8EFE3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          required
          value={ticketContent}
          onChange={(e) => {
            setTicketContent(e.target.value);
            if (ticketSubmitted) setTicketSubmitted(null);
          }}
          placeholder="请描述你遇到的问题或改进建议..."
          className="w-full bg-[#FAFAF6] border border-[#E8EFE3] rounded-xl px-3 py-2 text-[12.5px] resize-none"
        />
        <button
          type="submit"
          className="w-full py-2.5 rounded-full bg-[#91A982] hover:bg-[#809970] text-white text-[13px] font-bold cursor-pointer"
        >
          提交反馈
        </button>

        {ticketSubmitted && (
          <p className="text-[12px] text-[#5B7350] bg-[#E8EFE3] px-3 py-2 rounded-xl">
            {ticketSubmitted}
          </p>
        )}
      </form>
    </div>
  );

  // ================= 10. 设置 =================
  const renderSettings = () => (
    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 pb-16 space-y-3.5">
      {/* 账号概览 */}
      <section className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[14px] font-bold text-[#42483F] truncate">{nickname}</div>
          <div className="text-[11.5px] text-[#7A8375] tabular-nums mt-0.5">
            厨友号 {kitchenId} · {city}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenEditProfile}
          className="px-3.5 py-1.5 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>编辑资料</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* 通知与隐私开关 */}
      <section className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] space-y-3">
        <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#42483F]">
          <Settings className="w-4 h-4 text-[#5B7350]" />
          <span>通知与隐私管理</span>
        </div>

        <SettingToggleRow
          label="互动消息通知"
          desc="作品收到点赞、收藏或评论时提醒"
          checked={appSettings.interactionAlert}
          onToggle={() =>
            onUpdateAppSettings({
              ...appSettings,
              interactionAlert: !appSettings.interactionAlert,
            })
          }
        />
        <div className="h-px bg-[#E8EFE3]" />
        <SettingToggleRow
          label="交易与物流通知"
          desc="市集或购物车下单及发货状态变化时提醒"
          checked={appSettings.logisticsAlert}
          onToggle={() =>
            onUpdateAppSettings({
              ...appSettings,
              logisticsAlert: !appSettings.logisticsAlert,
            })
          }
        />
        <div className="h-px bg-[#E8EFE3]" />
        <SettingToggleRow
          label="新发布作品默认仅自己可见"
          desc="开启后个人主页新发布作品默认为私密状态"
          checked={appSettings.defaultPrivateWork}
          onToggle={() =>
            onUpdateAppSettings({
              ...appSettings,
              defaultPrivateWork: !appSettings.defaultPrivateWork,
            })
          }
        />
        <div className="h-px bg-[#E8EFE3]" />
        <SettingToggleRow
          label="自动记录浏览足迹"
          desc="查看食谱学习页或社区笔记时自动保存至浏览记录"
          checked={appSettings.autoRecordHistory}
          onToggle={() =>
            onUpdateAppSettings({
              ...appSettings,
              autoRecordHistory: !appSettings.autoRecordHistory,
            })
          }
        />
      </section>

      {/* 存储与版本 */}
      <section className="bg-white rounded-[20px] p-4 border border-[#E8EFE3] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[13px] font-bold text-[#42483F]">本地图片与配方缓存</div>
            <div className="text-[11px] text-[#8A9185] tabular-nums">
              当前占用 {cacheSizeMb.toFixed(1)} MB
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCacheSizeMb(0.4);
              setCacheNotice('已清理本地临时图片与配方缓存');
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#FAFAF6] hover:bg-[#E8EFE3] border border-[#E8EFE3] text-[12px] font-semibold text-[#42483F] cursor-pointer"
          >
            清理缓存
          </button>
        </div>

        {cacheNotice && (
          <p className="text-[11.5px] text-[#5B7350] bg-[#E8EFE3] px-3 py-1.5 rounded-xl">
            {cacheNotice}
          </p>
        )}

        <div className="h-px bg-[#E8EFE3]" />

        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[#5C6657]">当前版本</span>
          <span className="text-[#8A9185] font-semibold tabular-nums">掌饭小厨 v2.4.0</span>
        </div>
      </section>
    </div>
  );

  return (
    <div
      className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]"
      aria-label={pageTitle}
    >
      <SubPageHeader
        title={pageTitle}
        onBack={onBack}
        rightSlot={
          menuKey === 'history' && history.length > 0 ? (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-[11.5px] font-semibold text-[#A45D41] bg-[#FDF0EA] hover:bg-[#f9e1d4] px-2.5 py-1 rounded-full cursor-pointer"
            >
              清空记录
            </button>
          ) : menuKey === 'cart' && cartItems.length > 0 ? (
            <button
              type="button"
              onClick={onOpenMarket}
              className="text-[11.5px] font-semibold text-[#5B7350] bg-[#E8EFE3] px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>逛市集</span>
            </button>
          ) : undefined
        }
      />

      {menuKey === 'personalization' && renderPersonalization()}
      {menuKey === 'add-friends' && renderAddFriends()}
      {menuKey === 'drafts' && renderDrafts()}
      {menuKey === 'history' && renderHistory()}
      {menuKey === 'orders' && renderOrders()}
      {menuKey === 'cart' && renderCart()}
      {menuKey === 'guidelines' && renderGuidelines()}
      {menuKey === 'scan' && renderScan()}
      {menuKey === 'support' && renderSupport()}
      {menuKey === 'settings' && renderSettings()}
    </div>
  );
};

const SettingToggleRow: React.FC<{
  label: string;
  desc: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ label, desc, checked, onToggle }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="min-w-0">
      <div className="text-[13px] font-semibold text-[#42483F]">{label}</div>
      <div className="text-[11px] text-[#8A9185] mt-0.5">{desc}</div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
        checked ? 'bg-[#91A982] justify-end' : 'bg-[#D7DFD1] justify-start'
      }`}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
    </button>
  </div>
);

const FriendQrMatrix: React.FC<{ seed: string }> = ({ seed }) => {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inBox = (br: number, bc: number) =>
      r >= br && r < br + 7 && c >= bc && c < bc + 7;
    const isBorderOrCenter = (lr: number, lc: number) =>
      lr === 0 ||
      lr === 6 ||
      lc === 0 ||
      lc === 6 ||
      (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);

    if (inBox(0, 0)) return isBorderOrCenter(r, c);
    if (inBox(0, size - 7)) return isBorderOrCenter(r, c - (size - 7));
    if (inBox(size - 7, 0)) return isBorderOrCenter(r - (size - 7), c);
    return null;
  };

  const cells: React.ReactNode[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finderVal = isFinder(r, c);
      let dark = false;
      if (finderVal !== null) {
        dark = finderVal;
      } else {
        const bitHash = Math.imul(hash ^ (r * 37 + c * 17), 2654435761) >>> 0;
        dark = (bitHash & 1) === 1;
      }
      if (dark) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c}
            y={r}
            width={1}
            height={1}
            fill="#42483F"
          />
        );
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-36 h-36"
      role="img"
      aria-label={`好友名片二维码 ${seed}`}
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {cells}
    </svg>
  );
};
