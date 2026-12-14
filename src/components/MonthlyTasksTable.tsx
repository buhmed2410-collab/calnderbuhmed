import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { PlannerTask } from '../types/planner';
import {
  ARABIC_MONTHS,
  ARABIC_WEEKDAYS,
  CATEGORY_DOT_COLORS,
  CATEGORY_TEXT_STYLES,
  formatDigits,
  parseDateKey,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface MonthlyTasksTableProps {
  viewYear: number;
  viewMonth: number;
  numeralMode: NumeralMode;
  tasks: PlannerTask[];
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onJumpToDate: (dateKey: string) => void;
  onOpenAddModal: () => void;
  onEditTask: (task: PlannerTask) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

type StatusFilter = 'all' | 'pending' | 'completed';

export function MonthlyTasksTable({
  viewYear,
  viewMonth,
  numeralMode,
  tasks,
  isCollapsed,
  onToggleCollapse,
  onJumpToDate,
  onOpenAddModal,
  onEditTask,
  onToggleTask,
  onDeleteTask,
}: MonthlyTasksTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;

  const monthTasks = useMemo(() => {
    return tasks
      .filter((t) => t.dateKey.startsWith(monthPrefix))
      .sort((a, b) => {
        if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey);
        if (a.time && b.time) return a.time.localeCompare(b.time);
        return a.createdAt - b.createdAt;
      });
  }, [tasks, monthPrefix]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return monthTasks.filter((task) => {
      if (statusFilter === 'pending' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (!q) return true;
      return (
        task.title.toLowerCase().includes(q) ||
        (task.note?.toLowerCase().includes(q) ?? false) ||
        task.category.toLowerCase().includes(q)
      );
    });
  }, [monthTasks, searchQuery, statusFilter]);

  const completedCount = monthTasks.filter((t) => t.completed).length;

  const handleExportCsv = () => {
    const headers = ['التاريخ', 'اليوم', 'المهمة', 'الوقت', 'التصنيف', 'الأولوية', 'ملاحظة', 'تم'];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows = monthTasks.map((t) => {
      const dateObj = parseDateKey(t.dateKey);
      return [
        t.dateKey,
        ARABIC_WEEKDAYS[dateObj.getDay()],
        t.title,
        t.time ?? '',
        t.category,
        t.priority,
        t.note ?? '',
        t.completed ? 'نعم' : 'لا',
      ]
        .map(escapeCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `planner-${viewYear}-${String(viewMonth + 1).padStart(2, '0')}.csv`;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <section
      id="monthly-tasks"
      aria-label="جدول مهام الشهر"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            مهام شهر {ARABIC_MONTHS[viewMonth]} {formatDigits(viewYear, numeralMode)}
          </h2>
          <span className="font-mono-num text-xs font-bold text-teal-800 dark:text-teal-300">
            ({formatDigits(monthTasks.length, numeralMode)})
          </span>
          {monthTasks.length > 0 && (
            <>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-xs text-slate-700 dark:text-slate-300 font-mono-num">
                المكتمل {formatDigits(completedCount, numeralMode)} من {formatDigits(monthTasks.length, numeralMode)}
              </span>
            </>
          )}
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {!isCollapsed && (
            <>
              {/* Search */}
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث في المهام..."
                  aria-label="بحث في مهام الشهر"
                  className="h-9 ps-8 pe-3 w-44 sm:w-52 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-teal-700"
                />
              </div>

              {/* Filter tabs */}
              <div
                role="group"
                aria-label="تصفية حالة المهام"
                className="flex items-center gap-0.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
              >
                {(
                  [
                    { key: 'all', label: 'الكل' },
                    { key: 'pending', label: 'قيد التنفيذ' },
                    { key: 'completed', label: 'مكتملة' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === tab.key
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {monthTasks.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير CSV</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!isCollapsed}
            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {isCollapsed ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>إظهار القائمة</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>طي القائمة</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Body */}
      {!isCollapsed && (
        <>
          {monthTasks.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                لا توجد مهام مسجلة في شهر {ARABIC_MONTHS[viewMonth]} {formatDigits(viewYear, numeralMode)} حتى الآن
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 mb-4">
                عند تسجيل أي مهمة ستظهر هنا وتظهر علامة{' '}
                <strong className="font-mono-num text-teal-700 dark:text-teal-300">/</strong> تلقائياً في التقويم الشهري والسنوي.
              </p>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>تسجيل أول مهمة</span>
              </button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-600 dark:text-slate-300">
              لا توجد نتائج مطابقة للبحث أو التصفية الحالية.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 text-start">
                    <th className="py-2.5 px-5 w-40">التاريخ</th>
                    <th className="py-2.5 px-4">المهام</th>
                    <th className="py-2.5 px-4 w-44">التصنيف والأولوية</th>
                    <th className="py-2.5 px-4 w-28 text-center">تم</th>
                    <th className="no-print py-2.5 px-4 w-24 text-center">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredTasks.map((task) => {
                    const d = parseDateKey(task.dateKey);
                    return (
                      <tr
                        key={task.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-3 px-5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onJumpToDate(task.dateKey)}
                            className="text-start hover:underline cursor-pointer"
                          >
                            <div className="font-mono-num text-xs font-bold text-teal-800 dark:text-teal-300">
                              {formatDigits(d.getDate(), numeralMode)} {ARABIC_MONTHS[d.getMonth()]}
                            </div>
                            <div className="text-[11px] text-slate-700 dark:text-slate-300">
                              {ARABIC_WEEKDAYS[d.getDay()]}
                              {task.time ? ` · ${formatDigits(task.time, numeralMode)}` : ''}
                            </div>
                          </button>
                        </td>

                        <td className="py-3 px-4">
                          <div
                            className={
                              task.completed
                                ? 'line-through text-slate-500 dark:text-slate-400'
                                : 'font-semibold text-slate-900 dark:text-slate-100'
                            }
                          >
                            {task.title}
                          </div>
                          {task.note && (
                            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                              {task.note}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-xs whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full ${CATEGORY_DOT_COLORS[task.category]}`}
                              aria-hidden="true"
                            />
                            <span className={CATEGORY_TEXT_STYLES[task.category]}>
                              {task.category}
                            </span>
                          </span>
                          {task.priority !== 'عادي' && (
                            <>
                              <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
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
                        </td>

                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              task.completed
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {task.completed && <Check className="w-3.5 h-3.5" />}
                            <span>{task.completed ? 'مكتملة' : 'قيد التنفيذ'}</span>
                          </button>
                        </td>

                        <td className="no-print py-3 px-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditTask(task)}
                              aria-label={`تعديل ${task.title}`}
                              className="p-1.5 rounded text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTask(task.id)}
                              aria-label={`حذف ${task.title}`}
                              className="p-1.5 rounded text-slate-500 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
