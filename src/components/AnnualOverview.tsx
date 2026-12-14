import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PlannerTask } from '../types/planner';
import {
  ARABIC_MONTHS,
  ARABIC_WEEKDAYS_SHORT,
  formatDigits,
  getMonthSalaryInfo,
  normalizeLocalDate,
  toDateKey,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface AnnualOverviewProps {
  year: number;
  today: Date;
  numeralMode: NumeralMode;
  tasks: PlannerTask[];
  tasksByDate: Record<string, PlannerTask[]>;
  onChangeYear: (year: number) => void;
  onSelectMonthDay: (year: number, month: number, dateKey: string) => void;
  onQuickAddForDay: (dateKey: string) => void;
}

export function AnnualOverview({
  year,
  today,
  numeralMode,
  tasks,
  tasksByDate,
  onChangeYear,
  onSelectMonthDay,
  onQuickAddForDay,
}: AnnualOverviewProps) {
  const todayKey = toDateKey(normalizeLocalDate(today));
  const yearPrefix = `${year}-`;
  const yearTasks = tasks.filter((t) => t.dateKey.startsWith(yearPrefix));
  const yearCompleted = yearTasks.filter((t) => t.completed).length;
  const activeDaysCount = new Set(yearTasks.map((t) => t.dateKey)).size;

  const getHeatmapClass = (count: number, allDone: boolean, isWeekend: boolean) => {
    if (count === 0) {
      return isWeekend
        ? 'bg-stone-100/80 dark:bg-slate-800/55 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800'
        : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
    }
    if (allDone) {
      return count >= 4
        ? 'bg-emerald-200/80 dark:bg-emerald-900/70 text-emerald-950 dark:text-emerald-100'
        : count >= 2
        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200'
        : 'bg-emerald-50 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-200';
    }
    if (count >= 4) {
      return 'bg-teal-200/80 dark:bg-teal-900/75 text-teal-950 dark:text-teal-100';
    }
    if (count >= 2) {
      return 'bg-teal-100/90 dark:bg-teal-950/75 text-teal-900 dark:text-teal-200';
    }
    return 'bg-teal-50 dark:bg-teal-950/45 text-teal-800 dark:text-teal-200';
  };

  return (
    <section
      aria-label={`العرض السنوي لعام ${year}`}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            العرض السنوي لعام {formatDigits(year, numeralMode)}
          </h2>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="text-xs text-slate-700 dark:text-slate-300 font-mono-num">
            {formatDigits(yearTasks.length, numeralMode)} مهمة
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="text-xs text-slate-700 dark:text-slate-300 font-mono-num">
            {formatDigits(yearCompleted, numeralMode)} مكتملة
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="text-xs theme-text font-mono-num font-bold">
            {formatDigits(activeDaysCount, numeralMode)} يوم بعلامة /
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={() => onChangeYear(year - 1)}
              aria-label="السنة السابقة"
              className="h-9 px-3 flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>{formatDigits(year - 1, numeralMode)}</span>
            </button>
            <span className="h-9 px-3 flex items-center text-xs font-bold font-mono-num theme-text border-x border-slate-200 dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/70">
              {formatDigits(year, numeralMode)}
            </span>
            <button
              type="button"
              onClick={() => onChangeYear(year + 1)}
              aria-label="السنة التالية"
              className="h-9 px-3 flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span>{formatDigits(year + 1, numeralMode)}</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 12 Months Heatmap Grid */}
      <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {ARABIC_MONTHS.map((monthName, monthIndex) => {
          const salaryInfo = getMonthSalaryInfo(year, monthIndex);
          const firstDay = new Date(year, monthIndex, 1);
          const leadingBlanks = firstDay.getDay();
          const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
          const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
          const monthTaskCount = tasks.filter((t) => t.dateKey.startsWith(monthPrefix)).length;

          return (
            <div
              key={monthName}
              className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/80 overflow-hidden flex flex-col"
            >
              {/* Month Mini Header */}
              <div className="px-3.5 py-2.5 bg-[#FAF9F6] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSelectMonthDay(year, monthIndex, `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`)
                  }
                  className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:underline transition-colors cursor-pointer"
                >
                  {monthName}
                </button>
                <div className="text-[11px] text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    راتب {formatDigits(salaryInfo.dayOfMonth, numeralMode)}
                    {salaryInfo.wasShifted ? ' (مُقدّم)' : ''}
                  </span>
                  {monthTaskCount > 0 && (
                    <>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono-num theme-text font-bold">
                        /{formatDigits(monthTaskCount, numeralMode)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Mini Weekday Header */}
              <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/80 bg-[#FAF9F6]/60 dark:bg-slate-900">
                {ARABIC_WEEKDAYS_SHORT.map((wd, idx) => (
                  <div
                    key={wd}
                    className={`py-1.5 ${
                      idx === 5 || idx === 6 ? 'bg-stone-100/70 dark:bg-slate-800/45' : ''
                    }`}
                  >
                    {wd}
                  </div>
                ))}
              </div>

              {/* Days Grid with Heatmap Intensity */}
              <div className="p-2 grid grid-cols-7 gap-1 text-xs flex-1">
                {Array.from({ length: leadingBlanks }).map((_, idx) => (
                  <div key={`blank-${idx}`} className="h-8" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const cellDate = new Date(year, monthIndex, dayNum);
                  const dow = cellDate.getDay();
                  const isWeekend = dow === 5 || dow === 6;
                  const dateKey = toDateKey(cellDate);
                  const dayTasks = tasksByDate[dateKey] ?? [];
                  const hasTasks = dayTasks.length > 0;
                  const allDone = hasTasks && dayTasks.every((t) => t.completed);
                  const isToday = dateKey === todayKey;
                  const isSalaryDay = dateKey === salaryInfo.adjustedDateKey;

                  const heatClass = getHeatmapClass(dayTasks.length, allDone, isWeekend);

                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => onSelectMonthDay(year, monthIndex, dateKey)}
                      onDoubleClick={() => onQuickAddForDay(dateKey)}
                      title={`${formatDigits(dayNum, numeralMode)} ${monthName}${
                        hasTasks ? ` · ${formatDigits(dayTasks.length, numeralMode)} مهام (/)` : ''
                      }${isSalaryDay ? ' · موعد صرف الراتب' : ''}`}
                      className={`relative h-8 rounded-md flex items-center justify-center font-mono-num transition-colors cursor-pointer ${heatClass} ${
                        isToday
                          ? 'ring-2 ring-offset-1 ring-slate-900 dark:ring-white font-extrabold'
                          : isSalaryDay
                          ? 'ring-1 ring-emerald-500 dark:ring-emerald-400 font-bold'
                          : ''
                      }`}
                    >
                      <span className={hasTasks ? 'font-bold' : ''}>
                        {formatDigits(dayNum, numeralMode)}
                      </span>
                      {hasTasks && (
                        <span
                          aria-hidden="true"
                          className={`absolute top-0.5 end-0.5 text-[13px] font-extrabold leading-none ${
                            allDone
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'theme-text'
                          }`}
                        >
                          /
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Heatmap Legend */}
      <div className="px-5 py-3 bg-[#FAF9F6] dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span>
            <strong className="font-mono-num text-sm theme-text">/</strong> = يوم مسجل به مهام
          </span>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
            إطار أخضر = يوم صرف الراتب
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px]">
          <span>كثافة المهام:</span>
          <span className="inline-block w-3.5 h-3.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" title="0 مهام" />
          <span className="inline-block w-3.5 h-3.5 rounded bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800" title="1 مهمة" />
          <span className="inline-block w-3.5 h-3.5 rounded bg-teal-100 dark:bg-teal-950/85 border border-teal-300 dark:border-teal-700" title="2-3 مهام" />
          <span className="inline-block w-3.5 h-3.5 rounded bg-teal-200 dark:bg-teal-900 border border-teal-400 dark:border-teal-600" title="4+ مهام" />
        </div>
      </div>
    </section>
  );
}
