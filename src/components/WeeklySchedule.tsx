import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import type { CalendarWeek, PlannerTask, SalaryInfo } from '../types/planner';
import {
  ARABIC_WEEKDAYS,
  CATEGORY_TEXT_STYLES,
  formatArabicDayMonth,
  formatDigits,
  getWeekRelativeLabel,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface WeeklyScheduleProps {
  week: CalendarWeek;
  today: Date;
  numeralMode: NumeralMode;
  selectedDateKey: string;
  tasksByDate: Record<string, PlannerTask[]>;
  salaryByDateKey: Record<string, SalaryInfo>;
  onSelectDay: (dateKey: string) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onQuickAddTask: (dateKey: string, title: string) => void;
  onOpenAddModal: (dateKey: string) => void;
  onEditTask: (task: PlannerTask) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export function WeeklySchedule({
  week,
  today,
  numeralMode,
  selectedDateKey,
  tasksByDate,
  salaryByDateKey,
  onSelectDay,
  onPrevWeek,
  onNextWeek,
  onQuickAddTask,
  onOpenAddModal,
  onEditTask,
  onToggleTask,
  onDeleteTask,
}: WeeklyScheduleProps) {
  const [draftByDate, setDraftByDate] = useState<Record<string, string>>({});

  const firstDay = week.days[0];
  const lastDay = week.days[week.days.length - 1];
  const rangeLabel = `${formatArabicDayMonth(firstDay.date, numeralMode)} – ${formatArabicDayMonth(lastDay.date, numeralMode)}`;
  const relativeLabel = getWeekRelativeLabel(week, today);

  const weekTasksCount = week.days.reduce(
    (sum, d) => sum + (tasksByDate[d.dateKey]?.length ?? 0),
    0
  );
  const weekCompletedCount = week.days.reduce(
    (sum, d) => sum + (tasksByDate[d.dateKey]?.filter((t) => t.completed).length ?? 0),
    0
  );

  const handleDraftSubmit = (dateKey: string) => {
    const val = (draftByDate[dateKey] ?? '').trim();
    if (!val) return;
    onQuickAddTask(dateKey, val);
    setDraftByDate((prev) => ({ ...prev, [dateKey]: '' }));
  };

  return (
    <section
      id="weekly-schedule"
      aria-label="جدول المهام الأسبوعي"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            جدول المهام اليومية خلال الأسبوع
          </h2>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {formatDigits(week.weekLabel, numeralMode)}
          </span>
          {relativeLabel && (
            <>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
                {relativeLabel}
              </span>
            </>
          )}
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="text-xs text-slate-700 dark:text-slate-300">{rangeLabel}</span>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="text-xs font-mono-num font-semibold text-teal-800 dark:text-teal-300">
            تم {formatDigits(weekCompletedCount, numeralMode)} من {formatDigits(weekTasksCount, numeralMode)}
          </span>
        </div>

        <div className="no-print flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={onPrevWeek}
            aria-label="الأسبوع السابق"
            className="h-8 px-2.5 flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span className="hidden sm:inline">السابق</span>
          </button>
          <button
            type="button"
            onClick={onNextWeek}
            aria-label="الأسبوع التالي"
            className="h-8 px-2.5 flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border-s border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">التالي</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table Column Header */}
      <div className="hidden md:grid grid-cols-12 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
        <div className="col-span-3 px-5 py-2.5 border-e border-slate-200 dark:border-slate-800">اليوم والتاريخ</div>
        <div className="col-span-7 px-5 py-2.5 border-e border-slate-200 dark:border-slate-800">المهام</div>
        <div className="col-span-2 px-4 py-2.5 text-center">إضافة مهمة</div>
      </div>

      {/* 7 Days Rows */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {week.days.map((day) => {
          const dayTasks = tasksByDate[day.dateKey] ?? [];
          const isSelected = day.dateKey === selectedDateKey;
          const salaryInfo = salaryByDateKey[day.dateKey];
          const dayDoneCount = dayTasks.filter((t) => t.completed).length;
          const draftValue = draftByDate[day.dateKey] ?? '';

          const rowSurface = isSelected
            ? 'bg-teal-50/45 dark:bg-teal-950/30'
            : day.isWeekend
            ? 'bg-slate-50/90 dark:bg-slate-800/40'
            : day.isToday
            ? 'bg-slate-50/70 dark:bg-slate-800/30'
            : 'bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-800/30';

          return (
            <div
              key={day.dateKey}
              onClick={() => onSelectDay(day.dateKey)}
              className={`grid grid-cols-1 md:grid-cols-12 transition-colors ${rowSurface}`}
            >
              {/* Day & Date Column */}
              <div className="md:col-span-3 px-4 sm:px-5 py-3.5 md:border-e border-slate-200 dark:border-slate-800 flex md:flex-col justify-between md:justify-start gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {ARABIC_WEEKDAYS[day.date.getDay()]}
                    </span>
                    {day.isWeekend && (
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        · عطلة
                      </span>
                    )}
                    {day.isToday && (
                      <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300">
                        · اليوم
                      </span>
                    )}
                    {dayTasks.length > 0 && (
                      <span
                        title="يوم مسجل به مهام"
                        className="font-mono-num text-lg font-extrabold text-teal-700 dark:text-teal-300 leading-none"
                      >
                        /
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 font-mono-num">
                    {formatArabicDayMonth(day.date, numeralMode)}
                  </div>
                  {salaryInfo && (
                    <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                      يوم صرف الراتب
                      {salaryInfo.wasShifted ? ' (مُقدّم)' : ''}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 md:mt-1.5">
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-mono-num">
                    {dayTasks.length > 0
                      ? `${formatDigits(dayDoneCount, numeralMode)}/${formatDigits(dayTasks.length, numeralMode)} تم`
                      : 'لا توجد مهام'}
                  </span>
                </div>
              </div>

              {/* Tasks List + Inline Quick Add Column */}
              <div className="md:col-span-7 px-4 sm:px-5 py-3.5 md:border-e border-slate-200 dark:border-slate-800 space-y-2">
                {dayTasks.length > 0 && (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {dayTasks.map((task) => (
                      <li
                        key={task.id}
                        className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3 group"
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleTask(task.id);
                            }}
                            aria-label={task.completed ? `إلغاء إتمام ${task.title}` : `تحديد ${task.title} كمكتمل`}
                            className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              task.completed
                                ? 'bg-teal-700 border-teal-700 text-white'
                                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-teal-700 dark:hover:border-teal-400'
                            }`}
                          >
                            {task.completed && <Check className="w-3.5 h-3.5" />}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm leading-snug break-words ${
                                task.completed
                                  ? 'line-through text-slate-500 dark:text-slate-400'
                                  : 'text-slate-900 dark:text-slate-100 font-medium'
                              }`}
                            >
                              {task.title}
                            </p>
                            {(task.time || task.category || task.priority !== 'عادي' || task.note) && (
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                                {task.time && (
                                  <span className="font-mono-num">
                                    {formatDigits(task.time, numeralMode)}
                                  </span>
                                )}
                                {task.time && <span className="text-slate-400" aria-hidden="true">·</span>}
                                <span className={CATEGORY_TEXT_STYLES[task.category]}>
                                  {task.category}
                                </span>
                                {task.priority !== 'عادي' && (
                                  <>
                                    <span className="text-slate-400" aria-hidden="true">·</span>
                                    <span
                                      className={
                                        task.priority === 'عاجل'
                                          ? 'text-red-700 dark:text-red-300 font-bold'
                                          : 'text-amber-700 dark:text-amber-300 font-bold'
                                      }
                                    >
                                      {task.priority}
                                    </span>
                                  </>
                                )}
                                {task.note && (
                                  <>
                                    <span className="text-slate-400" aria-hidden="true">·</span>
                                    <span className="truncate max-w-xs text-slate-600 dark:text-slate-300">
                                      {task.note}
                                    </span>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="no-print flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditTask(task);
                            }}
                            aria-label={`تعديل ${task.title}`}
                            className="p-1.5 rounded text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteTask(task.id);
                            }}
                            aria-label={`حذف ${task.title}`}
                            className="p-1.5 rounded text-slate-500 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Quick inline add row */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleDraftSubmit(day.dateKey);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="no-print flex items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    value={draftValue}
                    onChange={(e) =>
                      setDraftByDate((prev) => ({ ...prev, [day.dateKey]: e.target.value }))
                    }
                    placeholder={`أضف مهمة سريعة ليوم ${ARABIC_WEEKDAYS[day.date.getDay()]}...`}
                    aria-label={`أضف مهمة سريعة ليوم ${ARABIC_WEEKDAYS[day.date.getDay()]}`}
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-teal-700 dark:focus:border-teal-400 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!draftValue.trim()}
                    className="h-9 px-3 text-xs font-medium rounded-lg bg-slate-900 dark:bg-teal-700 text-white hover:bg-slate-800 dark:hover:bg-teal-600 disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    إضافة
                  </button>
                </form>
              </div>

              {/* Action / Detailed Add Column */}
              <div className="no-print md:col-span-2 px-4 py-3 flex md:flex-col items-center justify-between md:justify-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenAddModal(day.dateKey);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>مهمة مفصلة</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
