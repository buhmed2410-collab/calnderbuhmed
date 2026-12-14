import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { PlannerTask, TaskCategory, TaskPriority } from '../types/planner';
import type { NewTaskInput } from '../hooks/usePlannerTasks';

interface TaskModalProps {
  isOpen: boolean;
  initialDateKey: string;
  editingTask: PlannerTask | null;
  onClose: () => void;
  onSave: (input: NewTaskInput, editingId?: string) => void;
}

const CATEGORIES: TaskCategory[] = ['عمل', 'شخصي', 'مالي', 'عائلة', 'أخرى'];
const PRIORITIES: TaskPriority[] = ['عادي', 'مهم', 'عاجل'];

export function TaskModal({
  isOpen,
  initialDateKey,
  editingTask,
  onClose,
  onSave,
}: TaskModalProps) {
  const [dateKey, setDateKey] = useState(initialDateKey);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [category, setCategory] = useState<TaskCategory>('عمل');
  const [priority, setPriority] = useState<TaskPriority>('عادي');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setDateKey(editingTask.dateKey);
      setTitle(editingTask.title);
      setTime(editingTask.time ?? '');
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setNote(editingTask.note ?? '');
    } else {
      setDateKey(initialDateKey);
      setTitle('');
      setTime('');
      setCategory('عمل');
      setPriority('عادي');
      setNote('');
    }
  }, [isOpen, initialDateKey, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dateKey) return;
    onSave(
      {
        dateKey,
        title,
        time: time || undefined,
        category,
        priority,
        note: note || undefined,
      },
      editingTask?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 dark:bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="task-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
            {editingTask ? 'تعديل المهمة' : 'إضافة مهمة جديدة'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              عنوان المهمة
            </label>
            <input
              id="task-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: مراجعة الفواتير الشهرية"
              className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-date" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                التاريخ
              </label>
              <input
                id="task-date"
                type="date"
                required
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono-num bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <label htmlFor="task-time" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                الوقت (اختياري)
              </label>
              <input
                id="task-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono-num bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-category" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                التصنيف
              </label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700 cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                الأولوية
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700 cursor-pointer"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="task-note" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              ملاحظات (اختياري)
            </label>
            <textarea
              id="task-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="تفاصيل إضافية للمهمة..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-teal-700 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
            >
              {editingTask ? 'حفظ التعديلات' : 'تسجيل المهمة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
