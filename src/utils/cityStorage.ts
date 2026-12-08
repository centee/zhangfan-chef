import type { CityNode, PrefectureDivisionType } from '../types/kitchen';
import { findCityNode, findProvinceByCity } from '../data/chinaCitiesData';

export const SELECTED_CITY_STORAGE_KEY = 'zfc_selected_city_v1';
export const RECENT_CITIES_STORAGE_KEY = 'zfc_recent_cities_v1';
export const MAX_RECENT_CITIES = 5;

export interface StoredCitySelection {
  city: string;
  provinceName?: string;
}

export interface RecentCityItem {
  name: string;
  shortName: string;
  provinceName: string;
  divisionType: PrefectureDivisionType;
  initial: string;
}

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const probeKey = '__zfc_city_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSelectedCitySelection(
  defaultCity: string,
  defaultProvinceName?: string
): StoredCitySelection {
  const fallback: StoredCitySelection = {
    city: defaultCity,
    provinceName: defaultProvinceName,
  };

  const storage = getSafeLocalStorage();
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(SELECTED_CITY_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<StoredCitySelection> | null;
    if (!parsed || typeof parsed.city !== 'string') return fallback;

    const cleanCity = parsed.city.trim();
    if (!cleanCity) return fallback;

    const matchedNode = findCityNode(cleanCity);
    const resolvedProvince =
      typeof parsed.provinceName === 'string' && parsed.provinceName.trim()
        ? parsed.provinceName.trim()
        : matchedNode?.provinceName ?? findProvinceByCity(cleanCity)?.name;

    return {
      city: matchedNode ? matchedNode.shortName : cleanCity,
      provinceName: resolvedProvince,
    };
  } catch {
    return fallback;
  }
}

export function saveSelectedCitySelection(selection: StoredCitySelection): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;

  try {
    storage.setItem(
      SELECTED_CITY_STORAGE_KEY,
      JSON.stringify({
        city: selection.city.trim(),
        provinceName: selection.provinceName?.trim() || undefined,
      })
    );
  } catch {
    // Ignore storage write errors (quota / restricted mode)
  }
}

function isValidRecentCityItem(value: unknown): value is RecentCityItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<RecentCityItem>;
  return (
    typeof item.name === 'string' &&
    item.name.trim().length > 0 &&
    typeof item.shortName === 'string' &&
    item.shortName.trim().length > 0 &&
    typeof item.provinceName === 'string' &&
    item.provinceName.trim().length > 0 &&
    typeof item.divisionType === 'string' &&
    typeof item.initial === 'string'
  );
}

export function loadRecentCities(): RecentCityItem[] {
  const storage = getSafeLocalStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(RECENT_CITIES_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const valid: RecentCityItem[] = [];
    for (const entry of parsed) {
      if (!isValidRecentCityItem(entry)) continue;
      const key = `${entry.provinceName}::${entry.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      valid.push(entry);
      if (valid.length >= MAX_RECENT_CITIES) break;
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveRecentCities(items: RecentCityItem[]): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;

  try {
    storage.setItem(
      RECENT_CITIES_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_RECENT_CITIES))
    );
  } catch {
    // Ignore storage write errors
  }
}

export function recordRecentCity(
  current: RecentCityItem[],
  cityNode: CityNode,
  maxCount = MAX_RECENT_CITIES
): RecentCityItem[] {
  const nextItem: RecentCityItem = {
    name: cityNode.name,
    shortName: cityNode.shortName,
    provinceName: cityNode.provinceName,
    divisionType: cityNode.divisionType,
    initial: cityNode.initial,
  };

  const nextKey = `${nextItem.provinceName}::${nextItem.name}`;
  const deduped = current.filter(
    (item) => `${item.provinceName}::${item.name}` !== nextKey
  );
  const nextList = [nextItem, ...deduped].slice(0, maxCount);
  saveRecentCities(nextList);
  return nextList;
}
