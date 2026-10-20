export type Habit = 'project' | 'exercise' | 'reading' | 'sleep';
export type CategoryHabit = Exclude<Habit, 'sleep'>;

export type Rule =
  | { kind: 'ratio'; earnMin: number; perMin: number; minDurationMin: number }
  | { kind: 'fixed'; earnMin: number; minDurationMin: number };

export type Category = {
  id: number;
  name: string;
  habit: CategoryHabit | null;
  rule: Rule;
  sort: number;
  archived: boolean;
};

export type Timer = {
  startedAt: number;
  pausedAt: number | null;
  pausedMs: number;
  endedAt: number | null;
};

export type Session = Timer & {
  id: number;
  categoryId: number;
  dayKey: string;
  earnedMin: number | null;
};

export type FreeTime = {
  id: number;
  dayKey: string;
  startedAt: number;
  endedAt: number | null;
};

export type Rating = 1 | 2 | 3 | 4 | 5;

export type CheckIn = {
  dayKey: string;
  read: boolean | null;
  sleptOnTime: boolean | null;
  rating: Rating | null;
};

export type Activity = {
  id: number;
  title: string;
  categoryId: number | null;
  sort: number;
};

export class DomainError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = 'DomainError';
  }
}
