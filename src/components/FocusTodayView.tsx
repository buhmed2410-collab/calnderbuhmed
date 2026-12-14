import { useState } from 'react';
import { ArrowRightLeft, Check, ClockAlert, Pencil, Plus, Trash2 } from 'lucide-react';
import type { NextSalaryStatus, PlannerTask, SalaryInfo } from '../types/planner';
import {
  ARABIC_MONTHS,
  CATEGORY_DOT_COLORS,
  CATEGORY_TEXT_STYLES,
  formatArabicFullDate,
  formatDigits,
  parseDateKey,
  type NumeralMode,
} from '../utils/dateAndSalary';
import { SalaryReminderPanel } from './SalaryReminderPanel';

interface FocusTodayViewProps {
  today: Date;
  todayKey: string;
  numeralMode: NumeralMode;
  todayTasks: PlannerTask[];
  overdueTasks: PlannerTask[];
  salaryStatus: NextSalaryStatus;
  viewedMonthSalary: SalaryInfo;
  onQuickAddToday: (title: string) => void;
  onOpenAddModal: () => void;
  onEditTask: (task: PlannerTask) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onMoveTaskToToday: (id: string) => void;
  onJumpToSalaryDate: (info: SalaryInfo) => void;
}

export function FocusTodayView({
  today,
  numeralMode,
  todayTasks,
  overdueTasks,
  salaryStatus,
  viewedMonthSalary,
  onQuickAddToday,
  onOpenAddModal,
  onEditTask,
  onToggleTask,
  onDeleteTask,
  onMoveTaskToToday,
  onJumpToSalaryDate,
}: FocusTodayViewProps) {
  const [draft, setDraft] = useState('');

  const completedToday = todayTasks.filter((t) => t.completed).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onQuickAddToday(draft);
    setDraft('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Today Focus Area */}
      <div className="lg:col-span-8 space-y-6">
        <section
          aria-label="تركيز اليوم"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-300">وضع التركيز اليومي</p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {formatArabicFullDate(today, numeralMode)}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono-num font-bold theme-text">
                تم {formatDigits(completedToday, numeralMode)} من {formatDigits(todayTasks.length, numeralMode)}
              </span>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white theme-bg-solid rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>مهمة مفصلة</span>
              </button>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="ما المهمة الأساسية التي تريد إنجازها اليوم؟"
                aria-label="إضافة مهمة لليوم"
                className="flex-1 h-11 px-4 text-sm bg-[#F4F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="h-11 px-5 text-xs font-semibold text-white theme-bg-solid disabled:opacity-35 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                تسجيل لليوم
              </button>
            </form>

            {todayTasks.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  يومك خالٍ من المهام المسجلة حتى الآن
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  أضف مهامك هنا وستظهر علامة <strong className="font-mono-num theme-text">/</strong> على تاريخ اليوم في التقويم تلقائياً.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {todayTasks.map((task) => (
                  <li key={task.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        aria-label={task.completed ? `إلغاء إتمام ${task.title}` : `إتمام ${task.title}`}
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
                          className={`text-sm ${
                            task.completed
                              ? 'line-through text-slate-500 dark:text-slate-400'
                              : 'font-semibold text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {task.time && (
                            <>
                              <span className="font-mono-num">{formatDigits(task.time, numeralMode)}</span>
                              <span className="text-slate-400" aria-hidden="true">·</span>
                            </>
                          )}
                          <span className="inline-flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${CATEGORY_DOT_COLORS[task.category]}`} />
                            <span className={CATEGORY_TEXT_STYLES[task.category]}>{task.category}</span>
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
                              <span>{task.note}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`تعديل ${task.title}`}
                        className="p-1.5 rounded text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`حذف ${task.title}`}
                        className="p-1.5 rounded text-slate-500 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Overdue / Unfinished Previous Tasks */}
        <section
          aria-label="المهام الفائتة والمتأخرة"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClockAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                المهام غير المنجزة من أيام سابقة
              </h3>
            </div>
            <span className="font-mono-num text-xs font-bold text-amber-700 dark:text-amber-300">
              {formatDigits(overdueTasks.length, numeralMode)}
            </span>
          </div>

          {overdueTasks.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-600 dark:text-slate-300">
              ممتاز — لا توجد أي مهام متأخرة من الأيام السابقة.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {overdueTasks.map((task) => {
                const d = parseDateKey(task.dateKey);
                return (
                  <li key={task.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        aria-label={`إتمام ${task.title}`}
                        className="w-4.5 h-4.5 rounded border border-slate-300 dark:border-slate-600 hover:border-teal-700 flex items-center justify-center shrink-0 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {formatDigits(d.getDate(), numeralMode)} {ARABIC_MONTHS[d.getMonth()]}{' '}
                          {formatDigits(d.getFullYear(), numeralMode)}
                          <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                          <span className={CATEGORY_TEXT_STYLES[task.category]}>{task.category}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onMoveTaskToToday(task.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold theme-text theme-bg-soft rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      <span>ترحيل لليوم</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Right / Side Column: Salary Countdown */}
      <div className="lg:col-span-4">
        <SalaryReminderPanel
          salaryStatus={salaryStatus}
          viewedMonthSalary={viewedMonthSalary}
          numeralMode={numeralMode}
          onJumpToSalaryDate={onJumpToSalaryDate}
        />
      </div>
    </div>
  );
}
