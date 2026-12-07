import type { Avatar, Panel, PanelCategory } from '@workspace/api-client-react';

const KEY = 'daycomic:session';
export type Session = { code: string; memberId: string };
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}
export function saveSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function clearSession() {
  localStorage.removeItem(KEY);
}

export function todayISO() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function timeToMinutes(t: string): number {
  const m = t.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?/i);
  if (!m) return 99999;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const ap = m[3]?.toLowerCase();
  if (ap?.startsWith('p') && h < 12) h += 12;
  if (ap?.startsWith('a') && h === 12) h = 0;
  return h * 60 + min;
}
export function sortPanels(panels: Panel[]) {
  return [...panels].sort((a, b) => timeToMinutes(a.time || '') - timeToMinutes(b.time || ''));
}

export const CATEGORY: Record<PanelCategory, { label: string; fill: string; deep: string }> = {
  workout: { label: 'Sweat Era', fill: '#ffc2a6', deep: '#f0563a' },
  cooking: { label: 'Kitchen Arc', fill: '#fff0b8', deep: '#f2a516' },
  eating: { label: 'Snack Break', fill: '#f9b8d0', deep: '#d94a86' },
  work: { label: 'Grind Mode', fill: '#9fd3f0', deep: '#2f7fb8' },
  commute: { label: 'In Transit', fill: '#d6e4b0', deep: '#6f8f2a' },
  party: { label: 'Main Character', fill: '#cdb8f2', deep: '#7a4fd0' },
  chores: { label: 'Adulting', fill: '#a8e6c3', deep: '#2c9a63' },
  creative: { label: 'Muse Hours', fill: '#ffd6e8', deep: '#c94f8d' },
  sleep: { label: 'Recharge', fill: '#c7cff5', deep: '#4a5bc2' },
  pet: { label: 'Furry Duty', fill: '#ffdba0', deep: '#c47a1a' },
  default: { label: 'On a Mission', fill: '#ffe680', deep: '#f0563a' },
};

export const STAMPS = [
  { id: 'POW!', color: '#ffd449', text: '#1e1e1e' },
  { id: 'YUM!', color: '#f9b8d0', text: '#1e1e1e' },
  { id: 'RIP', color: '#c9c3ba', text: '#1e1e1e' },
  { id: 'ICONIC', color: '#cdb8f2', text: '#1e1e1e' },
  { id: 'HYPE', color: '#f0563a', text: '#faf7f2' },
  { id: 'SUS', color: '#9fd3f0', text: '#1e1e1e' },
] as const;
export type StampId = (typeof STAMPS)[number]['id'];
export const stampMeta = (id: string) => STAMPS.find((s) => s.id === id) ?? STAMPS[0];

export const SKIN_TONES = ['#ffe0c7', '#f6c9a0', '#e0a777', '#b97a4d', '#8a5634', '#5c3a22'];
export const HAIR_COLORS = ['#1e1e1e', '#5a3a22', '#a5632f', '#e8b04a', '#d9502f', '#8f6fd8', '#e9e2d6'];
export const OUTFIT_COLORS = ['#f0563a', '#ffd449', '#5fb2e0', '#5cc690', '#a17ee8', '#f58cb8', '#2e3a59'];
export const HAIR_STYLES = ['short', 'long', 'curly', 'bun', 'bald'] as const;
export const ACCESSORIES = ['none', 'glasses', 'sunglasses'] as const;

export function randomAvatar(): Avatar {
  const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
  return {
    skinTone: pick(SKIN_TONES),
    hairStyle: pick(HAIR_STYLES),
    hairColor: pick(HAIR_COLORS),
    accessory: pick(ACCESSORIES),
    outfitColor: pick(OUTFIT_COLORS),
  };
}

export const MEMBER_TINTS = ['#f0563a', '#2f7fb8', '#2c9a63', '#7a4fd0'];

export function errMessage(e: unknown, fallback = 'Something smudged the ink. Try again.') {
  if (e && typeof e === 'object') {
    const anyE = e as { data?: { error?: string; message?: string }; message?: string };
    return anyE.data?.error || anyE.data?.message || anyE.message || fallback;
  }
  return fallback;
}
