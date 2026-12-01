export type ActivityTool = "email" | "research" | "chat";

export interface ActivityItem {
  id: string;
  tool: ActivityTool;
  title: string;
  summary: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  category?: string;
  timestamp: string;
}

const ACTIVITY_KEY = "ai_workplace_recent_activity_v1";
const CHAT_KEY = "ai_workplace_chat_history_v1";

const INITIAL_ACTIVITY: ActivityItem[] = [
  { id: "seed-1", tool: "email", title: "Q4 Budget Alignment Follow-Up", summary: "Formal email drafted for Finance & Operations team.", timestamp: "Earlier today" },
  { id: "seed-2", tool: "research", title: "Async-First Hybrid Team Practices", summary: "Structured brief with 4 key findings and action steps.", timestamp: "Yesterday" },
  { id: "seed-3", tool: "chat", title: "Running concise weekly stand-ups", summary: "Workplace chat on agenda structure and time-boxing.", timestamp: "2 days ago" },
];

export function loadRecentActivity(): ActivityItem[] {
  if (typeof window === "undefined") return INITIAL_ACTIVITY;
  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY);
    if (raw === null) return INITIAL_ACTIVITY;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ActivityItem[]) : INITIAL_ACTIVITY;
  } catch {
    return INITIAL_ACTIVITY;
  }
}

export function recordActivity(
  tool: ActivityTool,
  title: string,
  summary: string,
): ActivityItem[] {
  const nextItem: ActivityItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tool,
    title: title.trim().slice(0, 72),
    summary: summary.trim().slice(0, 110),
    timestamp: "Just now",
  };
  const updated = [nextItem, ...loadRecentActivity()].slice(0, 8);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function loadChatHistory(): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHAT_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(messages: ChatMessage[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  } catch {
    // Ignore storage quota errors
  }
}