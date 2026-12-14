import { ChevronLeft, ChevronRight, Plus, Printer } from 'lucide-react';
import type { CalendarWeek, PlannerTask, SalaryInfo } from '../types/planner';
import {
  ARABIC_MONTHS,
  ARABIC_WEEKDAYS,
  ARABIC_WEEKDAYS_SHORT,
  formatDigits,
  getWeekRelativeLabel,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface MonthlyCalendarProps {
  viewYear: number;
  viewMonth: number;
  today: Date;
  numeralMode: NumeralMode;
  weeks: CalendarWeek[];
  selectedWeekIndex: number;
  selectedDateKey: string;
  tasksByDate: Record<string, PlannerTask[]>;
  salaryByDateKey: Record<string, SalaryInfo>;
  onChangeMonth: (year: number, month: number) => void;
  onSelectWeek: (weekIndex: number) => void;
  onSelectDay: (dateKey: string, weekIndex: number) => void;
  onQuickAddForDay: (dateKey: string) => void;
  onGoToday: () => void;
  onJumpThisWeek: () => void;
  onJumpNextWeek: () => void;
  onPrint: () => void;
}

export function MonthlyCalendar({
  viewYear,
  viewMonth,
  today,
  numeralMode,
  weeks,
  selectedWeekIndex,
  selectedDateKey,
  tasksByDate,
  salaryByDateKey,
  onChangeMonth,
  onSelectWeek,
  onSelectDay,
  onQuickAddForDay,
  onGoToday,
  onJumpThisWeek,
  onJumpNextWeek,
  onPrint,
}: MonthlyCalendarProps) {
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      onChangeMonth(viewYear - 1, 11);
    } else {
      onChangeMonth(viewYear, viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      onChangeMonth(viewYear + 1, 0);
    } else {
      onChangeMonth(viewYear, viewMonth + 1);
    }
  };

  const yearOptions: number[] = [];
  for (let y = viewYear - 2; y <= viewYear + 3; y++) {
    yearOptions.push(y);
  }

  const activeWeek = weeks[selectedWeekIndex] ?? weeks[0];
  const activeWeekRelativeLabel = getWeekRelativeLabel(activeWeek, today);

  return (
    <section
      id="monthly-calendar"
      aria-label="التقويم الشهري"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Calendar Header Toolbar */}
      <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            التقويم الشهري
          </h2>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">/</span>
          <span className="text-sm font-semibold text-teal-800 dark:text-teal-300 whitespace-nowrap">
            {ARABIC_MONTHS[viewMonth]} {formatDigits(viewYear, numeralMode)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Month Select */}
          <label className="sr-only" htmlFor="calendar-month-select">الشهر</label>
          <select
            id="calendar-month-select"
            value={viewMonth}
            onChange={(e) => onChangeMonth(viewYear, Number(e.target.value))}
            className="h-9 px-2.5 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 cursor-pointer"
          >
            {ARABIC_MONTHS.map((name, idx) => (
              <option key={name} value={idx}>
                {name}
              </option>
            ))}
          </select>

          {/* Year Select */}
          <label className="sr-only" htmlFor="calendar-year-select">السنة</label>
          <select
            id="calendar-year-select"
            value={viewYear}
            onChange={(e) => onChangeMonth(Number(e.target.value), viewMonth)}
            className="h-9 px-2.5 text-xs font-medium font-mono-num bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 cursor-pointer"
          >
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {formatDigits(yr, numeralMode)}
              </option>
            ))}
          </select>

          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="الشهر السابق"
              className="h-9 w-9 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onGoToday}
              className="h-9 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border-x border-slate-200 dark:border-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              اليوم
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="الشهر التالي"
              className="h-9 w-9 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Week Indicator & Print Bar */}
      <div className="no-print px-4 sm:px-5 py-2.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-600 dark:text-slate-300">الأسبوع المعروض:</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {formatDigits(activeWeek.weekLabel, numeralMode)}
          </span>
          {activeWeekRelativeLabel && (
            <>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="font-semibold text-teal-700 dark:text-teal-300">
                {activeWeekRelativeLabel}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onJumpThisWeek}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeWeekRelativeLabel === 'الأسبوع الحالي'
                ? 'bg-teal-700 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            هذا الأسبوع
          </button>
          <button
            type="button"
            onClick={onJumpNextWeek}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeWeekRelativeLabel === 'الأسبوع القادم'
                ? 'bg-teal-700 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            الأسبوع القادم
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الجدول</span>
          </button>
        </div>
      </div>

      {/* Calendar Table Grid - Responsive without awkward squishing on mobile */}
      <div className="w-full">
        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200">
              <th className="hidden sm:table-cell py-2.5 px-2.5 text-start w-22 border-e border-slate-200 dark:border-slate-800 whitespace-nowrap">
                الأسبوع
              </th>
              {ARABIC_WEEKDAYS.map((dayName, idx) => {
                const isWeekendCol = idx === 5 || idx === 6;
                return (
                  <th
                    key={dayName}
                    className={`py-2.5 px-1 sm:px-2 text-center font-semibold whitespace-nowrap ${
                      isWeekendCol
                        ? 'bg-slate-100/80 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <span className="hidden sm:inline">{dayName}</span>
                    <span className="sm:hidden">{ARABIC_WEEKDAYS_SHORT[idx]}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {weeks.map((week) => {
              const isSelectedWeek = week.weekIndex === selectedWeekIndex;
              return (
                <tr
                  key={week.weekIndex}
                  className={
                    isSelectedWeek
                      ? 'bg-teal-50/50 dark:bg-teal-950/30'
                      : 'bg-white dark:bg-slate-900'
                  }
                >
                  {/* Week Row Selector Cell (Desktop/Tablet) */}
                  <td className="hidden sm:table-cell p-1.5 border-e border-slate-200 dark:border-slate-800 align-middle">
                    <button
                      type="button"
                      onClick={() => onSelectWeek(week.weekIndex)}
                      className={`w-full py-2 px-2 rounded-md text-xs font-medium text-start transition-colors whitespace-nowrap cursor-pointer ${
                        isSelectedWeek
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {formatDigits(week.weekLabel, numeralMode)}
                    </button>
                  </td>

                  {/* 7 Day Cells */}
                  {week.days.map((day) => {
                    const dayTasks = tasksByDate[day.dateKey] ?? [];
                    const hasTasks = dayTasks.length > 0;
                    const completedCount = dayTasks.filter((t) => t.completed).length;
                    const allDone = hasTasks && completedCount === dayTasks.length;
                    const isSelectedDay = day.dateKey === selectedDateKey;
                    const salaryInfo = salaryByDateKey[day.dateKey];

                    const weekendSurface = day.isWeekend
                      ? 'bg-slate-100/75 dark:bg-slate-800/50'
                      : '';

                    return (
                      <td
                        key={day.dateKey}
                        className={`p-0.5 sm:p-1 border-e last:border-e-0 border-slate-100 dark:border-slate-800/80 align-top ${weekendSurface}`}
                      >
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectDay(day.dateKey, week.weekIndex)}
                          onDoubleClick={() => onQuickAddForDay(day.dateKey)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectDay(day.dateKey, week.weekIndex);
                            }
                          }}
                          title="انقر للتحديد، أو انقر مرتين لإضافة مهمة"
                          aria-label={`${formatDigits(day.dayNumber, numeralMode)} ${ARABIC_MONTHS[day.date.getMonth()]} ${formatDigits(day.date.getFullYear(), numeralMode)}${
                            hasTasks ? `، مسجل به ${formatDigits(dayTasks.length, numeralMode)} مهام` : ''
                          }${salaryInfo ? '، يوم صرف الراتب' : ''}`}
                          className={`group relative min-h-[58px] sm:min-h-[82px] p-1.5 sm:p-2 rounded-lg flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                            isSelectedDay
                              ? 'ring-2 ring-teal-700 dark:ring-teal-400 bg-white dark:bg-slate-900 shadow-xs'
                              : day.isToday
                              ? 'bg-teal-50/80 dark:bg-teal-950/50 hover:bg-teal-100/70 dark:hover:bg-teal-950/70'
                              : day.isCurrentMonth
                              ? 'hover:bg-white/90 dark:hover:bg-slate-800/70'
                              : 'opacity-55 hover:opacity-85 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          {/* Top Row: Day number + Prominent Slash / indicator */}
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className={`font-mono-num text-xs sm:text-sm leading-none ${
                                day.isToday
                                  ? 'font-extrabold text-teal-800 dark:text-teal-300'
                                  : day.isCurrentMonth
                                  ? 'font-bold text-slate-900 dark:text-slate-100'
                                  : 'font-medium text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {formatDigits(day.dayNumber, numeralMode)}
                            </span>

                            {/* Larger, unmistakable `/` mark whenever tasks are recorded on this date */}
                            {hasTasks ? (
                              <span
                                title={`${formatDigits(dayTasks.length, numeralMode)} ${dayTasks.length === 1 ? 'مهمة مسجلة' : 'مهام مسجلة'}`}
                                className={`inline-flex items-baseline gap-0.5 font-mono-num leading-none select-none ${
                                  allDone
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-teal-700 dark:text-teal-300'
                                }`}
                              >
                                <span className="text-xl sm:text-2xl font-extrabold leading-none">/</span>
                                <span className="text-[11px] font-bold">
                                  {formatDigits(dayTasks.length, numeralMode)}
                                </span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onQuickAddForDay(day.dateKey);
                                }}
                                title="إضافة مهمة لهذا اليوم"
                                aria-label={`إضافة مهمة ليوم ${day.dayNumber}`}
                                className="no-print hidden sm:inline-flex opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded text-slate-500 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950 transition-opacity cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Bottom Row: Today / Salary / Task preview */}
                          <div className="mt-1 space-y-0.5">
                            {day.isToday && (
                              <div className="text-[10px] font-bold text-teal-800 dark:text-teal-300 leading-tight">
                                اليوم
                              </div>
                            )}

                            {salaryInfo && (
                              <div
                                title={salaryInfo.shiftReason ?? 'موعد صرف الراتب'}
                                className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 leading-tight flex items-center gap-0.5"
                              >
                                <span>راتب</span>
                                {salaryInfo.wasShifted && (
                                  <span className="hidden sm:inline font-medium">(مُقدّم)</span>
                                )}
                              </div>
                            )}

                            {hasTasks && (
                              <div
                                className={`hidden sm:block text-[11px] leading-tight truncate ${
                                  allDone
                                    ? 'text-emerald-700 dark:text-emerald-300 line-through'
                                    : 'text-slate-700 dark:text-slate-200 font-medium'
                                }`}
                              >
                                {dayTasks[0].title}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Calendar Legend */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700 dark:text-slate-300">
        <div className="flex items-center gap-1.5">
          <span className="font-mono-num font-extrabold text-lg text-teal-700 dark:text-teal-300 leading-none">/</span>
          <span>= يوم مسجل به مهام</span>
        </div>
        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-emerald-700 dark:text-emerald-300">راتب</span>
          <span>= موعد الصرف ({formatDigits(23, numeralMode)} أو الخميس {formatDigits('21/22', numeralMode)})</span>
        </div>
        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
          <span>= عطلة نهاية الأسبوع (الجمعة والسبت)</span>
        </div>
        <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
        <span className="hidden sm:inline text-slate-600 dark:text-slate-300">
          انقر مرتين على أي يوم لإضافة مهمة فوراً
        </span>
      </div>
    </section>
  );
}
