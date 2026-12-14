import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Plus, Search, X } from 'lucide-react';
import type { PlannerTask, ViewMode } from '../types/planner';
import {
  ARABIC_MONTHS,
  CATEGORY_DOT_COLORS,
  CATEGORY_TEXT_STYLES,
  formatDigits,
  parseDateKey,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface CommandPaletteProps {
  isOpen: boolean;
  numeralMode: NumeralMode;
  tasks: PlannerTask[];
  onClose: () => void;
  onSelectTaskDate: (dateKey: string) => void;
  onSwitchView: (mode: ViewMode) => void;
  onOpenNewTask: () => void;
}

export function CommandPalette({
  isOpen,
  numeralMode,
  tasks,
  onClose,
  onSelectTaskDate,
  onSwitchView,
  onOpenNewTask,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const matchingTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...tasks].sort((a, b) => b.dateKey.localeCompare(a.dateKey));
    if (!q) return sorted.slice(0, 8);
    return sorted
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.note?.toLowerCase().includes(q) ?? false) ||
          t.category.toLowerCase().includes(q) ||
          t.dateKey.includes(q)
      )
      .slice(0, 14);
  }, [tasks, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-900/55 dark:bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-label="البحث السريع في جميع المهام"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في جميع مهام السنة أو انتقل لقسم..."
            aria-label="ابحث في جميع المهام"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {/* Quick Actions */}
          <div className="p-2 bg-[#FAF9F6] dark:bg-slate-800/40">
            <p className="px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              إجراءات سريعة
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNewTask();
                }}
                className="px-2.5 py-2 rounded-lg text-xs font-semibold text-start theme-text hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>مهمة جديدة</span>
              </button>
              {(
                [
                  { id: 'today', label: 'عرض اليوم' },
                  { id: 'week', label: 'عرض الأسبوع' },
                  { id: 'month', label: 'عرض الشهر' },
                  { id: 'year', label: 'عرض السنة' },
                  { id: 'salary', label: 'تذكير الراتب' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSwitchView(item.id);
                    onClose();
                  }}
                  className="px-2.5 py-2 rounded-lg text-xs font-medium text-start text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Matching Tasks Across Whole Year */}
          <div className="p-2">
            <p className="px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {query.trim() ? 'نتائج البحث في المهام' : 'أحدث المهام المسجلة'}
            </p>
            {matchingTasks.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                لا توجد مهام مطابقة لكلمة البحث.
              </p>
            ) : (
              <ul className="space-y-0.5">
                {matchingTasks.map((task) => {
                  const d = parseDateKey(task.dateKey);
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTaskDate(task.dateKey);
                          onClose();
                        }}
                        className="w-full px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${CATEGORY_DOT_COLORS[task.category]}`}
                              aria-hidden="true"
                            />
                            <span
                              className={`text-sm truncate ${
                                task.completed
                                  ? 'line-through text-slate-500 dark:text-slate-400'
                                  : 'font-semibold text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {task.title}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 ps-4">
                            <span className={CATEGORY_TEXT_STYLES[task.category]}>
                              {task.category}
                            </span>
                            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              {formatDigits(d.getDate(), numeralMode)} {ARABIC_MONTHS[d.getMonth()]}{' '}
                              {formatDigits(d.getFullYear(), numeralMode)}
                            </span>
                          </div>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
