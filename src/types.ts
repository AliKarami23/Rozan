export type Language = 'fa' | 'en';
export type CalendarSystem = 'jalali' | 'gregorian';
export type ThemeMode = 'dark' | 'light';
export type AppTab = 'home' | 'calendar' | 'stats' | 'history' | 'settings';
export type ScheduleType = 'single' | 'weekdays' | 'daily';
export type Priority = 'high' | 'medium' | 'low';
export type TaskCategory =
  | 'wellness'
  | 'worship'
  | 'health'
  | 'work'
  | 'habit'
  | 'growth'
  | 'personal';

export type TaskIconId =
  | 'lotus'
  | 'prayer'
  | 'sneaker'
  | 'notebook'
  | 'water'
  | 'book'
  | 'briefcase'
  | 'moon'
  | 'heart'
  | 'dumbbell'
  | 'sun';

export type AlarmSoundId = 'dawn' | 'chime' | 'ney' | 'pulse' | 'classic';

export type FilterScope = 'all' | 'morning' | 'worship' | 'personal' | 'work';
export type StatsRange = 'weekly' | 'monthly' | 'annual';

export interface Task {
  id: string;
  titleFa: string;
  titleEn: string;
  descriptionFa?: string;
  descriptionEn?: string;
  category: TaskCategory;
  icon: TaskIconId;
  color: string;
  priority: Priority;
  scheduleType: ScheduleType;
  /** ISO date YYYY-MM-DD when scheduleType === 'single' */
  date?: string;
  /** 0 = Sunday ... 6 = Saturday (JS getDay convention) when scheduleType === 'weekdays' */
  weekdays?: number[];
  /** HH:mm 24-hour format */
  time?: string;
  allDay?: boolean;
  reminderEnabled: boolean;
  reminderRepeat?: 'none' | '5m' | '15m' | '30m';
  createdAt: string;
  /** Date YYYY-MM-DD from which recurring tasks start counting */
  startDate?: string;
}

export interface NotificationSettings {
  enabled: boolean;
  morningDigest: boolean;
  morningTime: string;
  eveningRecap: boolean;
  eveningTime: string;
  soundEnabled: boolean;
  alarmSound: AlarmSoundId;
  vibrationEnabled: boolean;
}

export interface AppSettings {
  hasOnboarded: boolean;
  userNameFa: string;
  userNameEn: string;
  userEmail: string;
  language: Language;
  calendarSystem: CalendarSystem;
  theme: ThemeMode;
  hapticsEnabled: boolean;
  notifications: NotificationSettings;
}

/** Map of YYYY-MM-DD -> array of completed task IDs */
export type CompletionMap = Record<string, string[]>;

export interface AppDataState {
  tasks: Task[];
  completions: CompletionMap;
  settings: AppSettings;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  app: string;
  data: AppDataState;
}
