import type { Repositories } from '@/application/ports';
import type { Activity, Category, CategoryHabit, CheckIn, FreeTime, Rating, Rule, Session } from '@/domain/types';

import type { SqlDriver } from './driver';

type CategoryRow = {
  id: number;
  name: string;
  habit: CategoryHabit | null;
  rule_kind: Rule['kind'];
  earn_min: number;
  per_min: number | null;
  min_duration_min: number;
  sort: number;
  archived: number;
};

type SessionRow = {
  id: number;
  category_id: number;
  day_key: string;
  started_at: number;
  paused_at: number | null;
  paused_ms: number;
  ended_at: number | null;
  earned_min: number | null;
};

type FreeTimeRow = { id: number; day_key: string; started_at: number; ended_at: number | null };
type CheckInRow = { day_key: string; read: number | null; slept_on_time: number | null; rating: number | null };
type ActivityRow = { id: number; title: string; category_id: number | null; sort: number };

const toBool = (v: number | null) => (v === null ? null : v === 1);
const fromBool = (v: boolean | null) => (v === null ? null : v ? 1 : 0);

const toCategory = (r: CategoryRow): Category => ({
  id: r.id,
  name: r.name,
  habit: r.habit,
  rule:
    r.rule_kind === 'ratio'
      ? { kind: 'ratio', earnMin: r.earn_min, perMin: r.per_min ?? 1, minDurationMin: r.min_duration_min }
      : { kind: 'fixed', earnMin: r.earn_min, minDurationMin: r.min_duration_min },
  sort: r.sort,
  archived: r.archived === 1,
});

const categoryParams = (c: Omit<Category, 'id'>) => [
  c.name.trim(),
  c.habit,
  c.rule.kind,
  c.rule.earnMin,
  c.rule.kind === 'ratio' ? c.rule.perMin : null,
  c.rule.minDurationMin,
  c.sort,
  c.archived ? 1 : 0,
];

const toSession = (r: SessionRow): Session => ({
  id: r.id,
  categoryId: r.category_id,
  dayKey: r.day_key,
  startedAt: r.started_at,
  pausedAt: r.paused_at,
  pausedMs: r.paused_ms,
  endedAt: r.ended_at,
  earnedMin: r.earned_min,
});

const sessionParams = (s: Omit<Session, 'id'>) => [s.categoryId, s.dayKey, s.startedAt, s.pausedAt, s.pausedMs, s.endedAt, s.earnedMin];

const toFreeTime = (r: FreeTimeRow): FreeTime => ({ id: r.id, dayKey: r.day_key, startedAt: r.started_at, endedAt: r.ended_at });

const toCheckIn = (r: CheckInRow): CheckIn => ({
  dayKey: r.day_key,
  read: toBool(r.read),
  sleptOnTime: toBool(r.slept_on_time),
  rating: r.rating as Rating | null,
});

const toActivity = (r: ActivityRow): Activity => ({ id: r.id, title: r.title, categoryId: r.category_id, sort: r.sort });

const CATEGORY_COLUMNS = 'name, habit, rule_kind, earn_min, per_min, min_duration_min, sort, archived';
const SESSION_COLUMNS = 'category_id, day_key, started_at, paused_at, paused_ms, ended_at, earned_min';

export function sqliteRepositories(db: SqlDriver, now: () => number): Repositories {
  return {
    categories: {
      list: async () => (await db.all<CategoryRow>('SELECT * FROM categories ORDER BY sort, id')).map(toCategory),
      get: async (id) => {
        const row = await db.get<CategoryRow>('SELECT * FROM categories WHERE id = ?', [id]);
        return row ? toCategory(row) : null;
      },
      insert: async (c) => {
        const { lastInsertRowId } = await db.run(`INSERT INTO categories (${CATEGORY_COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, categoryParams(c));
        return { ...c, name: c.name.trim(), id: lastInsertRowId };
      },
      update: async (c) => {
        await db.run(
          'UPDATE categories SET name = ?, habit = ?, rule_kind = ?, earn_min = ?, per_min = ?, min_duration_min = ?, sort = ?, archived = ? WHERE id = ?',
          [...categoryParams(c), c.id],
        );
      },
    },
    sessions: {
      open: async () => {
        const row = await db.get<SessionRow>('SELECT * FROM sessions WHERE ended_at IS NULL');
        return row ? toSession(row) : null;
      },
      inDays: async (from, to) =>
        (await db.all<SessionRow>('SELECT * FROM sessions WHERE day_key BETWEEN ? AND ? ORDER BY started_at', [from, to])).map(toSession),
      insert: async (s) => {
        const { lastInsertRowId } = await db.run(`INSERT INTO sessions (${SESSION_COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?)`, sessionParams(s));
        return { ...s, id: lastInsertRowId };
      },
      update: async (s) => {
        await db.run(
          'UPDATE sessions SET category_id = ?, day_key = ?, started_at = ?, paused_at = ?, paused_ms = ?, ended_at = ?, earned_min = ? WHERE id = ?',
          [...sessionParams(s), s.id],
        );
      },
      remove: async (id) => {
        await db.run('DELETE FROM sessions WHERE id = ?', [id]);
      },
    },
    freeTimes: {
      open: async () => {
        const row = await db.get<FreeTimeRow>('SELECT * FROM free_time WHERE ended_at IS NULL');
        return row ? toFreeTime(row) : null;
      },
      inDays: async (from, to) =>
        (await db.all<FreeTimeRow>('SELECT * FROM free_time WHERE day_key BETWEEN ? AND ? ORDER BY started_at', [from, to])).map(toFreeTime),
      insert: async (f) => {
        const { lastInsertRowId } = await db.run('INSERT INTO free_time (day_key, started_at, ended_at) VALUES (?, ?, ?)', [f.dayKey, f.startedAt, f.endedAt]);
        return { ...f, id: lastInsertRowId };
      },
      update: async (f) => {
        await db.run('UPDATE free_time SET day_key = ?, started_at = ?, ended_at = ? WHERE id = ?', [f.dayKey, f.startedAt, f.endedAt, f.id]);
      },
    },
    checkIns: {
      get: async (dayKey) => {
        const row = await db.get<CheckInRow>('SELECT * FROM check_ins WHERE day_key = ?', [dayKey]);
        return row ? toCheckIn(row) : null;
      },
      inDays: async (from, to) =>
        (await db.all<CheckInRow>('SELECT * FROM check_ins WHERE day_key BETWEEN ? AND ? ORDER BY day_key', [from, to])).map(toCheckIn),
      save: async (c) => {
        await db.run(
          `INSERT INTO check_ins (day_key, read, slept_on_time, rating, updated_at) VALUES (?, ?, ?, ?, ?)
           ON CONFLICT (day_key) DO UPDATE SET read = excluded.read, slept_on_time = excluded.slept_on_time, rating = excluded.rating, updated_at = excluded.updated_at`,
          [c.dayKey, fromBool(c.read), fromBool(c.sleptOnTime), c.rating, now()],
        );
      },
    },
    activities: {
      list: async () => (await db.all<ActivityRow>('SELECT * FROM activities ORDER BY sort, id')).map(toActivity),
      insert: async (a) => {
        const { lastInsertRowId } = await db.run('INSERT INTO activities (title, category_id, sort) VALUES (?, ?, ?)', [a.title.trim(), a.categoryId, a.sort]);
        return { ...a, title: a.title.trim(), id: lastInsertRowId };
      },
      update: async (a) => {
        await db.run('UPDATE activities SET title = ?, category_id = ?, sort = ? WHERE id = ?', [a.title.trim(), a.categoryId, a.sort, a.id]);
      },
      remove: async (id) => {
        await db.run('DELETE FROM activities WHERE id = ?', [id]);
      },
    },
    settings: {
      get: async (key) => (await db.get<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]))?.value ?? null,
      set: async (key, value) => {
        await db.run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', [key, value]);
      },
    },
  };
}
