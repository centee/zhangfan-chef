import type { ChatMessage, ChatSession } from '../types/kitchen';

export const CHAT_SESSIONS_STORAGE_KEY = 'zfc_ai_chat_sessions_v1';

export const DEFAULT_CHAT_WELCOME_CONTENT =
  '你好呀，我是掌饭小厨 AI 助手！无论是想找秋日快手菜、心情搭配食谱，还是食材替换小窍门，随时问我哦～（当前对话由前端规则引擎模拟生成）';

export function createWelcomeMessage(now = Date.now()): ChatMessage {
  return {
    id: `welcome-${now}`,
    role: 'assistant',
    content: DEFAULT_CHAT_WELCOME_CONTENT,
    createdAt: now,
  };
}

export function deriveSessionTitle(
  messages: ChatMessage[],
  fallbackTitle = '新的厨房对话'
): string {
  const firstUser = messages.find((m) => m.role === 'user' && m.content.trim().length > 0);
  if (!firstUser) return fallbackTitle;
  const normalized = firstUser.content.replace(/\s+/g, ' ').trim();
  return normalized.length > 16 ? `${normalized.slice(0, 16)}…` : normalized;
}

function isValidMessage(raw: unknown): raw is ChatMessage {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    (obj.role === 'user' || obj.role === 'assistant') &&
    typeof obj.content === 'string'
  );
}

export function createNewChatSession(
  initialMessages?: ChatMessage[],
  now = Date.now()
): ChatSession {
  const safeNow = Number.isFinite(now) ? now : Date.now();
  const filtered = (initialMessages ?? []).filter(isValidMessage);
  const normalizedMessages: ChatMessage[] =
    filtered.length > 0
      ? filtered.map((msg, idx) => ({
          id: msg.id.trim() || `msg-${safeNow}-${idx}`,
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content,
          createdAt: Number.isFinite(msg.createdAt) ? msg.createdAt : safeNow + idx,
          error: Boolean(msg.error),
        }))
      : [createWelcomeMessage(safeNow)];

  return {
    id: `session-${safeNow}-${Math.random().toString(36).slice(2, 6)}`,
    title: deriveSessionTitle(normalizedMessages),
    messages: normalizedMessages,
    createdAt: safeNow,
    updatedAt: safeNow,
  };
}

function sanitizeSessions(rawList: unknown): ChatSession[] {
  if (!Array.isArray(rawList)) return [];
  const valid: ChatSession[] = [];
  const baseNow = Date.now();
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== 'string' || !obj.id.trim() || !Array.isArray(obj.messages)) continue;
    const cleanedMsgs: ChatMessage[] = obj.messages.filter(isValidMessage).map((m, idx) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: Number.isFinite(m.createdAt) ? m.createdAt : baseNow + idx,
      error: Boolean(m.error),
    }));
    if (cleanedMsgs.length === 0) continue;
    const createdAt = Number.isFinite(obj.createdAt) ? (obj.createdAt as number) : baseNow;
    const updatedAt = Number.isFinite(obj.updatedAt) ? (obj.updatedAt as number) : createdAt;
    valid.push({
      id: obj.id.trim(),
      title:
        typeof obj.title === 'string' && obj.title.trim()
          ? obj.title.trim()
          : deriveSessionTitle(cleanedMsgs),
      messages: cleanedMsgs,
      createdAt,
      updatedAt,
    });
  }
  return valid.sort((a, b) => b.updatedAt - a.updatedAt);
}

interface StoredChatPayload {
  sessions: ChatSession[];
  activeSessionId?: string;
}

export function loadChatSessionsFromStorage(legacyMessages?: ChatMessage[]): {
  sessions: ChatSession[];
  activeSessionId: string;
} {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(CHAT_SESSIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        // Handle both structured { sessions, activeSessionId } and legacy array format
        const rawSessions = Array.isArray(parsed)
          ? parsed
          : parsed && typeof parsed === 'object'
            ? (parsed as Partial<StoredChatPayload>).sessions
            : undefined;
        const sessions = sanitizeSessions(rawSessions);
        if (sessions.length > 0) {
          const requestedActive =
            !Array.isArray(parsed) && parsed && typeof parsed === 'object'
              ? (parsed as Partial<StoredChatPayload>).activeSessionId
              : undefined;
          const activeSessionId =
            requestedActive && sessions.some((s) => s.id === requestedActive)
              ? requestedActive
              : sessions[0].id;
          return { sessions, activeSessionId };
        }
      }
    } catch {
      // Malformed JSON or storage unavailable: fall back cleanly below
    }
  }

  const migrated = createNewChatSession(legacyMessages);
  return {
    sessions: [migrated],
    activeSessionId: migrated.id,
  };
}

export function saveChatSessionsToStorage(
  sessions: ChatSession[],
  activeSessionId?: string
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredChatPayload = {
      sessions,
      activeSessionId,
    };
    window.localStorage.setItem(CHAT_SESSIONS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions safely
  }
}

export function formatChatTimestamp(ts?: number): string {
  if (typeof ts !== 'number' || !Number.isFinite(ts)) return '';
  const date = new Date(ts);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}
