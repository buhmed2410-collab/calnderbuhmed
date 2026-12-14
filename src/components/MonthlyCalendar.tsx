import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Printer } from 'lucide-react';
import type { CalendarWeek, PlannerTask, SalaryInfo } from '../types/planner';
import {
  ARABIC_MONTHS,
  ARABIC_WEEKDAYS,
  ARABIC_WEEKDAYS_SHORT,
  CATEGORY_DOT_COLORS,
  addDays,
  formatDigits,
  getWeekRelativeLabel,
  parseDateKey,
  toDateKey,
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
  onSelectDay: (dateKey: string, weekIndex?: number) => void;
  onQuickAddForDay: (dateKey: string) => void;
  onMoveTaskDate: (taskId: string, newDateKey: string) => void;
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
  onMoveTaskDate,
  onGoToday,
  onJumpThisWeek,
  onJumpNextWeek,
  onPrint,
}: MonthlyCalendarProps) {
  const [dragOverDateKey, setDragOverDateKey] = useState<string | null>(null);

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

  const handleCellKeyDown = (e: React.KeyboardEvent, currentKey: string) => {
    const current = parseDateKey(currentKey);
    let deltaDays: number | null = null;

    // RTL grid: Left arrow advances +1 day visually, Right arrow goes back -1 day
    if (e.key === 'ArrowLeft') deltaDays = 1;
    else if (e.key === 'ArrowRight') deltaDays = -1;
    else if (e.key === 'ArrowDown') deltaDays = 7;
    else if (e.key === 'ArrowUp') deltaDays = -7;

    if (deltaDays !== null) {
      e.preventDefault();
      const targetKey = toDateKey(addDays(current, deltaDays));
      onSelectDay(targetKey);
      window.requestAnimationFrame(() => {
        const el = document.querySelector(`[data-cal-day="${targetKey}"]`) as HTMLElement | null;
        el?.focus();
      });
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      onQuickAddForDay(currentKey);
    } else if (e.key === ' ') {
      e.preventDefault();
      onSelectDay(currentKey);
    }
  };

  return (
    <section
      id="monthly-calendar"
      aria-label="التقويم الشهري"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Calendar Header Toolbar */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            التقويم الشهري
          </h2>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">/</span>
          <span className="text-sm font-bold theme-text whitespace-nowrap">
            {ARABIC_MONTHS[viewMonth]} {formatDigits(viewYear, numeralMode)}
          </span>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="calendar-year-select">السنة</label>
          <select
            id="calendar-year-select"
            value={viewYear}
            onChange={(e) => onChangeMonth(Number(e.target.value), viewMonth)}
            className="h-9 px-2.5 text-xs font-semibold font-mono-num bg-[#F4F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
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
              className="h-9 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border-x border-slate-200 dark:border-slate-700 transition-colors whitespace-nowrap cursor-pointer"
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

      {/* 12-Month Quick Jump Horizontal Strip */}
      <div className="no-print px-3 sm:px-5 py-2 border-b border-slate-200 dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/60 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {ARABIC_MONTHS.map((mName, idx) => {
            const isActive = idx === viewMonth;
            return (
              <button
                key={mName}
                type="button"
                onClick={() => onChangeMonth(viewYear, idx)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'theme-bg-solid text-white font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Week Indicator & Print Bar */}
      <div className="no-print px-4 sm:px-6 py-2.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-600 dark:text-slate-300">الأسبوع المحدد:</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {formatDigits(activeWeek.weekLabel, numeralMode)}
          </span>
          {activeWeekRelativeLabel && (
            <>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="font-bold theme-text">{activeWeekRelativeLabel}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onJumpThisWeek}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeWeekRelativeLabel === 'الأسبوع الحالي'
                ? 'theme-bg-solid text-white'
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
                ? 'theme-bg-solid text-white'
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
            <span>طباعة</span>
          </button>
        </div>
      </div>

      {/* Calendar Table Grid */}
      <div className="w-full">
        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr className="bg-[#FAF9F6] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-200">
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
                        ? 'bg-stone-100/80 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200'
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
                      ? 'theme-bg-soft'
                      : 'bg-white dark:bg-slate-900'
                  }
                >
                  {/* Week Row Selector Cell */}
                  <td className="hidden sm:table-cell p-1.5 border-e border-slate-200 dark:border-slate-800 align-middle">
                    <button
                      type="button"
                      onClick={() => onSelectWeek(week.weekIndex)}
                      className={`w-full py-2 px-2 rounded-md text-xs font-medium text-start transition-colors whitespace-nowrap cursor-pointer ${
                        isSelectedWeek
                          ? 'theme-bg-solid text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {formatDigits(week.weekLabel, numeralMode)}
                    </button>
                  </td>

                  {/* 7 Day Micro-Card Cells */}
                  {week.days.map((day) => {
                    const dayTasks = tasksByDate[day.dateKey] ?? [];
                    const hasTasks = dayTasks.length > 0;
                    const completedCount = dayTasks.filter((t) => t.completed).length;
                    const allDone = hasTasks && completedCount === dayTasks.length;
                    const isSelectedDay = day.dateKey === selectedDateKey;
                    const salaryInfo = salaryByDateKey[day.dateKey];
                    const isDropTarget = dragOverDateKey === day.dateKey;

                    const uniqueCategories = Array.from(
                      new Set(dayTasks.map((t) => t.category))
                    ).slice(0, 3);

                    const weekendSurface = day.isWeekend
                      ? 'bg-stone-100/60 dark:bg-slate-800/45'
                      : '';

                    return (
                      <td
                        key={day.dateKey}
                        className={`p-1 border-e last:border-e-0 border-slate-100 dark:border-slate-800/80 align-top ${weekendSurface}`}
                      >
                        <div
                          role="button"
                          tabIndex={0}
                          data-cal-day={day.dateKey}
                          onClick={() => onSelectDay(day.dateKey, week.weekIndex)}
                          onDoubleClick={() => onQuickAddForDay(day.dateKey)}
                          onKeyDown={(e) => handleCellKeyDown(e, day.dateKey)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (dragOverDateKey !== day.dateKey) {
                              setDragOverDateKey(day.dateKey);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverDateKey === day.dateKey) {
                              setDragOverDateKey(null);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragOverDateKey(null);
                            const draggedTaskId = e.dataTransfer.getData('text/plain');
                            if (draggedTaskId) {
                              onMoveTaskDate(draggedTaskId, day.dateKey);
                            }
                          }}
                          title="انقر للتحديد · انقر مرتين للإضافة · اسحب مهمة هنا لنقل تاريخها"
                          aria-label={`${formatDigits(day.dayNumber, numeralMode)} ${ARABIC_MONTHS[day.date.getMonth()]} ${formatDigits(day.date.getFullYear(), numeralMode)}${
                            hasTasks ? `، مسجل به ${formatDigits(dayTasks.length, numeralMode)} مهام` : ''
                          }${salaryInfo ? '، يوم صرف الراتب' : ''}`}
                          className={`group relative min-h-[62px] sm:min-h-[88px] p-1.5 sm:p-2 rounded-lg flex flex-col justify-between transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white ${
                            isDropTarget
                              ? 'ring-2 ring-dashed ring-emerald-600 dark:ring-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/50'
                              : isSelectedDay
                              ? 'theme-border-ring bg-white dark:bg-slate-900 shadow-xs'
                              : day.isCurrentMonth
                              ? 'bg-white/80 dark:bg-slate-900/75 hover:bg-white dark:hover:bg-slate-800/80 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                              : 'opacity-50 hover:opacity-85 hover:bg-white/60 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          {/* Top Micro Category Color Bars */}
                          {hasTasks && (
                            <div className="flex items-center gap-0.5 mb-1">
                              {uniqueCategories.map((cat) => (
                                <span
                                  key={cat}
                                  className={`h-1 flex-1 rounded-full ${CATEGORY_DOT_COLORS[cat]}`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          )}

                          {/* Day Number (Today gets clean double-ring circle) + Geometric Slash `/` */}
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className={`font-mono-num text-xs sm:text-sm leading-none inline-flex items-center justify-center ${
                                day.isToday
                                  ? 'w-6 h-6 sm:w-7 sm:h-7 rounded-full theme-bg-solid text-white font-extrabold ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-slate-300 dark:ring-slate-600'
                                  : day.isCurrentMonth
                                  ? 'font-bold text-slate-900 dark:text-slate-100'
                                  : 'font-medium text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {formatDigits(day.dayNumber, numeralMode)}
                            </span>

                            {hasTasks ? (
                              <span
                                title={
                                  allDone
                                    ? 'اكتملت جميع مهام هذا اليوم'
                                    : `${formatDigits(dayTasks.length, numeralMode)} ${dayTasks.length === 1 ? 'مهمة مسجلة' : 'مهام مسجلة'}`
                                }
                                className={`inline-flex items-center gap-0.5 font-mono-num leading-none select-none ${
                                  allDone
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'theme-text'
                                }`}
                              >
                                <span className="text-xl sm:text-2xl font-extrabold leading-none">/</span>
                                {allDone ? (
                                  <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                                ) : (
                                  <span className="text-[11px] font-bold">
                                    {formatDigits(dayTasks.length, numeralMode)}
                                  </span>
                                )}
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
                                className="no-print hidden sm:inline-flex opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-opacity cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Bottom Row: Salary / Task preview */}
                          <div className="mt-1 space-y-0.5">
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
                                    : 'text-slate-800 dark:text-slate-200 font-medium'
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
      <div className="px-4 sm:px-6 py-3 bg-[#FAF9F6] dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700 dark:text-slate-300">
        <div className="flex items-center gap-1.5">
          <span className="font-mono-num font-extrabold text-lg theme-text leading-none">/</span>
          <span>= مهام مسجلة</span>
        </div>
        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono-num font-extrabold text-base text-emerald-600 dark:text-emerald-400 leading-none">/✓</span>
          <span>= مكتمل بالكامل</span>
        </div>
        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-emerald-700 dark:text-emerald-300">راتب</span>
          <span>= يوم الصرف</span>
        </div>
        <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
        <span className="hidden sm:inline text-slate-600 dark:text-slate-300">
          اسحب أي مهمة وأفلتها على يوم لنقلها · تنقّل بالأسهم واضغط Enter للإضافة
        </span>
      </div>
    </section>
  );
}
