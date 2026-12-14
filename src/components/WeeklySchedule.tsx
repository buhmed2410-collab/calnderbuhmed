import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Columns3,
  GripVertical,
  Pencil,
  Plus,
  Rows3,
  Trash2,
} from 'lucide-react';
import type { CalendarWeek, PlannerTask, SalaryInfo, WeeklyDisplayMode } from '../types/planner';
import {
  ARABIC_WEEKDAYS,
  CATEGORY_DOT_COLORS,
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
  displayMode: WeeklyDisplayMode;
  selectedDateKey: string;
  tasksByDate: Record<string, PlannerTask[]>;
  salaryByDateKey: Record<string, SalaryInfo>;
  onChangeDisplayMode: (mode: WeeklyDisplayMode) => void;
  onSelectDay: (dateKey: string) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onQuickAddTask: (dateKey: string, title: string) => void;
  onOpenAddModal: (dateKey: string) => void;
  onEditTask: (task: PlannerTask) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onMoveTaskDate: (taskId: string, newDateKey: string) => void;
}

export function WeeklySchedule({
  week,
  today,
  numeralMode,
  displayMode,
  selectedDateKey,
  tasksByDate,
  salaryByDateKey,
  onChangeDisplayMode,
  onSelectDay,
  onPrevWeek,
  onNextWeek,
  onQuickAddTask,
  onOpenAddModal,
  onEditTask,
  onToggleTask,
  onDeleteTask,
  onMoveTaskDate,
}: WeeklyScheduleProps) {
  const [draftByDate, setDraftByDate] = useState<Record<string, string>>({});
  const [dragOverDateKey, setDragOverDateKey] = useState<string | null>(null);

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
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            جدول المهام الأسبوعي
          </h2>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {formatDigits(week.weekLabel, numeralMode)}
          </span>
          {relativeLabel && (
            <>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-xs font-bold theme-text">{relativeLabel}</span>
            </>
          )}
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="text-xs text-slate-700 dark:text-slate-300">{rangeLabel}</span>
          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="text-xs font-mono-num font-bold theme-text">
            تم {formatDigits(weekCompletedCount, numeralMode)} من {formatDigits(weekTasksCount, numeralMode)}
          </span>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {/* Kanban Columns vs Table Toggle */}
          <div
            role="group"
            aria-label="نمط عرض الأسبوع"
            className="flex items-center gap-0.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onChangeDisplayMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                displayMode === 'kanban'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>أعمدة</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayMode('table')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                displayMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>جدول</span>
            </button>
          </div>

          {/* Prev / Next Week */}
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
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
      </div>

      {/* Mode 1: 7-Column Kanban Board */}
      {displayMode === 'kanban' ? (
        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {week.days.map((day) => {
            const dayTasks = tasksByDate[day.dateKey] ?? [];
            const isSelected = day.dateKey === selectedDateKey;
            const salaryInfo = salaryByDateKey[day.dateKey];
            const isDropTarget = dragOverDateKey === day.dateKey;
            const draftValue = draftByDate[day.dateKey] ?? '';

            return (
              <div
                key={day.dateKey}
                onClick={() => onSelectDay(day.dateKey)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverDateKey !== day.dateKey) setDragOverDateKey(day.dateKey);
                }}
                onDragLeave={() => {
                  if (dragOverDateKey === day.dateKey) setDragOverDateKey(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverDateKey(null);
                  const draggedTaskId = e.dataTransfer.getData('text/plain');
                  if (draggedTaskId) onMoveTaskDate(draggedTaskId, day.dateKey);
                }}
                className={`rounded-xl border p-3 flex flex-col justify-between min-h-[240px] transition-colors ${
                  isDropTarget
                    ? 'border-emerald-500 border-dashed bg-emerald-50/50 dark:bg-emerald-950/40'
                    : isSelected
                    ? 'theme-border-ring border-transparent bg-white dark:bg-slate-900'
                    : day.isWeekend
                    ? 'border-slate-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-800/45'
                    : 'border-slate-200 dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/60'
                }`}
              >
                <div>
                  {/* Column Header */}
                  <div className="pb-2.5 mb-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-1.5">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {ARABIC_WEEKDAYS[day.date.getDay()]}
                        </span>
                        {day.isToday && (
                          <span className="text-[10px] font-bold theme-text">· اليوم</span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300 mt-0.5">
                        {formatArabicDayMonth(day.date, numeralMode)}
                      </div>
                      {salaryInfo && (
                        <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                          راتب {salaryInfo.wasShifted ? '(مُقدّم)' : ''}
                        </div>
                      )}
                    </div>

                    {dayTasks.length > 0 && (
                      <span className="font-mono-num text-base font-extrabold theme-text leading-none">
                        /
                      </span>
                    )}
                  </div>

                  {/* Column Tasks */}
                  {dayTasks.length === 0 ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 py-4 text-center">
                      لا توجد مهام
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {dayTasks.map((task) => (
                        <li
                          key={task.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', task.id);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          className="group bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-lg p-2 space-y-1.5 cursor-grab active:cursor-grabbing"
                        >
                          <div className="flex items-start gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleTask(task.id);
                              }}
                              aria-label={task.completed ? `إلغاء إتمام ${task.title}` : `تحديد ${task.title} كمكتمل`}
                              className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                task.completed
                                  ? 'theme-bg-solid border-transparent text-white'
                                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {task.completed && <Check className="w-2.5 h-2.5" />}
                            </button>

                            <p
                              className={`text-xs leading-snug flex-1 break-words ${
                                task.completed
                                  ? 'line-through text-slate-500 dark:text-slate-400'
                                  : 'text-slate-900 dark:text-slate-100 font-semibold'
                              }`}
                            >
                              {task.title}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-1 pt-0.5">
                            <div className="flex items-center gap-1.5 text-[10px]">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT_COLORS[task.category]}`}
                                aria-hidden="true"
                              />
                              <span className={CATEGORY_TEXT_STYLES[task.category]}>
                                {task.category}
                              </span>
                            </div>

                            <div className="no-print flex items-center gap-0.5 opacity-80 group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditTask(task);
                                }}
                                aria-label={`تعديل ${task.title}`}
                                className="p-1 rounded text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteTask(task.id);
                                }}
                                aria-label={`حذف ${task.title}`}
                                className="p-1 rounded text-slate-500 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Column Footer Quick Add */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleDraftSubmit(day.dateKey);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="no-print mt-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={draftValue}
                      onChange={(e) =>
                        setDraftByDate((prev) => ({ ...prev, [day.dateKey]: e.target.value }))
                      }
                      placeholder="إضافة سريعة..."
                      aria-label={`إضافة مهمة ليوم ${ARABIC_WEEKDAYS[day.date.getDay()]}`}
                      className="flex-1 min-w-0 h-8 px-2 text-[11px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => onOpenAddModal(day.dateKey)}
                      title="إضافة مهمة مفصلة"
                      aria-label={`إضافة مهمة مفصلة ليوم ${ARABIC_WEEKDAYS[day.date.getDay()]}`}
                      className="h-8 w-8 flex items-center justify-center rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            );
          })}
        </div>
      ) : (
        /* Mode 2: Structured Table View */
        <>
          <div className="hidden md:grid grid-cols-12 bg-[#FAF9F6] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
            <div className="col-span-3 px-5 py-2.5 border-e border-slate-200 dark:border-slate-800">اليوم والتاريخ</div>
            <div className="col-span-7 px-5 py-2.5 border-e border-slate-200 dark:border-slate-800">المهام (اسحب لنقل اليوم)</div>
            <div className="col-span-2 px-4 py-2.5 text-center">إضافة مهمة</div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {week.days.map((day) => {
              const dayTasks = tasksByDate[day.dateKey] ?? [];
              const isSelected = day.dateKey === selectedDateKey;
              const salaryInfo = salaryByDateKey[day.dateKey];
              const dayDoneCount = dayTasks.filter((t) => t.completed).length;
              const draftValue = draftByDate[day.dateKey] ?? '';
              const isDropTarget = dragOverDateKey === day.dateKey;

              const rowSurface = isDropTarget
                ? 'bg-emerald-50/60 dark:bg-emerald-950/40'
                : isSelected
                ? 'theme-bg-soft'
                : day.isWeekend
                ? 'bg-stone-50/90 dark:bg-slate-800/40'
                : 'bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-800/30';

              return (
                <div
                  key={day.dateKey}
                  onClick={() => onSelectDay(day.dateKey)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverDateKey !== day.dateKey) setDragOverDateKey(day.dateKey);
                  }}
                  onDragLeave={() => {
                    if (dragOverDateKey === day.dateKey) setDragOverDateKey(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverDateKey(null);
                    const draggedTaskId = e.dataTransfer.getData('text/plain');
                    if (draggedTaskId) onMoveTaskDate(draggedTaskId, day.dateKey);
                  }}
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
                          <span className="text-[11px] font-bold theme-text">· اليوم</span>
                        )}
                        {dayTasks.length > 0 && (
                          <span
                            title="يوم مسجل به مهام"
                            className="font-mono-num text-lg font-extrabold theme-text leading-none"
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
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', task.id);
                              e.dataTransfer.effectAllowed = 'move';
                            }}
                            className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3 group cursor-grab active:cursor-grabbing"
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <GripVertical
                                className="no-print w-3.5 h-3.5 mt-1 text-slate-400 shrink-0"
                                aria-hidden="true"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleTask(task.id);
                                }}
                                aria-label={task.completed ? `إلغاء إتمام ${task.title}` : `تحديد ${task.title} كمكتمل`}
                                className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  task.completed
                                    ? 'theme-bg-solid border-transparent text-white'
                                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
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
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                                  {task.time && (
                                    <>
                                      <span className="font-mono-num">
                                        {formatDigits(task.time, numeralMode)}
                                      </span>
                                      <span className="text-slate-400" aria-hidden="true">·</span>
                                    </>
                                  )}
                                  <span className="inline-flex items-center gap-1">
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT_COLORS[task.category]}`}
                                      aria-hidden="true"
                                    />
                                    <span className={CATEGORY_TEXT_STYLES[task.category]}>
                                      {task.category}
                                    </span>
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
                        className="flex-1 h-9 px-3 text-xs bg-[#F4F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900"
                      />
                      <button
                        type="submit"
                        disabled={!draftValue.trim()}
                        className="h-9 px-3 text-xs font-semibold rounded-lg theme-bg-solid text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        إضافة
                      </button>
                    </form>
                  </div>

                  <div className="no-print md:col-span-2 px-4 py-3 flex md:flex-col items-center justify-between md:justify-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenAddModal(day.dateKey);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold theme-text theme-bg-soft rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>مهمة مفصلة</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
