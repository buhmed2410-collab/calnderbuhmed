import { useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type { PlannerTask, SalaryInfo } from '../types/planner';
import {
  CATEGORY_DOT_COLORS,
  CATEGORY_TEXT_STYLES,
  formatArabicFullDate,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface MobileDaySheetProps {
  isOpen: boolean;
  dateKey: string;
  dateObj: Date;
  numeralMode: NumeralMode;
  dayTasks: PlannerTask[];
  salaryInfo?: SalaryInfo;
  onClose: () => void;
  onQuickAdd: (dateKey: string, title: string) => void;
  onOpenFullModal: (dateKey: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export function MobileDaySheet({
  isOpen,
  dateKey,
  dateObj,
  numeralMode,
  dayTasks,
  salaryInfo,
  onClose,
  onQuickAdd,
  onOpenFullModal,
  onToggleTask,
  onDeleteTask,
}: MobileDaySheetProps) {
  const [draft, setDraft] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onQuickAdd(dateKey, draft);
    setDraft('');
  };

  return (
    <div
      className="lg:hidden fixed inset-0 z-40 bg-slate-900/45 flex items-end"
      role="dialog"
      aria-modal="true"
      aria-label="مهام اليوم المحدد"
      onClick={onClose}
    >
      <div
        className="w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 rounded-t-2xl p-4 pb-6 space-y-3 max-h-[75vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {formatArabicFullDate(dateObj, numeralMode)}
            </h3>
            {salaryInfo && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mt-0.5">
                يصادف هذا اليوم موعد صرف الراتب
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullModal(dateKey);
              }}
              className="px-2.5 py-1.5 text-xs font-semibold theme-text theme-bg-soft rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>مفصلة</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {dayTasks.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300 py-2">
            لا توجد مهام لهذا اليوم. سجّل مهمة الآن لتظهر علامة{' '}
            <strong className="font-mono-num theme-text">/</strong> في التقويم.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {dayTasks.map((task) => (
              <li key={task.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={task.completed ? `إلغاء إتمام ${task.title}` : `إتمام ${task.title}`}
                    className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                      task.completed
                        ? 'theme-bg-solid border-transparent text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-xs truncate ${
                        task.completed
                          ? 'line-through text-slate-500 dark:text-slate-400'
                          : 'font-semibold text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px]">
                      <span className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT_COLORS[task.category]}`} />
                      <span className={CATEGORY_TEXT_STYLES[task.category]}>{task.category}</span>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`حذف ${task.title}`}
                  className="p-1.5 rounded text-slate-500 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="أضف مهمة سريعة..."
            className="flex-1 h-10 px-3 text-xs bg-[#F4F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="h-10 px-4 text-xs font-semibold text-white theme-bg-solid disabled:opacity-35 rounded-lg cursor-pointer"
          >
            تسجيل
          </button>
        </form>
      </div>
    </div>
  );
}
