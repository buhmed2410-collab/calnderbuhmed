export type TaskCategory = 'عمل' | 'شخصي' | 'مالي' | 'عائلة' | 'أخرى';

export type TaskPriority = 'عادي' | 'مهم' | 'عاجل';

export type ViewMode = 'today' | 'week' | 'month' | 'year' | 'salary';

export type WeeklyDisplayMode = 'kanban' | 'table';

export type ThemeName = 'emerald' | 'navy' | 'stone' | 'plum';

export interface PlannerTask {
  id: string;
  dateKey: string; // YYYY-MM-DD (local date)
  title: string;
  note?: string;
  time?: string;
  category: TaskCategory;
  priority: TaskPriority;
  completed: boolean;
  createdAt: number;
}

export interface SalaryInfo {
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
  baseDate: Date;
  adjustedDate: Date;
  adjustedDateKey: string;
  dayOfMonth: number; // 21, 22, or 23
  wasShifted: boolean;
  shiftReason: string | null;
  dayNameAr: string;
  monthNameAr: string;
}

export interface NextSalaryStatus {
  nextSalary: SalaryInfo;
  prevSalary: SalaryInfo;
  daysRemaining: number;
  cycleTotalDays: number;
  cycleElapsedDays: number;
  progressPercent: number;
  upcomingThree: SalaryInfo[];
}

export interface CalendarDay {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean; // Friday or Saturday
}

export interface CalendarWeek {
  weekIndex: number;
  weekLabel: string;
  days: CalendarDay[];
}
