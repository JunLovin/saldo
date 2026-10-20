import type { Activity, Category, CheckIn, FreeTime, Habit, Session } from '@/domain/types';

export type Clock = { now(): number };

export type NewCategory = Omit<Category, 'id'>;
export type NewSession = Omit<Session, 'id'>;
export type NewFreeTime = Omit<FreeTime, 'id'>;
export type NewActivity = Omit<Activity, 'id'>;

export type CategoryRepository = {
  list(): Promise<Category[]>;
  get(id: number): Promise<Category | null>;
  insert(c: NewCategory): Promise<Category>;
  update(c: Category): Promise<void>;
};

export type SessionRepository = {
  open(): Promise<Session | null>;
  inDays(from: string, to: string): Promise<Session[]>;
  insert(s: NewSession): Promise<Session>;
  update(s: Session): Promise<void>;
  remove(id: number): Promise<void>;
};

export type FreeTimeRepository = {
  open(): Promise<FreeTime | null>;
  inDays(from: string, to: string): Promise<FreeTime[]>;
  insert(f: NewFreeTime): Promise<FreeTime>;
  update(f: FreeTime): Promise<void>;
};

export type CheckInRepository = {
  get(dayKey: string): Promise<CheckIn | null>;
  inDays(from: string, to: string): Promise<CheckIn[]>;
  save(c: CheckIn): Promise<void>;
};

export type ActivityRepository = {
  list(): Promise<Activity[]>;
  insert(a: NewActivity): Promise<Activity>;
  update(a: Activity): Promise<void>;
  remove(id: number): Promise<void>;
};

export type SettingsRepository = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
};

export type Repositories = {
  categories: CategoryRepository;
  sessions: SessionRepository;
  freeTimes: FreeTimeRepository;
  checkIns: CheckInRepository;
  activities: ActivityRepository;
  settings: SettingsRepository;
};

export type NotificationContent = { title: string; body: string; url?: string };

export type Notifier = {
  isAllowed(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  scheduleAt(id: string, at: number, content: NotificationContent): Promise<void>;
  scheduleDaily(id: string, hour: number, minute: number, content: NotificationContent): Promise<void>;
  cancel(id: string): Promise<void>;
};

export type WidgetSnapshot = {
  balanceMs: number;
  freeTimeRunning: boolean;
  productiveMin: number;
  streak: { habit: Habit; days: number } | null;
  asOf: number;
  validUntil: number;
};

export type WidgetPublisher = { publish(snapshot: WidgetSnapshot): Promise<void> };

export type Deps = { repos: Repositories; clock: Clock; notifier: Notifier; widget: WidgetPublisher };
