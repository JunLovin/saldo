export const DAY_START_HOUR = 4;
export const MINUTE_MS = 60_000;

const pad = (n: number) => String(n).padStart(2, '0');

const format = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parse = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export function dayKey(ms: number): string {
  const d = new Date(ms);
  if (d.getHours() < DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return format(d);
}

export function addDays(key: string, days: number): string {
  const d = parse(key);
  d.setDate(d.getDate() + days);
  return format(d);
}

export function dayStart(key: string): number {
  const d = parse(key);
  d.setHours(DAY_START_HOUR, 0, 0, 0);
  return d.getTime();
}

export function nextDayStart(ms: number): number {
  return dayStart(addDays(dayKey(ms), 1));
}

export function dayRange(endKey: string, days: number): string[] {
  return Array.from({ length: days }, (_, i) => addDays(endKey, i - days + 1));
}

export function toMinutes(ms: number): number {
  return Math.floor(Math.max(0, ms) / MINUTE_MS);
}

export function weekday(key: string): number {
  return parse(key).getDay();
}

export type TimeOfDay = { hour: number; minute: number };

export function parseTimeOfDay(text: string): TimeOfDay | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
}

export function formatTimeOfDay({ hour, minute }: TimeOfDay): string {
  return `${pad(hour)}:${pad(minute)}`;
}
