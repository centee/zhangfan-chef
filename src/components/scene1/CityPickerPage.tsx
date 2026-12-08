import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  ALL_CHINA_CITIES,
  CHINA_PROVINCE_GROUPS,
  findProvinceByCity,
  searchChinaCities,
} from '../../data/chinaCitiesData';
import type { CityNode } from '../../types/kitchen';
import type { RecentCityItem } from '../../utils/cityStorage';

interface CityPickerPageProps {
  currentCity: string;
  currentProvinceName?: string;
  recentCities: RecentCityItem[];
  onSelectCity: (cityNode: CityNode) => void;
  onCancel: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

type BrowseMode = 'province' | 'pinyin';

export const CityPickerPage: React.FC<CityPickerPageProps> = ({
  currentCity,
  currentProvinceName,
  recentCities,
  onSelectCity,
  onCancel,
}) => {
  const [query, setQuery] = useState('');
  const [browseMode, setBrowseMode] = useState<BrowseMode>('province');
  const [activeLetter, setActiveLetter] = useState<string | null>(null);

  const resolvedCurrentProvince = useMemo(() => {
    if (currentProvinceName) return currentProvinceName;
    return findProvinceByCity(currentCity)?.name;
  }, [currentCity, currentProvinceName]);

  const [expandedProvinceName, setExpandedProvinceName] = useState<string | null>(() => {
    const group =
      CHINA_PROVINCE_GROUPS.find((g) => g.name === resolvedCurrentProvince) ??
      findProvinceByCity(currentCity);
    if (!group || group.directSelectable) return null;
    return group.name;
  });

  const listScrollRef = useRef<HTMLDivElement | null>(null);

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return searchChinaCities(trimmedQuery);
  }, [trimmedQuery]);

  // 按实际城市拼音首字母分组 A–Z（不使用汉字首字或简单截取）
  const pinyinGroups = useMemo(() => {
    const map = new Map<string, CityNode[]>();
    for (const letter of ALPHABET) {
      map.set(letter, []);
    }
    for (const city of ALL_CHINA_CITIES) {
      const key = city.initial.toUpperCase();
      const list = map.get(key);
      if (list) {
        list.push(city);
      }
    }
    for (const [, list] of map) {
      list.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    }
    return map;
  }, []);

  const isCitySelected = (city: Pick<CityNode, 'name' | 'shortName' | 'provinceName'>) => {
    const nameMatched = city.shortName === currentCity || city.name === currentCity;
    if (!nameMatched) return false;
    if (!resolvedCurrentProvince) return true;
    return city.provinceName === resolvedCurrentProvince;
  };

  const handleSelectRecent = (recent: RecentCityItem) => {
    const matched =
      ALL_CHINA_CITIES.find(
        (c) => c.provinceName === recent.provinceName && c.name === recent.name
      ) ?? {
        name: recent.name,
        shortName: recent.shortName,
        initial: recent.initial,
        divisionType: recent.divisionType,
        provinceName: recent.provinceName,
      };
    onSelectCity(matched);
  };

  const handleJumpToLetter = (letter: string) => {
    const cities = pinyinGroups.get(letter);
    if (!cities || cities.length === 0) return;

    setActiveLetter(letter);
    if (isSearching) {
      setQuery('');
    }
    setBrowseMode('pinyin');

    const scrollToTarget = () => {
      const section = document.getElementById(`city-letter-${letter}`);
      const container = listScrollRef.current;
      if (section && container) {
        const containerRect = container.getBoundingClientRect();
        const sectionRect = section.getBoundingClientRect();
        const targetTop = container.scrollTop + (sectionRect.top - containerRect.top) - 8;
        container.scrollTop = Math.max(0, targetTop);
      }
    };

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(scrollToTarget);
    });
  };

  const handleSwitchBrowseMode = (mode: BrowseMode) => {
    setBrowseMode(mode);
    setActiveLetter(null);
    if (listScrollRef.current) {
      listScrollRef.current.scrollTop = 0;
    }
  };

  return (
    <div
      className="h-full flex flex-col overflow-hidden bg-[#FAFAF6]"
      role="region"
      aria-label="选择城市"
    >
      {/* 顶部栏：返回 + 标题 + 当前城市 + 搜索输入框 */}
      <header className="shrink-0 bg-[#FAFAF6] px-4 pt-2 pb-3 border-b border-[#E8EFE3] space-y-2.5 z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onCancel}
              aria-label="返回"
              className="min-w-[44px] min-h-[44px] -ml-1.5 rounded-full hover:bg-[#E8EFE3]/80 text-[#42483F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-[17px] font-bold text-[#42483F] truncate">选择城市</h1>
          </div>

          <div className="text-right min-w-0 shrink-0">
            <div className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#5B7350] whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 text-[#E99A68] shrink-0" />
              <span>当前：{currentCity}</span>
            </div>
            {resolvedCurrentProvince && resolvedCurrentProvince !== currentCity && (
              <div className="text-[10.5px] text-[#8A9185] truncate max-w-[140px]">
                {resolvedCurrentProvince}
              </div>
            )}
          </div>
        </div>

        {/* 搜索输入框 */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#8A9185] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索城市、自治州或省级行政区（如：吉林、台北、乌鲁木齐）"
            aria-label="搜索城市或省份"
            className="w-full bg-white border border-[#E8EFE3] focus:border-[#91A982] rounded-2xl pl-9 pr-10 py-2 text-[13px] text-[#42483F] placeholder:text-[#8A9185] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
              className="w-7 h-7 rounded-full hover:bg-[#E8EFE3] text-[#687063] flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 浏览方式切换（搜索状态下隐藏，聚焦搜索结果） */}
        {!isSearching && (
          <div
            className="grid grid-cols-2 gap-1 p-1 bg-[#E8EFE3]/70 rounded-xl"
            role="tablist"
            aria-label="城市浏览方式"
          >
            <button
              type="button"
              role="tab"
              aria-selected={browseMode === 'province'}
              onClick={() => handleSwitchBrowseMode('province')}
              className={`py-1.5 rounded-lg text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                browseMode === 'province'
                  ? 'bg-white text-[#42483F] shadow-2xs'
                  : 'text-[#687063] hover:text-[#42483F]'
              }`}
            >
              按省份浏览（34 省级）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={browseMode === 'pinyin'}
              onClick={() => handleSwitchBrowseMode('pinyin')}
              className={`py-1.5 rounded-lg text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                browseMode === 'pinyin'
                  ? 'bg-white text-[#42483F] shadow-2xs'
                  : 'text-[#687063] hover:text-[#42483F]'
              }`}
            >
              按拼音 A–Z 浏览
            </button>
          </div>
        )}
      </header>

      {/* 主体：左侧可滚动列表 + 右侧不遮挡的 A-Z 拼音索引栏 */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <div
          ref={listScrollRef}
          className="flex-1 min-w-0 overflow-y-auto no-scrollbar px-4 pt-3 pb-8 space-y-4"
        >
          {/* 最近选择区域（最多 5 个，紧凑展示，仅在非搜索时置顶） */}
          {!isSearching && recentCities.length > 0 && (
            <section aria-label="最近选择" className="space-y-2">
              <div className="flex items-center justify-between text-[12px] text-[#7A8375]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#42483F]">
                  <Clock className="w-3.5 h-3.5 text-[#E99A68]" />
                  <span>最近选择</span>
                </span>
                <span className="tabular-nums text-[11px]">{recentCities.length}/5</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {recentCities.map((item) => {
                  const selected = isCitySelected(item);
                  return (
                    <button
                      key={`${item.provinceName}::${item.name}`}
                      type="button"
                      onClick={() => handleSelectRecent(item)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[12px] font-medium border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        selected
                          ? 'bg-[#E8EFE3] border-[#91A982] text-[#42483F] font-semibold'
                          : 'bg-white border-[#E8EFE3] text-[#42483F] hover:border-[#91A982]/60'
                      }`}
                    >
                      <span>{item.shortName}</span>
                      {item.provinceName !== item.name && (
                        <span className="text-[10.5px] text-[#8A9185]">
                          {item.provinceName.replace(/(省|市|自治区|特别行政区)$/, '')}
                        </span>
                      )}
                      {selected && <Check className="w-3 h-3 text-[#5B7350]" />}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 方式 B：搜索结果 */}
          {isSearching ? (
            <section aria-label="城市搜索结果" className="space-y-2.5">
              <div className="flex items-center justify-between text-[12px] text-[#7A8375]">
                <span>搜索「{trimmedQuery}」</span>
                <span className="tabular-nums">共 {searchResults.length} 条结果</span>
              </div>

              {searchResults.length === 0 ? (
                <div className="bg-white rounded-[20px] p-6 border border-[#E8EFE3] text-center space-y-2.5">
                  <p className="text-[13.5px] font-semibold text-[#42483F]">
                    未找到「{trimmedQuery}」匹配的城市或行政区
                  </p>
                  <p className="text-[12px] text-[#8A9185] leading-relaxed">
                    请检查行政区名称是否完整（如输入「河北」查看河北省下属城市，或「吉林市」查看吉林省吉林市）。
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="px-4 py-2 rounded-full bg-[#E8EFE3] hover:bg-[#dce7d5] text-[#42483F] text-[12.5px] font-semibold cursor-pointer"
                  >
                    清空搜索
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-[20px] border border-[#E8EFE3] divide-y divide-[#F0F4EC] overflow-hidden">
                  {searchResults.map((res) => {
                    const selected = isCitySelected(res.city);
                    return (
                      <button
                        key={`${res.provinceName}::${res.city.name}`}
                        type="button"
                        onClick={() => onSelectCity(res.city)}
                        className={`w-full min-h-[54px] px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          selected ? 'bg-[#E8EFE3]/75' : 'hover:bg-[#FAFAF6]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-bold text-[#42483F] truncate">
                              {res.city.name}
                            </span>
                            {selected && (
                              <span className="text-[11px] font-semibold text-[#5B7350] shrink-0">
                                当前已选
                              </span>
                            )}
                          </div>
                          <div className="text-[11.5px] text-[#7A8375] mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <span className="text-[#5B7350] font-medium">{res.provinceName}</span>
                            <span aria-hidden="true">·</span>
                            <span>{res.city.divisionType}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {res.matchSource === 'city' ? '匹配城市名称' : '属于该省级行政区'}
                            </span>
                          </div>
                        </div>

                        {selected ? (
                          <Check className="w-4.5 h-4.5 text-[#5B7350] shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[#B4BCA9] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          ) : browseMode === 'province' ? (
            /* 方式 A：按 34 个省级行政区浏览 */
            <section aria-label="按省级行政区浏览" className="space-y-2.5">
              <div className="flex items-center justify-between text-[12px] text-[#7A8375]">
                <span>全国 34 个省级行政区</span>
                <span>直辖市与特区可直接选择</span>
              </div>

              <div className="space-y-2">
                {CHINA_PROVINCE_GROUPS.map((group) => {
                  const isDirect = Boolean(group.directSelectable);
                  const directCity = group.cities[0];
                  const isDirectSelected = isDirect && directCity ? isCitySelected(directCity) : false;
                  const isExpanded = !isDirect && expandedProvinceName === group.name;
                  const containsCurrentCity =
                    !isDirect &&
                    group.cities.some((c) => isCitySelected(c));

                  if (isDirect && directCity) {
                    return (
                      <div
                        key={group.name}
                        className={`rounded-[18px] border overflow-hidden transition-colors ${
                          isDirectSelected
                            ? 'bg-[#E8EFE3]/85 border-[#91A982]'
                            : 'bg-white border-[#E8EFE3]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectCity(directCity)}
                          className="w-full min-h-[52px] px-3.5 py-2.5 text-left flex items-center justify-between gap-2 cursor-pointer hover:bg-[#FAFAF6]/70"
                        >
                          <div className="min-w-0 flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-lg bg-[#F7EFE8] text-[#A45D41] text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                              {group.initial}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[14px] font-bold text-[#42483F] truncate">
                                {group.name}
                              </div>
                              <div className="text-[11px] text-[#8A9185] mt-0.5">
                                {group.divisionType} · 直接选择
                              </div>
                            </div>
                          </div>

                          {isDirectSelected ? (
                            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#5B7350] shrink-0">
                              <Check className="w-4 h-4" />
                              <span>已选</span>
                            </span>
                          ) : (
                            <span className="text-[12px] font-medium text-[#5B7350] shrink-0">
                              选择
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={group.name}
                      className={`rounded-[18px] border overflow-hidden transition-colors ${
                        containsCurrentCity
                          ? 'bg-white border-[#91A982]/65'
                          : 'bg-white border-[#E8EFE3]'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedProvinceName((curr) =>
                            curr === group.name ? null : group.name
                          )
                        }
                        className="w-full min-h-[52px] px-3.5 py-2.5 text-left flex items-center justify-between gap-2 cursor-pointer hover:bg-[#FAFAF6]"
                      >
                        <div className="min-w-0 flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-[#E8EFE3] text-[#5B7350] text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {group.initial}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[14px] font-bold text-[#42483F] truncate">
                                {group.name}
                              </span>
                              {containsCurrentCity && (
                                <span className="text-[11px] font-semibold text-[#5B7350] shrink-0">
                                  当前所在
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#8A9185] mt-0.5 tabular-nums">
                              {group.divisionType} · {group.cities.length} 个下属行政区
                            </div>
                          </div>
                        </div>

                        {isExpanded ? (
                          <ChevronDown className="w-4.5 h-4.5 text-[#5B7350] shrink-0" />
                        ) : (
                          <ChevronRight className="w-4.5 h-4.5 text-[#8A9185] shrink-0" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#E8EFE3] bg-[#FAFAF6]/75 px-3 py-2.5">
                          <div className="grid grid-cols-2 gap-1.5">
                            {group.cities.map((city) => {
                              const selected = isCitySelected(city);
                              return (
                                <button
                                  key={`${group.name}::${city.name}`}
                                  type="button"
                                  onClick={() => onSelectCity(city)}
                                  className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-[#E8EFE3] border-[#91A982] text-[#42483F]'
                                      : 'bg-white border-[#E8EFE3] hover:border-[#91A982]/60 text-[#42483F]'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-[12.5px] font-semibold truncate">
                                      {city.name}
                                    </div>
                                    <div className="text-[10.5px] text-[#8A9185] truncate">
                                      {city.divisionType}
                                    </div>
                                  </div>
                                  {selected && (
                                    <Check className="w-3.5 h-3.5 text-[#5B7350] shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            /* 按拼音 A–Z 浏览全部城市 */
            <section aria-label="按拼音浏览城市" className="space-y-3">
              <div className="flex items-center justify-between text-[12px] text-[#7A8375]">
                <span>全国城市拼音首字母索引</span>
                <span className="tabular-nums">共 {ALL_CHINA_CITIES.length} 个行政区</span>
              </div>

              {ALPHABET.map((letter) => {
                const cities = pinyinGroups.get(letter) ?? [];
                if (cities.length === 0) return null;
                return (
                  <div key={letter} id={`city-letter-${letter}`} className="space-y-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[13px] font-bold text-[#5B7350] tabular-nums">
                        {letter}
                      </span>
                      <span className="text-[11px] text-[#8A9185] tabular-nums">
                        {cities.length} 个
                      </span>
                    </div>

                    <div className="bg-white rounded-[18px] border border-[#E8EFE3] divide-y divide-[#F0F4EC] overflow-hidden">
                      {cities.map((city) => {
                        const selected = isCitySelected(city);
                        return (
                          <button
                            key={`${city.provinceName}::${city.name}`}
                            type="button"
                            onClick={() => onSelectCity(city)}
                            className={`w-full min-h-[48px] px-3.5 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              selected ? 'bg-[#E8EFE3]/80' : 'hover:bg-[#FAFAF6]'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[13.5px] font-bold text-[#42483F] truncate">
                                {city.name}
                              </div>
                              <div className="text-[11px] text-[#8A9185] mt-0.5 truncate">
                                {city.provinceName} · {city.divisionType}
                              </div>
                            </div>
                            {selected && (
                              <Check className="w-4 h-4 text-[#5B7350] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>

        {/* 右侧独立 A–Z 拼音索引条（独立 flex 列，不遮挡城市列表） */}
        <nav
          aria-label="A到Z拼音快速索引"
          className="shrink-0 w-7 py-2 pr-1 flex flex-col items-center justify-between overflow-y-auto no-scrollbar bg-[#FAFAF6] border-l border-[#E8EFE3]/60 select-none"
        >
          {ALPHABET.map((letter) => {
            const hasCities = (pinyinGroups.get(letter)?.length ?? 0) > 0;
            const isActive = browseMode === 'pinyin' && activeLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={!hasCities}
                onClick={() => handleJumpToLetter(letter)}
                aria-label={`定位到首字母 ${letter}`}
                className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center transition-colors shrink-0 ${
                  !hasCities
                    ? 'text-[#C8D0C3] opacity-45 cursor-not-allowed'
                    : isActive
                      ? 'bg-[#91A982] text-white cursor-pointer'
                      : 'text-[#5C6657] hover:bg-[#E8EFE3] cursor-pointer'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
