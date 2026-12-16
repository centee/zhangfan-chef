import { FOOD_IMAGES } from '../data/kitchenData';
import type { CommunityPost } from '../types/kitchen';

export interface CreatorProfileData {
  name: string;
  avatarText: string;
  avatarBg: string;
  avatarColor: string;
  avatarImage?: string;
  kitchenId: string;
  city: string;
  bio: string;
  tags: string[];
  coverImage: string;
  baseLikes: number;
  followingCount: number;
  baseFansCount: number;
  showcaseItem?: {
    title: string;
    desc: string;
    count: number;
    priceRange?: string;
  };
}

export const PRESET_CREATOR_PROFILES: Record<string, CreatorProfileData> = {
  橘子汽水: {
    name: '橘子汽水',
    avatarText: '橘',
    avatarBg: '#FFF0E5',
    avatarColor: '#D88246',
    kitchenId: 'ZD-204811',
    city: '北京',
    bio: '热爱烤箱与秋日炖煮，周末常分享家庭烘焙，把热气腾腾的烟火气揉进三餐～',
    tags: ['IP: 北京', '秋日烘焙达人', '见习小厨 Lv.3'],
    coverImage: FOOD_IMAGES.contestBanner,
    baseLikes: 415,
    followingCount: 16,
    baseFansCount: 352,
    showcaseItem: {
      title: '橘子小厨橱窗',
      desc: '自用轻油烤盘与秋季坚果推荐',
      count: 6,
      priceRange: '¥19.8 起',
    },
  },
  小禾同学: {
    name: '小禾同学',
    avatarText: '禾',
    avatarBg: '#E8EFE3',
    avatarColor: '#5B7350',
    kitchenId: 'ZD-385920',
    city: '杭州',
    bio: '江南时令饮品与慢煮汤羹爱好者，喜欢用镜头记录每一个有花香与茶香的清晨。',
    tags: ['IP: 杭州', '时令特调主理', '清润美学'],
    coverImage: FOOD_IMAGES.pearDrink,
    baseLikes: 580,
    followingCount: 23,
    baseFansCount: 480,
    showcaseItem: {
      title: '手作饮品好物',
      desc: '满觉陇金桂蜜酿与冷萃茶壶',
      count: 4,
      priceRange: '¥26.0 起',
    },
  },
  周末慢煮: {
    name: '周末慢煮',
    avatarText: '周',
    avatarBg: '#F3EFEA',
    avatarColor: '#8C5D3B',
    kitchenId: 'ZD-512039',
    city: '成都',
    bio: '下班 15 分钟快手菜研究者，大火快炒、少油少盐，欢迎一起交流锅气秘诀。',
    tags: ['IP: 成都', '15分钟快手菜', '家常锅气'],
    coverImage: FOOD_IMAGES.bokchoyDish,
    baseLikes: 290,
    followingCount: 8,
    baseFansCount: 196,
  },
  胡同吃货: {
    name: '胡同吃货',
    avatarText: '胡',
    avatarBg: '#FFF5EB',
    avatarColor: '#B8582C',
    kitchenId: 'ZD-109283',
    city: '北京',
    bio: '老北京胡同烟火与空气炸锅懒人菜，冬天烤栗子、夏天喝绿豆汤，认真过生活。',
    tags: ['IP: 北京', '空气炸锅料理', '胡同老饕'],
    coverImage: FOOD_IMAGES.roastedChestnuts,
    baseLikes: 680,
    followingCount: 31,
    baseFansCount: 620,
    showcaseItem: {
      title: '胡同风味选品',
      desc: '已开口迁西油栗与烘烤油纸',
      count: 3,
      priceRange: '¥19.8 起',
    },
  },
  苏苏烘焙: {
    name: '苏苏烘焙',
    avatarText: '苏',
    avatarBg: '#FDF0EA',
    avatarColor: '#A45D41',
    kitchenId: 'ZD-669104',
    city: '上海',
    bio: '低糖果塔和下午茶研发中，每周分享一份独家手作烘焙配方卡与烤箱温度记录。',
    tags: ['IP: 上海', '低糖下午茶', '配方主理人'],
    coverImage: FOOD_IMAGES.figTart,
    baseLikes: 820,
    followingCount: 42,
    baseFansCount: 890,
    showcaseItem: {
      title: '苏苏烘焙配方小铺',
      desc: '无花果挞详细配方卡与开心果酱',
      count: 8,
      priceRange: '¥6.9 起',
    },
  },
};

/**
 * 根据作者名称解析创作者主页完整资料
 */
export function resolveCreatorProfile(
  authorName: string,
  cityFallback = '掌饭小厨',
  userPosts: CommunityPost[] = []
): CreatorProfileData {
  const preset = PRESET_CREATOR_PROFILES[authorName];
  if (preset) {
    return preset;
  }

  // 动态生成非预设作者资料（保证不同作者资料独立）
  const charCodeSum = authorName
    .split('')
    .reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const numericId = 100000 + (charCodeSum % 900000);
  const city = userPosts[0]?.city || cityFallback || '本地';

  const bgPalette = ['#E8EFE3', '#FFF0E5', '#FDF0EA', '#F3EFEA', '#EEF2EB'];
  const colorPalette = ['#5B7350', '#D88246', '#A45D41', '#8C5D3B', '#4E6A4B'];
  const palIdx = charCodeSum % bgPalette.length;

  const coverOptions = [
    FOOD_IMAGES.contestBanner,
    FOOD_IMAGES.pearDrink,
    FOOD_IMAGES.bokchoyDish,
    FOOD_IMAGES.roastedChestnuts,
    FOOD_IMAGES.figTart,
  ];
  const coverImage = coverOptions[charCodeSum % coverOptions.length];

  return {
    name: authorName,
    avatarText: authorName.slice(0, 1),
    avatarBg: bgPalette[palIdx],
    avatarColor: colorPalette[palIdx],
    kitchenId: `ZD-${numericId}`,
    city,
    bio: `在「掌饭小厨」记录每日三餐烟火气，分享来自${city}的私房美食灵感。`,
    tags: [`IP: ${city}`, '美食爱好者', '生活记录官'],
    coverImage,
    baseLikes: 100 + (charCodeSum % 300),
    followingCount: 5 + (charCodeSum % 25),
    baseFansCount: 80 + (charCodeSum % 400),
  };
}
