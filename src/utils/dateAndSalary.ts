import type {
  CalendarDay,
  CalendarWeek,
  NextSalaryStatus,
  SalaryInfo,
  TaskCategory,
  ThemeName,
} from '../types/planner';

export type NumeralMode = 'latn' | 'arab';

export const THEME_OPTIONS: { id: ThemeName; label: string; swatch: string }[] = [
  { id: 'emerald', label: 'زمردي تنفيذي', swatch: '#0f766e' },
  { id: 'navy', label: 'كحلي كلاسيكي', swatch: '#1d4ed8' },
  { id: 'stone', label: 'ورقي دافئ', swatch: '#57534e' },
  { id: 'plum', label: 'بنفسجي هادئ', swatch: '#6d28d9' },
];

export const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

export const ARABIC_WEEKDAYS = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

export const ARABIC_WEEKDAYS_SHORT = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'] as const;

export const CATEGORY_TEXT_STYLES: Record<TaskCategory, string> = {
  عمل: 'text-sky-700 dark:text-sky-300 font-semibold',
  شخصي: 'text-violet-700 dark:text-violet-300 font-semibold',
  مالي: 'text-emerald-700 dark:text-emerald-300 font-semibold',
  عائلة: 'text-amber-700 dark:text-amber-300 font-semibold',
  أخرى: 'text-slate-700 dark:text-slate-300 font-medium',
};

export const CATEGORY_DOT_COLORS: Record<TaskCategory, string> = {
  عمل: 'bg-sky-600 dark:bg-sky-400',
  شخصي: 'bg-violet-600 dark:bg-violet-400',
  مالي: 'bg-emerald-600 dark:bg-emerald-400',
  عائلة: 'bg-amber-600 dark:bg-amber-400',
  أخرى: 'bg-slate-500 dark:bg-slate-400',
};

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatDigits(value: string | number, mode: NumeralMode = 'latn'): string {
  const str = String(value);
  if (mode === 'latn') return str;
  return str.replace(/\d/g, (d) => EASTERN_DIGITS[Number(d)] ?? d);
}

export function normalizeLocalDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function diffDays(fromDate: Date, toDate: Date): number {
  const fromUtc = Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const toUtc = Date.UTC(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function formatArabicFullDate(date: Date, mode: NumeralMode = 'latn'): string {
  const dayName = ARABIC_WEEKDAYS[date.getDay()];
  const day = formatDigits(date.getDate(), mode);
  const monthName = ARABIC_MONTHS[date.getMonth()];
  const year = formatDigits(date.getFullYear(), mode);
  return `${dayName}، ${day} ${monthName} ${year}`;
}

export function formatArabicDayMonth(date: Date, mode: NumeralMode = 'latn'): string {
  return `${formatDigits(date.getDate(), mode)} ${ARABIC_MONTHS[date.getMonth()]}`;
}

export function getMonthSalaryInfo(year: number, month: number): SalaryInfo {
  const baseDate = new Date(year, month, 23);
  const dow = baseDate.getDay();
  const monthNameAr = ARABIC_MONTHS[month];

  let dayOfMonth = 23;
  let wasShifted = false;
  let shiftReason: string | null = null;

  if (dow === 5) {
    dayOfMonth = 22;
    wasShifted = true;
    shiftReason = `صادف 23 ${monthNameAr} يوم الجمعة، فتم تقديم الصرف إلى الخميس 22`;
  } else if (dow === 6) {
    dayOfMonth = 21;
    wasShifted = true;
    shiftReason = `صادف 23 ${monthNameAr} يوم السبت، فتم تقديم الصرف إلى الخميس 21`;
  }

  const adjustedDate = new Date(year, month, dayOfMonth);

  return {
    year,
    month,
    baseDate,
    adjustedDate,
    adjustedDateKey: toDateKey(adjustedDate),
    dayOfMonth,
    wasShifted,
    shiftReason,
    dayNameAr: ARABIC_WEEKDAYS[adjustedDate.getDay()],
    monthNameAr,
  };
}

export function getYearSalarySchedule(year: number): SalaryInfo[] {
  return Array.from({ length: 12 }, (_, m) => getMonthSalaryInfo(year, m));
}

export function getNextSalaryStatus(referenceDate: Date = new Date()): NextSalaryStatus {
  const today = normalizeLocalDate(referenceDate);
  const year = today.getFullYear();
  const month = today.getMonth();

  const currentMonthSalary = getMonthSalaryInfo(year, month);
  const daysToCurrent = diffDays(today, currentMonthSalary.adjustedDate);

  let nextSalary: SalaryInfo;
  let prevSalary: SalaryInfo;

  if (daysToCurrent >= 0) {
    nextSalary = currentMonthSalary;
    const prevDate = new Date(year, month - 1, 1);
    prevSalary = getMonthSalaryInfo(prevDate.getFullYear(), prevDate.getMonth());
  } else {
    const nextDate = new Date(year, month + 1, 1);
    nextSalary = getMonthSalaryInfo(nextDate.getFullYear(), nextDate.getMonth());
    prevSalary = currentMonthSalary;
  }

  const daysRemaining = diffDays(today, nextSalary.adjustedDate);
  const cycleTotalDays = Math.max(1, diffDays(prevSalary.adjustedDate, nextSalary.adjustedDate));
  const cycleElapsedDays = Math.max(0, diffDays(prevSalary.adjustedDate, today));
  const progressPercent = Math.min(100, Math.max(0, Math.round((cycleElapsedDays / cycleTotalDays) * 100)));

  const upcomingThree: SalaryInfo[] = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date(nextSalary.year, nextSalary.month + i, 1);
    upcomingThree.push(getMonthSalaryInfo(d.getFullYear(), d.getMonth()));
  }

  return {
    nextSalary,
    prevSalary,
    daysRemaining,
    cycleTotalDays,
    cycleElapsedDays,
    progressPercent,
    upcomingThree,
  };
}

export function getCalendarGrid(year: number, month: number, referenceToday: Date = new Date()): CalendarWeek[] {
  const todayKey = toDateKey(normalizeLocalDate(referenceToday));
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = addDays(firstOfMonth, -startOffset);

  const weeks: CalendarWeek[] = [];
  for (let w = 0; w < 6; w++) {
    const days: CalendarDay[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = addDays(gridStart, w * 7 + d);
      const cellKey = toDateKey(cellDate);
      const dow = cellDate.getDay();
      days.push({
        date: cellDate,
        dateKey: cellKey,
        dayNumber: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
        isToday: cellKey === todayKey,
        isWeekend: dow === 5 || dow === 6,
      });
    }
    weeks.push({
      weekIndex: w,
      weekLabel: `الأسبوع ${w + 1}`,
      days,
    });
  }
  return weeks;
}

export function findWeekIndexForDate(weeks: CalendarWeek[], dateKey: string): number {
  const idx = weeks.findIndex((week) => week.days.some((d) => d.dateKey === dateKey));
  return idx >= 0 ? idx : 0;
}

export function formatRemainingDaysLabel(daysRemaining: number, mode: NumeralMode = 'latn'): string {
  if (daysRemaining === 0) return 'اليوم يوم الراتب';
  if (daysRemaining === 1) return 'غداً (يوم واحد متبقٍ)';
  if (daysRemaining === 2) return 'يومان متبقيان';
  const num = formatDigits(daysRemaining, mode);
  if (daysRemaining >= 3 && daysRemaining <= 10) return `${num} أيام متبقية`;
  return `${num} يوماً متبقياً`;
}

export function getWeekRelativeLabel(week: CalendarWeek, today: Date): string | null {
  const todayNorm = normalizeLocalDate(today);
  const startOfThisWeek = addDays(todayNorm, -todayNorm.getDay());
  const startOfNextWeek = addDays(startOfThisWeek, 7);
  const startOfPrevWeek = addDays(startOfThisWeek, -7);

  const weekStartKey = week.days[0]?.dateKey;
  if (!weekStartKey) return null;
  if (weekStartKey === toDateKey(startOfThisWeek)) return 'الأسبوع الحالي';
  if (weekStartKey === toDateKey(startOfNextWeek)) return 'الأسبوع القادم';
  if (weekStartKey === toDateKey(startOfPrevWeek)) return 'الأسبوع الماضي';
  return null;
}
