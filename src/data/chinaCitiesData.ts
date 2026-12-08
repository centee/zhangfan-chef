import type {
  CityNode,
  PrefectureDivisionType,
  ProvinceCityGroup,
  ProvincialDivisionType,
} from '../types/kitchen';

type RawCityTuple = [
  name: string,
  initial: string,
  divisionType: PrefectureDivisionType,
  customShortName?: string,
];

interface RawProvinceDef {
  name: string;
  shortName: string;
  initial: string;
  divisionType: ProvincialDivisionType;
  directSelectable?: boolean;
  cities: RawCityTuple[];
}

function deriveShortName(name: string, divisionType: PrefectureDivisionType): string {
  if (divisionType === '特别行政区') {
    return name.replace(/特别行政区$/, '');
  }
  if (divisionType === '直辖市') {
    return name.replace(/市$/, '');
  }
  if (divisionType === '地级市' || divisionType === '省辖市' || divisionType === '县级市' || divisionType === '市') {
    return name.replace(/市$/, '');
  }
  return name;
}

function buildGroup(def: RawProvinceDef): ProvinceCityGroup {
  return {
    name: def.name,
    shortName: def.shortName,
    initial: def.initial,
    divisionType: def.divisionType,
    directSelectable: def.directSelectable,
    cities: def.cities.map(([cityName, initial, divisionType, customShortName]) => ({
      name: cityName,
      shortName: customShortName ?? deriveShortName(cityName, divisionType),
      initial,
      divisionType,
      provinceName: def.name,
      isDirectSelection: Boolean(def.directSelectable),
    })),
  };
}

const RAW_PROVINCE_DEFS: RawProvinceDef[] = [
  {
    name: '安徽省',
    shortName: '安徽',
    initial: 'A',
    divisionType: '省',
    cities: [
      ['合肥市', 'H', '地级市'],
      ['芜湖市', 'W', '地级市'],
      ['蚌埠市', 'B', '地级市'],
      ['淮南市', 'H', '地级市'],
      ['马鞍山市', 'M', '地级市'],
      ['淮北市', 'H', '地级市'],
      ['铜陵市', 'T', '地级市'],
      ['安庆市', 'A', '地级市'],
      ['黄山市', 'H', '地级市'],
      ['滁州市', 'C', '地级市'],
      ['阜阳市', 'F', '地级市'],
      ['宿州市', 'S', '地级市'],
      ['六安市', 'L', '地级市'],
      ['亳州市', 'B', '地级市'],
      ['池州市', 'C', '地级市'],
      ['宣城市', 'X', '地级市'],
    ],
  },
  {
    name: '澳门特别行政区',
    shortName: '澳门',
    initial: 'A',
    divisionType: '特别行政区',
    directSelectable: true,
    cities: [['澳门特别行政区', 'A', '特别行政区', '澳门']],
  },
  {
    name: '北京市',
    shortName: '北京',
    initial: 'B',
    divisionType: '直辖市',
    directSelectable: true,
    cities: [['北京市', 'B', '直辖市', '北京']],
  },
  {
    name: '重庆市',
    shortName: '重庆',
    initial: 'C',
    divisionType: '直辖市',
    directSelectable: true,
    cities: [['重庆市', 'C', '直辖市', '重庆']],
  },
  {
    name: '福建省',
    shortName: '福建',
    initial: 'F',
    divisionType: '省',
    cities: [
      ['福州市', 'F', '地级市'],
      ['厦门市', 'X', '地级市'],
      ['莆田市', 'P', '地级市'],
      ['三明市', 'S', '地级市'],
      ['泉州市', 'Q', '地级市'],
      ['漳州市', 'Z', '地级市'],
      ['南平市', 'N', '地级市'],
      ['龙岩市', 'L', '地级市'],
      ['宁德市', 'N', '地级市'],
    ],
  },
  {
    name: '甘肃省',
    shortName: '甘肃',
    initial: 'G',
    divisionType: '省',
    cities: [
      ['兰州市', 'L', '地级市'],
      ['嘉峪关市', 'J', '地级市'],
      ['金昌市', 'J', '地级市'],
      ['白银市', 'B', '地级市'],
      ['天水市', 'T', '地级市'],
      ['武威市', 'W', '地级市'],
      ['张掖市', 'Z', '地级市'],
      ['平凉市', 'P', '地级市'],
      ['酒泉市', 'J', '地级市'],
      ['庆阳市', 'Q', '地级市'],
      ['定西市', 'D', '地级市'],
      ['陇南市', 'L', '地级市'],
      ['临夏回族自治州', 'L', '自治州', '临夏州'],
      ['甘南藏族自治州', 'G', '自治州', '甘南州'],
    ],
  },
  {
    name: '广东省',
    shortName: '广东',
    initial: 'G',
    divisionType: '省',
    cities: [
      ['广州市', 'G', '地级市'],
      ['韶关市', 'S', '地级市'],
      ['深圳市', 'S', '地级市'],
      ['珠海市', 'Z', '地级市'],
      ['汕头市', 'S', '地级市'],
      ['佛山市', 'F', '地级市'],
      ['江门市', 'J', '地级市'],
      ['湛江市', 'Z', '地级市'],
      ['茂名市', 'M', '地级市'],
      ['肇庆市', 'Z', '地级市'],
      ['惠州市', 'H', '地级市'],
      ['梅州市', 'M', '地级市'],
      ['汕尾市', 'S', '地级市'],
      ['河源市', 'H', '地级市'],
      ['阳江市', 'Y', '地级市'],
      ['清远市', 'Q', '地级市'],
      ['东莞市', 'D', '地级市'],
      ['中山市', 'Z', '地级市'],
      ['潮州市', 'C', '地级市'],
      ['揭阳市', 'J', '地级市'],
      ['云浮市', 'Y', '地级市'],
    ],
  },
  {
    name: '广西壮族自治区',
    shortName: '广西',
    initial: 'G',
    divisionType: '自治区',
    cities: [
      ['南宁市', 'N', '地级市'],
      ['柳州市', 'L', '地级市'],
      ['桂林市', 'G', '地级市'],
      ['梧州市', 'W', '地级市'],
      ['北海市', 'B', '地级市'],
      ['防城港市', 'F', '地级市'],
      ['钦州市', 'Q', '地级市'],
      ['贵港市', 'G', '地级市'],
      ['玉林市', 'Y', '地级市'],
      ['百色市', 'B', '地级市'],
      ['贺州市', 'H', '地级市'],
      ['河池市', 'H', '地级市'],
      ['来宾市', 'L', '地级市'],
      ['崇左市', 'C', '地级市'],
    ],
  },
  {
    name: '贵州省',
    shortName: '贵州',
    initial: 'G',
    divisionType: '省',
    cities: [
      ['贵阳市', 'G', '地级市'],
      ['六盘水市', 'L', '地级市'],
      ['遵义市', 'Z', '地级市'],
      ['安顺市', 'A', '地级市'],
      ['毕节市', 'B', '地级市'],
      ['铜仁市', 'T', '地级市'],
      ['黔西南布依族苗族自治州', 'Q', '自治州', '黔西南州'],
      ['黔东南苗族侗族自治州', 'Q', '自治州', '黔东南州'],
      ['黔南布依族苗族自治州', 'Q', '自治州', '黔南州'],
    ],
  },
  {
    name: '海南省',
    shortName: '海南',
    initial: 'H',
    divisionType: '省',
    cities: [
      ['海口市', 'H', '地级市'],
      ['三亚市', 'S', '地级市'],
      ['三沙市', 'S', '地级市'],
      ['儋州市', 'D', '地级市'],
      ['五指山市', 'W', '县级市'],
      ['琼海市', 'Q', '县级市'],
      ['文昌市', 'W', '县级市'],
      ['万宁市', 'W', '县级市'],
      ['东方市', 'D', '县级市'],
    ],
  },
  {
    name: '河北省',
    shortName: '河北',
    initial: 'H',
    divisionType: '省',
    cities: [
      ['石家庄市', 'S', '地级市'],
      ['唐山市', 'T', '地级市'],
      ['秦皇岛市', 'Q', '地级市'],
      ['邯郸市', 'H', '地级市'],
      ['邢台市', 'X', '地级市'],
      ['保定市', 'B', '地级市'],
      ['张家口市', 'Z', '地级市'],
      ['承德市', 'C', '地级市'],
      ['沧州市', 'C', '地级市'],
      ['廊坊市', 'L', '地级市'],
      ['衡水市', 'H', '地级市'],
    ],
  },
  {
    name: '河南省',
    shortName: '河南',
    initial: 'H',
    divisionType: '省',
    cities: [
      ['郑州市', 'Z', '地级市'],
      ['开封市', 'K', '地级市'],
      ['洛阳市', 'L', '地级市'],
      ['平顶山市', 'P', '地级市'],
      ['安阳市', 'A', '地级市'],
      ['鹤壁市', 'H', '地级市'],
      ['新乡市', 'X', '地级市'],
      ['焦作市', 'J', '地级市'],
      ['濮阳市', 'P', '地级市'],
      ['许昌市', 'X', '地级市'],
      ['漯河市', 'L', '地级市'],
      ['三门峡市', 'S', '地级市'],
      ['南阳市', 'N', '地级市'],
      ['商丘市', 'S', '地级市'],
      ['信阳市', 'X', '地级市'],
      ['周口市', 'Z', '地级市'],
      ['驻马店市', 'Z', '地级市'],
      ['济源市', 'J', '县级市'],
    ],
  },
  {
    name: '黑龙江省',
    shortName: '黑龙江',
    initial: 'H',
    divisionType: '省',
    cities: [
      ['哈尔滨市', 'H', '地级市'],
      ['齐齐哈尔市', 'Q', '地级市'],
      ['鸡西市', 'J', '地级市'],
      ['鹤岗市', 'H', '地级市'],
      ['双鸭山市', 'S', '地级市'],
      ['大庆市', 'D', '地级市'],
      ['伊春市', 'Y', '地级市'],
      ['佳木斯市', 'J', '地级市'],
      ['七台河市', 'Q', '地级市'],
      ['牡丹江市', 'M', '地级市'],
      ['黑河市', 'H', '地级市'],
      ['绥化市', 'S', '地级市'],
      ['大兴安岭地区', 'D', '地区', '大兴安岭'],
    ],
  },
  {
    name: '湖北省',
    shortName: '湖北',
    initial: 'H',
    divisionType: '省',
    cities: [
      ['武汉市', 'W', '地级市'],
      ['黄石市', 'H', '地级市'],
      ['十堰市', 'S', '地级市'],
      ['宜昌市', 'Y', '地级市'],
      ['襄阳市', 'X', '地级市'],
      ['鄂州市', 'E', '地级市'],
      ['荆门市', 'J', '地级市'],
      ['孝感市', 'X', '地级市'],
      ['荆州市', 'J', '地级市'],
      ['黄冈市', 'H', '地级市'],
      ['咸宁市', 'X', '地级市'],
      ['随州市', 'S', '地级市'],
      ['恩施土家族苗族自治州', 'E', '自治州', '恩施州'],
      ['仙桃市', 'X', '县级市'],
      ['潜江市', 'Q', '县级市'],
      ['天门市', 'T', '县级市'],
    ],
  },
  {
    name: '湖南省',
    shortName: '湖南',
    initial: 'H',
    divisionType: '省',
    cities: [
      ['长沙市', 'C', '地级市'],
      ['株洲市', 'Z', '地级市'],
      ['湘潭市', 'X', '地级市'],
      ['衡阳市', 'H', '地级市'],
      ['邵阳市', 'S', '地级市'],
      ['岳阳市', 'Y', '地级市'],
      ['常德市', 'C', '地级市'],
      ['张家界市', 'Z', '地级市'],
      ['益阳市', 'Y', '地级市'],
      ['郴州市', 'C', '地级市'],
      ['永州市', 'Y', '地级市'],
      ['怀化市', 'H', '地级市'],
      ['娄底市', 'L', '地级市'],
      ['湘西土家族苗族自治州', 'X', '自治州', '湘西州'],
    ],
  },
  {
    name: '吉林省',
    shortName: '吉林',
    initial: 'J',
    divisionType: '省',
    cities: [
      ['长春市', 'C', '地级市'],
      ['吉林市', 'J', '地级市'],
      ['四平市', 'S', '地级市'],
      ['辽源市', 'L', '地级市'],
      ['通化市', 'T', '地级市'],
      ['白山市', 'B', '地级市'],
      ['松原市', 'S', '地级市'],
      ['白城市', 'B', '地级市'],
      ['延边朝鲜族自治州', 'Y', '自治州', '延边州'],
    ],
  },
  {
    name: '江苏省',
    shortName: '江苏',
    initial: 'J',
    divisionType: '省',
    cities: [
      ['南京市', 'N', '地级市'],
      ['无锡市', 'W', '地级市'],
      ['徐州市', 'X', '地级市'],
      ['常州市', 'C', '地级市'],
      ['苏州市', 'S', '地级市'],
      ['南通市', 'N', '地级市'],
      ['连云港市', 'L', '地级市'],
      ['淮安市', 'H', '地级市'],
      ['盐城市', 'Y', '地级市'],
      ['扬州市', 'Y', '地级市'],
      ['镇江市', 'Z', '地级市'],
      ['泰州市', 'T', '地级市'],
      ['宿迁市', 'S', '地级市'],
    ],
  },
  {
    name: '江西省',
    shortName: '江西',
    initial: 'J',
    divisionType: '省',
    cities: [
      ['南昌市', 'N', '地级市'],
      ['景德镇市', 'J', '地级市'],
      ['萍乡市', 'P', '地级市'],
      ['九江市', 'J', '地级市'],
      ['新余市', 'X', '地级市'],
      ['鹰潭市', 'Y', '地级市'],
      ['赣州市', 'G', '地级市'],
      ['吉安市', 'J', '地级市'],
      ['宜春市', 'Y', '地级市'],
      ['抚州市', 'F', '地级市'],
      ['上饶市', 'S', '地级市'],
    ],
  },
  {
    name: '辽宁省',
    shortName: '辽宁',
    initial: 'L',
    divisionType: '省',
    cities: [
      ['沈阳市', 'S', '地级市'],
      ['大连市', 'D', '地级市'],
      ['鞍山市', 'A', '地级市'],
      ['抚顺市', 'F', '地级市'],
      ['本溪市', 'B', '地级市'],
      ['丹东市', 'D', '地级市'],
      ['锦州市', 'J', '地级市'],
      ['营口市', 'Y', '地级市'],
      ['阜新市', 'F', '地级市'],
      ['辽阳市', 'L', '地级市'],
      ['盘锦市', 'P', '地级市'],
      ['铁岭市', 'T', '地级市'],
      ['朝阳市', 'C', '地级市'],
      ['葫芦岛市', 'H', '地级市'],
    ],
  },
  {
    name: '内蒙古自治区',
    shortName: '内蒙古',
    initial: 'N',
    divisionType: '自治区',
    cities: [
      ['呼和浩特市', 'H', '地级市'],
      ['包头市', 'B', '地级市'],
      ['乌海市', 'W', '地级市'],
      ['赤峰市', 'C', '地级市'],
      ['通辽市', 'T', '地级市'],
      ['鄂尔多斯市', 'E', '地级市'],
      ['呼伦贝尔市', 'H', '地级市'],
      ['巴彦淖尔市', 'B', '地级市'],
      ['乌兰察布市', 'W', '地级市'],
      ['兴安盟', 'X', '盟', '兴安盟'],
      ['锡林郭勒盟', 'X', '盟', '锡林郭勒盟'],
      ['阿拉善盟', 'A', '盟', '阿拉善盟'],
    ],
  },
  {
    name: '宁夏回族自治区',
    shortName: '宁夏',
    initial: 'N',
    divisionType: '自治区',
    cities: [
      ['银川市', 'Y', '地级市'],
      ['石嘴山市', 'S', '地级市'],
      ['吴忠市', 'W', '地级市'],
      ['固原市', 'G', '地级市'],
      ['中卫市', 'Z', '地级市'],
    ],
  },
  {
    name: '青海省',
    shortName: '青海',
    initial: 'Q',
    divisionType: '省',
    cities: [
      ['西宁市', 'X', '地级市'],
      ['海东市', 'H', '地级市'],
      ['海北藏族自治州', 'H', '自治州', '海北州'],
      ['黄南藏族自治州', 'H', '自治州', '黄南州'],
      ['海南藏族自治州', 'H', '自治州', '海南州'],
      ['果洛藏族自治州', 'G', '自治州', '果洛州'],
      ['玉树藏族自治州', 'Y', '自治州', '玉树州'],
      ['海西蒙古族藏族自治州', 'H', '自治州', '海西州'],
    ],
  },
  {
    name: '山东省',
    shortName: '山东',
    initial: 'S',
    divisionType: '省',
    cities: [
      ['济南市', 'J', '地级市'],
      ['青岛市', 'Q', '地级市'],
      ['淄博市', 'Z', '地级市'],
      ['枣庄市', 'Z', '地级市'],
      ['东营市', 'D', '地级市'],
      ['烟台市', 'Y', '地级市'],
      ['潍坊市', 'W', '地级市'],
      ['济宁市', 'J', '地级市'],
      ['泰安市', 'T', '地级市'],
      ['威海市', 'W', '地级市'],
      ['日照市', 'R', '地级市'],
      ['临沂市', 'L', '地级市'],
      ['德州市', 'D', '地级市'],
      ['聊城市', 'L', '地级市'],
      ['滨州市', 'B', '地级市'],
      ['菏泽市', 'H', '地级市'],
    ],
  },
  {
    name: '山西省',
    shortName: '山西',
    initial: 'S',
    divisionType: '省',
    cities: [
      ['太原市', 'T', '地级市'],
      ['大同市', 'D', '地级市'],
      ['阳泉市', 'Y', '地级市'],
      ['长治市', 'C', '地级市'],
      ['晋城市', 'J', '地级市'],
      ['朔州市', 'S', '地级市'],
      ['晋中市', 'J', '地级市'],
      ['运城市', 'Y', '地级市'],
      ['忻州市', 'X', '地级市'],
      ['临汾市', 'L', '地级市'],
      ['吕梁市', 'L', '地级市'],
    ],
  },
  {
    name: '陕西省',
    shortName: '陕西',
    initial: 'S',
    divisionType: '省',
    cities: [
      ['西安市', 'X', '地级市'],
      ['铜川市', 'T', '地级市'],
      ['宝鸡市', 'B', '地级市'],
      ['咸阳市', 'X', '地级市'],
      ['渭南市', 'W', '地级市'],
      ['延安市', 'Y', '地级市'],
      ['汉中市', 'H', '地级市'],
      ['榆林市', 'Y', '地级市'],
      ['安康市', 'A', '地级市'],
      ['商洛市', 'S', '地级市'],
    ],
  },
  {
    name: '上海市',
    shortName: '上海',
    initial: 'S',
    divisionType: '直辖市',
    directSelectable: true,
    cities: [['上海市', 'S', '直辖市', '上海']],
  },
  {
    name: '四川省',
    shortName: '四川',
    initial: 'S',
    divisionType: '省',
    cities: [
      ['成都市', 'C', '地级市'],
      ['自贡市', 'Z', '地级市'],
      ['攀枝花市', 'P', '地级市'],
      ['泸州市', 'L', '地级市'],
      ['德阳市', 'D', '地级市'],
      ['绵阳市', 'M', '地级市'],
      ['广元市', 'G', '地级市'],
      ['遂宁市', 'S', '地级市'],
      ['内江市', 'N', '地级市'],
      ['乐山市', 'L', '地级市'],
      ['南充市', 'N', '地级市'],
      ['眉山市', 'M', '地级市'],
      ['宜宾市', 'Y', '地级市'],
      ['广安市', 'G', '地级市'],
      ['达州市', 'D', '地级市'],
      ['雅安市', 'Y', '地级市'],
      ['巴中市', 'B', '地级市'],
      ['资阳市', 'Z', '地级市'],
      ['阿坝藏族羌族自治州', 'A', '自治州', '阿坝州'],
      ['甘孜藏族自治州', 'G', '自治州', '甘孜州'],
      ['凉山彝族自治州', 'L', '自治州', '凉山州'],
    ],
  },
  {
    name: '台湾省',
    shortName: '台湾',
    initial: 'T',
    divisionType: '省',
    cities: [
      ['台北市', 'T', '市'],
      ['新北市', 'X', '市'],
      ['桃园市', 'T', '市'],
      ['台中市', 'T', '市'],
      ['台南市', 'T', '市'],
      ['高雄市', 'G', '市'],
      ['基隆市', 'J', '省辖市'],
      ['新竹市', 'X', '省辖市'],
      ['嘉义市', 'J', '省辖市'],
      ['新竹县', 'X', '县', '新竹县'],
      ['苗栗县', 'M', '县', '苗栗县'],
      ['彰化县', 'Z', '县', '彰化县'],
      ['南投县', 'N', '县', '南投县'],
      ['云林县', 'Y', '县', '云林县'],
      ['嘉义县', 'J', '县', '嘉义县'],
      ['屏东县', 'P', '县', '屏东县'],
      ['宜兰县', 'Y', '县', '宜兰县'],
      ['花莲县', 'H', '县', '花莲县'],
      ['台东县', 'T', '县', '台东县'],
      ['澎湖县', 'P', '县', '澎湖县'],
      ['金门县', 'J', '县', '金门县'],
      ['连江县', 'L', '县', '连江县'],
    ],
  },
  {
    name: '天津市',
    shortName: '天津',
    initial: 'T',
    divisionType: '直辖市',
    directSelectable: true,
    cities: [['天津市', 'T', '直辖市', '天津']],
  },
  {
    name: '西藏自治区',
    shortName: '西藏',
    initial: 'X',
    divisionType: '自治区',
    cities: [
      ['拉萨市', 'L', '地级市'],
      ['日喀则市', 'R', '地级市'],
      ['昌都市', 'C', '地级市'],
      ['林芝市', 'L', '地级市'],
      ['山南市', 'S', '地级市'],
      ['那曲市', 'N', '地级市'],
      ['阿里地区', 'A', '地区', '阿里地区'],
    ],
  },
  {
    name: '香港特别行政区',
    shortName: '香港',
    initial: 'X',
    divisionType: '特别行政区',
    directSelectable: true,
    cities: [['香港特别行政区', 'X', '特别行政区', '香港']],
  },
  {
    name: '新疆维吾尔自治区',
    shortName: '新疆',
    initial: 'X',
    divisionType: '自治区',
    cities: [
      ['乌鲁木齐市', 'W', '地级市'],
      ['克拉玛依市', 'K', '地级市'],
      ['吐鲁番市', 'T', '地级市'],
      ['哈密市', 'H', '地级市'],
      ['昌吉回族自治州', 'C', '自治州', '昌吉州'],
      ['博尔塔拉蒙古自治州', 'B', '自治州', '博州'],
      ['巴音郭楞蒙古自治州', 'B', '自治州', '巴州'],
      ['阿克苏地区', 'A', '地区', '阿克苏地区'],
      ['克孜勒苏柯尔克孜自治州', 'K', '自治州', '克州'],
      ['喀什地区', 'K', '地区', '喀什地区'],
      ['和田地区', 'H', '地区', '和田地区'],
      ['伊犁哈萨克自治州', 'Y', '自治州', '伊犁州'],
      ['塔城地区', 'T', '地区', '塔城地区'],
      ['阿勒泰地区', 'A', '地区', '阿勒泰地区'],
    ],
  },
  {
    name: '云南省',
    shortName: '云南',
    initial: 'Y',
    divisionType: '省',
    cities: [
      ['昆明市', 'K', '地级市'],
      ['曲靖市', 'Q', '地级市'],
      ['玉溪市', 'Y', '地级市'],
      ['保山市', 'B', '地级市'],
      ['昭通市', 'Z', '地级市'],
      ['丽江市', 'L', '地级市'],
      ['普洱市', 'P', '地级市'],
      ['临沧市', 'L', '地级市'],
      ['楚雄彝族自治州', 'C', '自治州', '楚雄州'],
      ['红河哈尼族彝族自治州', 'H', '自治州', '红河州'],
      ['文山壮族苗族自治州', 'W', '自治州', '文山州'],
      ['西双版纳傣族自治州', 'X', '自治州', '西双版纳'],
      ['大理白族自治州', 'D', '自治州', '大理州'],
      ['德宏傣族景颇族自治州', 'D', '自治州', '德宏州'],
      ['怒江傈僳族自治州', 'N', '自治州', '怒江州'],
      ['迪庆藏族自治州', 'D', '自治州', '迪庆州'],
    ],
  },
  {
    name: '浙江省',
    shortName: '浙江',
    initial: 'Z',
    divisionType: '省',
    cities: [
      ['杭州市', 'H', '地级市'],
      ['宁波市', 'N', '地级市'],
      ['温州市', 'W', '地级市'],
      ['嘉兴市', 'J', '地级市'],
      ['湖州市', 'H', '地级市'],
      ['绍兴市', 'S', '地级市'],
      ['金华市', 'J', '地级市'],
      ['衢州市', 'Q', '地级市'],
      ['舟山市', 'Z', '地级市'],
      ['台州市', 'T', '地级市'],
      ['丽水市', 'L', '地级市'],
    ],
  },
];

export const CHINA_PROVINCE_GROUPS: ProvinceCityGroup[] = RAW_PROVINCE_DEFS.map(buildGroup).sort(
  (a, b) => a.initial.localeCompare(b.initial) || a.name.localeCompare(b.name, 'zh-CN')
);

export const PROVINCE_INITIAL_LETTERS: string[] = Array.from(
  new Set(CHINA_PROVINCE_GROUPS.map((g) => g.initial))
).sort();

export const ALL_CHINA_CITIES: CityNode[] = CHINA_PROVINCE_GROUPS.flatMap((g) => g.cities);

export const POPULAR_CITY_NAMES: string[] = [
  '北京',
  '上海',
  '杭州',
  '成都',
  '广州',
  '深圳',
  '南京',
  '重庆',
  '西安',
  '台北',
  '香港',
  '澳门',
];

export interface CitySearchResult {
  city: CityNode;
  provinceName: string;
  provinceShortName: string;
  provinceDivisionType: ProvincialDivisionType;
  matchSource: 'city' | 'province';
}

export function findProvinceByCity(cityQuery: string): ProvinceCityGroup | undefined {
  const clean = cityQuery.trim();
  if (!clean) return undefined;
  return (
    CHINA_PROVINCE_GROUPS.find((g) =>
      g.cities.some((c) => c.name === clean || c.shortName === clean)
    ) ??
    CHINA_PROVINCE_GROUPS.find((g) => g.name === clean || g.shortName === clean)
  );
}

export function findCityNode(cityQuery: string): CityNode | undefined {
  const clean = cityQuery.trim();
  if (!clean) return undefined;
  return ALL_CHINA_CITIES.find((c) => c.name === clean || c.shortName === clean);
}

export function searchChinaCities(query: string): CitySearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const exactCityMatches: CitySearchResult[] = [];
  const partialCityMatches: CitySearchResult[] = [];
  const provinceOnlyMatches: CitySearchResult[] = [];

  for (const group of CHINA_PROVINCE_GROUPS) {
    const provinceMatched =
      group.name.toLowerCase().includes(q) ||
      group.shortName.toLowerCase().includes(q) ||
      group.initial.toLowerCase() === q;

    for (const city of group.cities) {
      const lowerName = city.name.toLowerCase();
      const lowerShort = city.shortName.toLowerCase();
      const cityExact = lowerName === q || lowerShort === q;
      const cityMatched =
        cityExact ||
        lowerName.includes(q) ||
        lowerShort.includes(q) ||
        city.initial.toLowerCase() === q;

      if (cityMatched) {
        const entry: CitySearchResult = {
          city,
          provinceName: group.name,
          provinceShortName: group.shortName,
          provinceDivisionType: group.divisionType,
          matchSource: 'city',
        };
        if (cityExact) {
          exactCityMatches.push(entry);
        } else {
          partialCityMatches.push(entry);
        }
      } else if (provinceMatched) {
        provinceOnlyMatches.push({
          city,
          provinceName: group.name,
          provinceShortName: group.shortName,
          provinceDivisionType: group.divisionType,
          matchSource: 'province',
        });
      }
    }
  }

  return [...exactCityMatches, ...partialCityMatches, ...provinceOnlyMatches];
}
