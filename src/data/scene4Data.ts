import type {
  BrowsingHistoryItem,
  CartItem,
  CommunityPost,
  DraftWorkItem,
  FriendProfile,
  MarketProduct,
  OrderRecord,
  PantryIngredient,
  ShowcaseProduct,
  UserPreferences,
} from '../types/kitchen';
import { FOOD_IMAGES } from './kitchenData';

export const SCENE4_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post1',
    user: '橘子汽水',
    city: '北京',
    timeAgo: '18 分钟前',
    moodLabel: '平静',
    topicTag: '#秋日烤南瓜',
    mediaType: 'image',
    isFollowedAuthor: true,
    challengeId: 'ch-official-autumn',
    title: '傍晚烤了一盘南瓜板栗，房间里暖烘烘的',
    content:
      '跟着掌饭小厨调整了烘烤温度，贝贝南瓜边角微焦超香甜，连不爱吃南瓜的室友都抢着吃！',
    image: FOOD_IMAGES.contestBanner,
    likes: 128,
    comments: 12,
    commentsList: [
      { id: 'cm-1', author: '小禾同学', text: '边角微焦真的太香了，明天我也试！', timeAgo: '10分钟前' },
    ],
  },
  {
    id: 'post2',
    user: '小禾同学',
    city: '杭州',
    timeAgo: '1 小时前',
    moodLabel: '开心',
    topicTag: '#秋梨润燥饮',
    mediaType: 'video',
    isFollowedAuthor: true,
    challengeId: 'ch-official-autumn',
    title: '自制秋梨桂花茶，冰块叮当响太解压了',
    content: '雪梨煮 3 分钟再配冷萃乌龙和干桂花，秋天的第一口清甜就靠它啦。',
    image: FOOD_IMAGES.pearDrink,
    likes: 245,
    comments: 19,
    commentsList: [
      { id: 'cm-2', author: '阿茶厨房', text: '加冷泡茶底真的绝配，一点都不腻！', timeAgo: '32分钟前' },
    ],
  },
  {
    id: 'post3',
    user: '周末慢煮',
    city: '成都',
    timeAgo: '3 小时前',
    moodLabel: '疲惫',
    topicTag: '#10分钟快手菜',
    mediaType: 'image',
    isFollowedAuthor: false,
    title: '下班 10 分钟快手炒了一盘香菇小白菜',
    content: '原本累到想点外卖，还是自己动手炒了碗热菜，大火快炒锅气十足，吃完胃里舒服多了。',
    image: FOOD_IMAGES.bokchoyDish,
    likes: 94,
    comments: 7,
    commentsList: [],
  },
  {
    id: 'post4',
    user: '胡同吃货',
    city: '北京',
    timeAgo: '5 小时前',
    moodLabel: '低落',
    topicTag: '#空气炸锅糖炒栗子',
    mediaType: 'video',
    isFollowedAuthor: false,
    title: '空气炸锅自制开口糖炒栗子，一捏就脱壳！',
    content: '北京一降温就想剥热乎乎的栗子，刷一遍糖水再复烤 8 分钟，又甜又粉糯。',
    image: FOOD_IMAGES.roastedChestnuts,
    likes: 312,
    comments: 26,
    commentsList: [],
  },
  {
    id: 'post5',
    user: '苏苏烘焙',
    city: '上海',
    timeAgo: '昨天',
    moodLabel: '开心',
    topicTag: '#无花果下午茶',
    mediaType: 'image',
    isFollowedAuthor: true,
    challengeId: 'ch-user-ricecooker',
    title: '无花果开心果乳酪挞，低糖酥脆超治愈',
    content: '马斯卡彭配开心果酱抹满脆挞壳，放上紫无花果切面颜值太高啦！',
    image: FOOD_IMAGES.figTart,
    likes: 186,
    comments: 15,
    commentsList: [],
  },
  {
    id: 'post6',
    user: '掌饭生活家',
    city: '北京',
    timeAgo: '2 天前',
    moodLabel: '平静',
    topicTag: '#今日番茄挑战',
    mediaType: 'image',
    isFollowedAuthor: true,
    isMyWork: true,
    title: '第一次做金汤番茄滑蛋盖饭，汤汁拌饭绝了',
    content: '番茄烫皮切丁炒出浓沙，加一点白糖提鲜，蛋液里加两滴清水果然超嫩滑！',
    image: FOOD_IMAGES.contestBanner,
    likes: 73,
    comments: 9,
    commentsList: [
      { id: 'cm-3', author: '橘子汽水', text: '色泽太诱人了，学到了！', timeAgo: '1天前' },
    ],
  },
];

export const INITIAL_MARKET_PRODUCTS: MarketProduct[] = [
  {
    id: 'mk-1',
    title: '现摘迁西油栗（500g 已划口）',
    seller: '燕山板栗小铺',
    category: '水果',
    price: 19.8,
    unit: '500g/袋',
    sales: 428,
    image: FOOD_IMAGES.roastedChestnuts,
  },
  {
    id: 'mk-2',
    title: '自然熟沙瓤红番茄（4 枚装）',
    seller: '京郊小农庄',
    category: '食材',
    price: 12.5,
    unit: '约700g',
    sales: 312,
    image: FOOD_IMAGES.contestBanner,
  },
  {
    id: 'mk-3',
    title: '手作金桂秋梨蜜酿（玻璃瓶装）',
    seller: '阿茶厨房',
    category: '酱料',
    price: 26,
    unit: '280g/瓶',
    sales: 189,
    image: FOOD_IMAGES.pearDrink,
  },
  {
    id: 'mk-4',
    title: '无花果开心果乳酪挞详细配方课',
    seller: '苏苏烘焙',
    category: '创新菜谱',
    price: 6.9,
    unit: '图文+视频卡',
    sales: 540,
    image: FOOD_IMAGES.figTart,
  },
];

export const INITIAL_SHOWCASE_PRODUCTS: ShowcaseProduct[] = [
  {
    id: 'sc-1',
    title: '私藏金汤番茄滑蛋秘制拌饭料',
    category: '食材',
    price: 15.9,
    stock: 18,
    onSale: true,
    image: FOOD_IMAGES.contestBanner,
  },
  {
    id: 'sc-2',
    title: '低糖秋梨桂花茶饮配方卡',
    category: '创新菜谱',
    price: 3.9,
    stock: 99,
    onSale: true,
    image: FOOD_IMAGES.pearDrink,
  },
];

export const INITIAL_USER_PREFERENCES: UserPreferences = {
  preferredFlavors: ['清淡', '酸甜'],
  dietaryRestrictions: ['少油', '不吃香菜'],
  dailyReminder: true,
  expiryAlert: true,
};

export const INITIAL_FRIENDS: FriendProfile[] = [
  {
    id: 'fr-1',
    nickname: '橘子汽水',
    kitchenId: 'ZD-204811',
    city: '北京',
    bio: '热爱烤箱与秋日炖煮，周末常分享家庭烘焙。',
    specialty: '秋日烤南瓜、贝果烘焙',
    status: 'friend',
  },
  {
    id: 'fr-2',
    nickname: '小禾同学',
    kitchenId: 'ZD-385920',
    city: '杭州',
    bio: '江南时令饮品爱好者，喜欢煮茶与慢炖汤羹。',
    specialty: '秋梨桂花茶、桂花糖藕',
    status: 'requested',
  },
  {
    id: 'fr-3',
    nickname: '周末慢煮',
    kitchenId: 'ZD-512039',
    city: '成都',
    bio: '下班 15 分钟快手菜研究者，欢迎一起交流锅气秘诀。',
    specialty: '香菇小白菜、川香家常菜',
    status: 'none',
  },
  {
    id: 'fr-4',
    nickname: '苏苏烘焙',
    kitchenId: 'ZD-669104',
    city: '上海',
    bio: '低糖果塔和下午茶研发中，每周更新配方卡。',
    specialty: '无花果乳酪挞、开心果慕斯',
    status: 'none',
  },
];

export const INITIAL_DRAFTS: DraftWorkItem[] = [
  {
    id: 'draft-1',
    mode: 'work',
    title: '脆皮蜜烤板栗南瓜试做笔记',
    content: '今天试着把贝贝南瓜提前蒸 5 分钟再进烤箱，表面更酥、里面更绵甜，等拍完成品图就发出来！',
    topicTag: '#秋日烤南瓜',
    mediaType: 'image',
    image: FOOD_IMAGES.contestBanner,
    updatedAt: '今天 18:20',
  },
  {
    id: 'draft-2',
    mode: 'checkin',
    title: '温炖冰糖雪梨桂花露',
    content: '换季嗓子有点干，加了两朵干桂花和小块老冰糖，清润好喝。',
    topicTag: '#每日饮食打卡',
    mediaType: 'image',
    image: FOOD_IMAGES.pearDrink,
    updatedAt: '昨天 21:05',
  },
];

export const INITIAL_BROWSING_HISTORY: BrowsingHistoryItem[] = [
  {
    id: 'hist-1',
    targetType: 'recipe',
    targetId: 'tomato-scrambled-eggs',
    title: '金汤番茄滑蛋盖饭',
    subtitle: '食谱 · 12 分钟 · 新手友好',
    image: FOOD_IMAGES.contestBanner,
    viewedAt: '15 分钟前',
  },
  {
    id: 'hist-2',
    targetType: 'post',
    targetId: 'post2',
    title: '自制秋梨桂花茶，冰块叮当响太解压了',
    subtitle: '社区笔记 · 小禾同学',
    image: FOOD_IMAGES.pearDrink,
    viewedAt: '1 小时前',
  },
  {
    id: 'hist-3',
    targetType: 'recipe',
    targetId: 'sugar-roasted-chestnuts',
    title: '空气炸锅糖炒栗子',
    subtitle: '食谱 · 20 分钟 · 香甜粉糯',
    image: FOOD_IMAGES.roastedChestnuts,
    viewedAt: '昨天',
  },
];

export const INITIAL_CART_ITEMS: CartItem[] = [
  {
    id: 'cart-1',
    sourceType: 'market',
    productId: 'mk-1',
    title: '现摘迁西油栗（500g 已划口）',
    seller: '燕山板栗小铺',
    unit: '500g/袋',
    price: 19.8,
    quantity: 1,
    selected: true,
    image: FOOD_IMAGES.roastedChestnuts,
  },
  {
    id: 'cart-2',
    sourceType: 'market',
    productId: 'mk-3',
    title: '手作金桂秋梨蜜酿（玻璃瓶装）',
    seller: '阿茶厨房',
    unit: '280g/瓶',
    price: 26,
    quantity: 1,
    selected: true,
    image: FOOD_IMAGES.pearDrink,
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-2026121401',
    items: [
      {
        productId: 'mk-2',
        title: '自然熟沙瓤红番茄（4 枚装）',
        seller: '京郊小农庄',
        unit: '约700g',
        price: 12.5,
        quantity: 2,
        image: FOOD_IMAGES.contestBanner,
      },
    ],
    totalPrice: 25,
    status: '运输中',
    createdAt: '今天 10:15',
  },
  {
    id: 'ORD-2026121208',
    items: [
      {
        productId: 'mk-4',
        title: '无花果开心果乳酪挞详细配方课',
        seller: '苏苏烘焙',
        unit: '图文+视频卡',
        price: 6.9,
        quantity: 1,
        image: FOOD_IMAGES.figTart,
      },
    ],
    totalPrice: 6.9,
    status: '已完成',
    createdAt: '2 天前',
  },
];

export function generateSimulatedChefReply(
  userText: string,
  context: {
    city: string;
    weather: string;
    moodLabel: string | null;
    pantry: PantryIngredient[];
    challengeProgress: string;
  }
): string {
  const q = userText.trim();
  const pantryNames = context.pantry.map((p) => p.name).slice(0, 4).join('、');

  if (q.includes('拍照') || q.includes('识别') || q.includes('冰箱')) {
    return `我帮你看了一下！你冰箱里现在有「${pantryNames || '西红柿、土鸡蛋'}」。\n推荐你做【西红柿炒鸡蛋】或【迷迭香蜜烤南瓜板栗】，15 分钟内就能热腾腾上桌；如果有快到期的鲜香菇，也可以先用来炒一盘香菇小白菜哦～`;
  }

  if (q.includes('番茄') || q.includes('西红柿')) {
    return `番茄除了炒蛋，在 ${context.city} 微凉的天气里，很推荐试试「番茄肥牛金针菇汤」或「金汤番茄滑蛋盖饭」🍅！\n小技巧：番茄底部划十字开水烫 20 秒剥皮，小火炒出沙再加半勺白糖，汤汁会立刻浓稠鲜甜。你现在的今日挑战进度是 ${context.challengeProgress}，刚好可以顺手打卡！`;
  }

  if (q.includes('栗子') || q.includes('南瓜')) {
    return `栗子和南瓜是秋日绝配！建议把贝贝南瓜切厚块和迁西板栗仁一起拌少许橄榄油与海盐，200°C 烤 22 分钟，出炉前刷一丢丢蜂蜜回烤 3 分钟，外焦里糯香气扑鼻～`;
  }

  if (q.includes('雪梨') || q.includes('饮品') || q.includes('润肺') || q.includes('燥')) {
    return `秋天干燥，推荐你试试「秋梨桂花冰茶」或「温炖冰糖雪梨」🍐：\n雪梨去核切片煮 3 分钟激发清甜梨香，兑入冷泡乌龙茶和一勺桂花蜂蜜，清润不甜腻，特别适合 ${context.city}（${context.weather}）的天气。`;
  }

  if (q.includes('替代') || q.includes('缺') || q.includes('没有')) {
    return `完全没问题！厨房讲究灵活变通：\n• 缺「马斯卡彭」可用奶油奶酪 + 少许淡奶油替代；\n• 缺「乌龙茶底」可用绿茶或茉莉花茶代替；\n• 缺「蚝油」可以用 1 勺生抽 + 半小勺白糖调出相似的鲜味哦～`;
  }

  if (q.includes('清淡') || q.includes('暖胃') || q.includes('下班') || q.includes('低落') || q.includes('疲惫')) {
    return `${context.moodLabel ? `感受到你现在有点「${context.moodLabel}」，` : ''}下班想吃清淡暖胃的，我为你搭配了一套「12 分钟省心组合」：\n1. 主菜：香菇鲜辣小白菜（少油快炒 40 秒出锅，脆嫩解乏）\n2. 主食：金汤番茄滑蛋盖饭（暖汤裹饭最安慰肠胃）\n点击「食谱」页面就能直接跟着视频步骤做啦！`;
  }

  return `收到你的提问「${q}」啦！结合${context.city}当前${context.weather}的天气${
    context.moodLabel ? `和你的「${context.moodLabel}」心情` : ''
  }，建议先用家里现有的${pantryNames || '时令鲜蔬'}做一道快手家常菜：\n• 备料少油、先急火锁鲜再调汁；\n• 如果想边玩边搭配，也可以去「食材 → 悬浮菜篮子」试着混搭锅具和调料哦！`;
}
