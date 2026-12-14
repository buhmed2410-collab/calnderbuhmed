import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, CalendarRange, Check, Moon, Plus, Sun, Trash2 } from 'lucide-react';
import { AnnualOverview } from './components/AnnualOverview';
import { MonthlyCalendar } from './components/MonthlyCalendar';
import { MonthlyTasksTable } from './components/MonthlyTasksTable';
import { SalaryReminderPanel } from './components/SalaryReminderPanel';
import { TaskModal } from './components/TaskModal';
import { WeeklySchedule } from './components/WeeklySchedule';
import { usePlannerTasks, type NewTaskInput } from './hooks/usePlannerTasks';
import type { PlannerTask, SalaryInfo } from './types/planner';
import {
  ARABIC_MONTHS,
  CATEGORY_TEXT_STYLES,
  addDays,
  findWeekIndexForDate,
  formatArabicFullDate,
  formatDigits,
  formatRemainingDaysLabel,
  getCalendarGrid,
  getMonthSalaryInfo,
  getNextSalaryStatus,
  normalizeLocalDate,
  parseDateKey,
  toDateKey,
  type NumeralMode,
} from './utils/dateAndSalary';

type ViewMode = 'monthly' | 'annual';

const THEME_STORAGE_KEY = 'ar_planner_theme_v1';
const NUMERAL_STORAGE_KEY = 'ar_planner_numerals_v1';

export default function App() {
  const [today, setToday] = useState<Date>(() => normalizeLocalDate(new Date()));

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [numeralMode, setNumeralMode] = useState<NumeralMode>(() => {
    try {
      return localStorage.getItem(NUMERAL_STORAGE_KEY) === 'arab' ? 'arab' : 'latn';
    } catch {
      return 'latn';
    }
  });

  const [viewMode, setViewMode] = useState<ViewMode>('monthly');
  const [isMonthlyTableCollapsed, setIsMonthlyTableCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(NUMERAL_STORAGE_KEY, numeralMode);
    } catch {
      // ignore
    }
  }, [numeralMode]);

  useEffect(() => {
    const syncToday = () => {
      const current = normalizeLocalDate(new Date());
      setToday((prev) => (toDateKey(prev) === toDateKey(current) ? prev : current));
    };
    const interval = window.setInterval(syncToday, 60_000);
    document.addEventListener('visibilitychange', syncToday);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', syncToday);
    };
  }, []);

  const todayKey = toDateKey(today);

  const [viewYear, setViewYear] = useState<number>(() => today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => todayKey);

  const weeks = useMemo(
    () => getCalendarGrid(viewYear, viewMonth, today),
    [viewYear, viewMonth, today]
  );

  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(() =>
    findWeekIndexForDate(getCalendarGrid(today.getFullYear(), today.getMonth(), today), todayKey)
  );

  const { tasks, tasksByDate, addTask, updateTask, toggleTask, deleteTask } = usePlannerTasks();

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDateKey, setModalDateKey] = useState(todayKey);
  const [editingTask, setEditingTask] = useState<PlannerTask | null>(null);

  // Selected day quick input
  const [selectedDayDraft, setSelectedDayDraft] = useState('');

  const handleOpenAddModal = useCallback(
    (dateKey: string = selectedDateKey) => {
      setEditingTask(null);
      setModalDateKey(dateKey);
      setIsModalOpen(true);
    },
    [selectedDateKey]
  );

  // Global keyboard shortcut: press "N" (when not typing in an input/textarea/select) to open Add Task
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'n' || e.key === 'N' || e.key === 'ى') {
        e.preventDefault();
        handleOpenAddModal(selectedDateKey);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, selectedDateKey, handleOpenAddModal]);

  // Salary calculations
  const salaryStatus = useMemo(() => getNextSalaryStatus(today), [today]);
  const viewedMonthSalary = useMemo(
    () => getMonthSalaryInfo(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const salaryByDateKey = useMemo(() => {
    const map: Record<string, SalaryInfo> = {};
    for (const offset of [-1, 0, 1]) {
      const d = new Date(viewYear, viewMonth + offset, 1);
      const info = getMonthSalaryInfo(d.getFullYear(), d.getMonth());
      map[info.adjustedDateKey] = info;
    }
    return map;
  }, [viewYear, viewMonth]);

  const activeWeek = weeks[selectedWeekIndex] ?? weeks[0];

  const handleChangeMonth = (newYear: number, newMonth: number) => {
    setViewYear(newYear);
    setViewMonth(newMonth);
    const nextWeeks = getCalendarGrid(newYear, newMonth, today);
    const firstDayOfNewMonthKey = toDateKey(new Date(newYear, newMonth, 1));
    const idx = findWeekIndexForDate(nextWeeks, firstDayOfNewMonthKey);
    setSelectedWeekIndex(idx);
    setSelectedDateKey(firstDayOfNewMonthKey);
  };

  const handleGoToday = () => {
    const y = today.getFullYear();
    const m = today.getMonth();
    setViewYear(y);
    setViewMonth(m);
    const nextWeeks = getCalendarGrid(y, m, today);
    setSelectedWeekIndex(findWeekIndexForDate(nextWeeks, todayKey));
    setSelectedDateKey(todayKey);
  };

  const handleJumpNextWeek = () => {
    const nextWeekDate = addDays(today, 7);
    const y = nextWeekDate.getFullYear();
    const m = nextWeekDate.getMonth();
    const nextKey = toDateKey(nextWeekDate);
    setViewYear(y);
    setViewMonth(m);
    const nextWeeks = getCalendarGrid(y, m, today);
    setSelectedWeekIndex(findWeekIndexForDate(nextWeeks, nextKey));
    setSelectedDateKey(nextKey);
  };

  const handleSelectWeek = (weekIdx: number) => {
    setSelectedWeekIndex(weekIdx);
    const targetWeek = weeks[weekIdx];
    if (targetWeek && !targetWeek.days.some((d) => d.dateKey === selectedDateKey)) {
      const preferred = targetWeek.days.find((d) => d.isCurrentMonth) ?? targetWeek.days[0];
      if (preferred) setSelectedDateKey(preferred.dateKey);
    }
  };

  const handleSelectDay = (dateKey: string, weekIdx?: number) => {
    const parsed = parseDateKey(dateKey);
    if (parsed.getFullYear() !== viewYear || parsed.getMonth() !== viewMonth) {
      const y = parsed.getFullYear();
      const m = parsed.getMonth();
      setViewYear(y);
      setViewMonth(m);
      const nextWeeks = getCalendarGrid(y, m, today);
      setSelectedWeekIndex(findWeekIndexForDate(nextWeeks, dateKey));
    } else if (typeof weekIdx === 'number') {
      setSelectedWeekIndex(weekIdx);
    } else {
      setSelectedWeekIndex(findWeekIndexForDate(weeks, dateKey));
    }
    setSelectedDateKey(dateKey);
  };

  const handlePrevWeek = () => {
    if (selectedWeekIndex > 0) {
      handleSelectWeek(selectedWeekIndex - 1);
    } else {
      const prevMonthDate = new Date(viewYear, viewMonth - 1, 1);
      const y = prevMonthDate.getFullYear();
      const m = prevMonthDate.getMonth();
      const prevWeeks = getCalendarGrid(y, m, today);
      setViewYear(y);
      setViewMonth(m);
      const lastWeekIdx = prevWeeks.length - 1;
      setSelectedWeekIndex(lastWeekIdx);
      setSelectedDateKey(prevWeeks[lastWeekIdx].days[0].dateKey);
    }
  };

  const handleNextWeek = () => {
    if (selectedWeekIndex < weeks.length - 1) {
      handleSelectWeek(selectedWeekIndex + 1);
    } else {
      const nextMonthDate = new Date(viewYear, viewMonth + 1, 1);
      const y = nextMonthDate.getFullYear();
      const m = nextMonthDate.getMonth();
      const nextWeeks = getCalendarGrid(y, m, today);
      setViewYear(y);
      setViewMonth(m);
      setSelectedWeekIndex(0);
      setSelectedDateKey(nextWeeks[0].days[0].dateKey);
    }
  };

  const handleJumpToSalaryDate = (salaryInfo: SalaryInfo) => {
    setViewMode('monthly');
    setViewYear(salaryInfo.year);
    setViewMonth(salaryInfo.month);
    const nextWeeks = getCalendarGrid(salaryInfo.year, salaryInfo.month, today);
    setSelectedWeekIndex(findWeekIndexForDate(nextWeeks, salaryInfo.adjustedDateKey));
    setSelectedDateKey(salaryInfo.adjustedDateKey);
    window.setTimeout(() => {
      document.getElementById('monthly-calendar')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleOpenEditModal = (task: PlannerTask) => {
    setEditingTask(task);
    setModalDateKey(task.dateKey);
    setIsModalOpen(true);
  };

  const handleSaveModalTask = (input: NewTaskInput, editingId?: string) => {
    if (editingId) {
      updateTask(editingId, input);
    } else {
      addTask(input);
    }
    handleSelectDay(input.dateKey);
  };

  const handleQuickAddTask = (dateKey: string, title: string) => {
    addTask({ dateKey, title });
    setSelectedDateKey(dateKey);
  };

  const handleSelectedDayDraftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDayDraft.trim()) return;
    handleQuickAddTask(selectedDateKey, selectedDayDraft);
    setSelectedDayDraft('');
  };

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
  const monthTasks = useMemo(
    () => tasks.filter((t) => t.dateKey.startsWith(monthPrefix)),
    [tasks, monthPrefix]
  );
  const monthCompletedCount = monthTasks.filter((t) => t.completed).length;
  const selectedDayTasks = tasksByDate[selectedDateKey] ?? [];
  const selectedDayDate = parseDateKey(selectedDateKey);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Top Bar Contract: Brand — Nav Links — Primary CTA */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#monthly-calendar"
            onClick={() => setViewMode('monthly')}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0 truncate max-w-[210px] sm:max-w-none"
          >
            منظم المهام السنوي لجدول أعمالي
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            <a
              href="#monthly-calendar"
              onClick={() => setViewMode('monthly')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              التقويم الشهري
            </a>
            <a
              href="#salary-reminder"
              onClick={() => setViewMode('monthly')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              تذكير الراتب
            </a>
            <a
              href="#weekly-schedule"
              onClick={() => setViewMode('monthly')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              الجدول الأسبوعي
            </a>
            <a
              href="#monthly-tasks"
              onClick={() => setViewMode('monthly')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              مهام الشهر
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleOpenAddModal(selectedDateKey)}
              title="اختصار لوحة المفاتيح: N"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة مهمة</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Compact Workspace Toolbar + Summary Strip */}
        <section
          aria-label="أدوات العرض وملخص اليوم"
          className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-4"
        >
          {/* Left: View Switcher (Monthly/Weekly vs 12-Month Annual) */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="وضع العرض"
              className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'monthly'}
                onClick={() => setViewMode('monthly')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'monthly'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CalendarRange className="w-3.5 h-3.5" />
                <span>الشهري والأسبوعي</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'annual'}
                onClick={() => setViewMode('annual')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'annual'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>العرض السنوي ({formatDigits(12, numeralMode)} شهراً)</span>
              </button>
            </div>

            {/* Compact inline summary metrics */}
            <div className="hidden xl:flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300 ps-2 border-s border-slate-200 dark:border-slate-800">
              <span>
                اليوم: <strong className="text-slate-900 dark:text-slate-100">{formatArabicFullDate(today, numeralMode)}</strong>
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span>
                الراتب القادم:{' '}
                <strong className="text-teal-700 dark:text-teal-300 font-mono-num">
                  {formatRemainingDaysLabel(salaryStatus.daysRemaining, numeralMode)}
                </strong>
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span className="font-mono-num">
                إنجاز {ARABIC_MONTHS[viewMonth]}: {formatDigits(monthCompletedCount, numeralMode)}/{formatDigits(monthTasks.length, numeralMode)}
              </span>
            </div>
          </div>

          {/* Right: Numeral Mode + Dark Mode Toggles + Keyboard Hint */}
          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-[11px] text-slate-600 dark:text-slate-300 me-1">
              اضغط <kbd className="px-1.5 py-0.5 text-[11px] font-mono-num bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded">N</kbd> لإضافة مهمة
            </span>

            <button
              type="button"
              onClick={() => setNumeralMode((prev) => (prev === 'latn' ? 'arab' : 'latn'))}
              aria-label="التبديل بين الأرقام العربية والهندية"
              title="تبديل نمط الأرقام"
              className="h-9 px-3 text-xs font-bold font-mono-num bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {numeralMode === 'latn' ? '١٢٣ / 123' : '123 / ١٢٣'}
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الليلي'}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>الوضع الفاتح</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-700" />
                  <span>الوضع الليلي</span>
                </>
              )}
            </button>
          </div>
        </section>

        {viewMode === 'annual' ? (
          <AnnualOverview
            year={viewYear}
            today={today}
            numeralMode={numeralMode}
            tasks={tasks}
            tasksByDate={tasksByDate}
            onChangeYear={(yr) => setViewYear(yr)}
            onSelectMonthDay={(yr, mo, dateKey) => {
              setViewYear(yr);
              setViewMonth(mo);
              const nextWeeks = getCalendarGrid(yr, mo, today);
              setSelectedWeekIndex(findWeekIndexForDate(nextWeeks, dateKey));
              setSelectedDateKey(dateKey);
              setViewMode('monthly');
            }}
            onQuickAddForDay={(dateKey) => handleOpenAddModal(dateKey)}
          />
        ) : (
          <>
            {/* Main 2-Column Workspace: Calendar + Side Column (Selected Day Tasks FIRST, then Salary Reminder) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
              <div className="lg:col-span-8">
                <MonthlyCalendar
                  viewYear={viewYear}
                  viewMonth={viewMonth}
                  today={today}
                  numeralMode={numeralMode}
                  weeks={weeks}
                  selectedWeekIndex={selectedWeekIndex}
                  selectedDateKey={selectedDateKey}
                  tasksByDate={tasksByDate}
                  salaryByDateKey={salaryByDateKey}
                  onChangeMonth={handleChangeMonth}
                  onSelectWeek={handleSelectWeek}
                  onSelectDay={handleSelectDay}
                  onQuickAddForDay={(dateKey) => handleOpenAddModal(dateKey)}
                  onGoToday={handleGoToday}
                  onJumpThisWeek={handleGoToday}
                  onJumpNextWeek={handleJumpNextWeek}
                  onPrint={() => window.print()}
                />
              </div>

              <div className="lg:col-span-4 space-y-5">
                {/* 1. Selected Day Focused Task Box (Moved to TOP of sidebar for immediate daily focus) */}
                <section
                  aria-label="مهام اليوم المحدد"
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        مهام {formatArabicFullDate(selectedDayDate, numeralMode)}
                      </h2>
                      {salaryByDateKey[selectedDateKey] && (
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mt-0.5">
                          يصادف هذا اليوم موعد صرف الراتب
                        </p>
                      )}
                    </div>
                    {selectedDayTasks.length > 0 && (
                      <span
                        title="مسجل به مهام"
                        className="font-mono-num text-xl font-extrabold text-teal-700 dark:text-teal-300 leading-none"
                      >
                        /
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-3">
                    {selectedDayTasks.length === 0 ? (
                      <p className="text-xs text-slate-700 dark:text-slate-300 py-1.5 leading-relaxed">
                        لا توجد مهام مسجلة لهذا اليوم. أضف مهمة لتظهر علامة{' '}
                        <strong className="font-mono-num text-sm text-teal-700 dark:text-teal-300">/</strong>{' '}
                        على هذا التاريخ في التقويم.
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                        {selectedDayTasks.map((task) => (
                          <li
                            key={task.id}
                            className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => toggleTask(task.id)}
                                aria-label={task.completed ? `إلغاء إتمام ${task.title}` : `إتمام ${task.title}`}
                                className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  task.completed
                                    ? 'bg-teal-700 border-teal-700 text-white'
                                    : 'border-slate-300 dark:border-slate-600 hover:border-teal-700 dark:hover:border-teal-400'
                                }`}
                              >
                                {task.completed && <Check className="w-3 h-3" />}
                              </button>
                              <div className="min-w-0 flex-1">
                                <span
                                  className={`block text-xs truncate ${
                                    task.completed
                                      ? 'line-through text-slate-500 dark:text-slate-400'
                                      : 'text-slate-900 dark:text-slate-100 font-semibold'
                                  }`}
                                >
                                  {task.title}
                                </span>
                                <span className={`text-[10px] ${CATEGORY_TEXT_STYLES[task.category]}`}>
                                  {task.category}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteTask(task.id)}
                              aria-label={`حذف ${task.title}`}
                              className="no-print p-1 rounded text-slate-500 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <form onSubmit={handleSelectedDayDraftSubmit} className="no-print flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={selectedDayDraft}
                        onChange={(e) => setSelectedDayDraft(e.target.value)}
                        placeholder="إضافة مهمة لهذا اليوم..."
                        aria-label="إضافة مهمة لليوم المحدد"
                        className="flex-1 h-9 px-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-teal-700"
                      />
                      <button
                        type="submit"
                        disabled={!selectedDayDraft.trim()}
                        className="h-9 px-3.5 text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-35 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        تسجيل
                      </button>
                    </form>
                  </div>
                </section>

                {/* 2. Monthly Salary Reminder Panel directly below */}
                <SalaryReminderPanel
                  salaryStatus={salaryStatus}
                  viewedMonthSalary={viewedMonthSalary}
                  numeralMode={numeralMode}
                  onJumpToSalaryDate={handleJumpToSalaryDate}
                />
              </div>
            </div>

            {/* Full-Width Weekly Task Schedule */}
            <WeeklySchedule
              week={activeWeek}
              today={today}
              numeralMode={numeralMode}
              selectedDateKey={selectedDateKey}
              tasksByDate={tasksByDate}
              salaryByDateKey={salaryByDateKey}
              onSelectDay={(dateKey) => handleSelectDay(dateKey)}
              onPrevWeek={handlePrevWeek}
              onNextWeek={handleNextWeek}
              onQuickAddTask={handleQuickAddTask}
              onOpenAddModal={(dateKey) => handleOpenAddModal(dateKey)}
              onEditTask={handleOpenEditModal}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
            />

            {/* Full-Width Collapsible Monthly Tasks Table */}
            <MonthlyTasksTable
              viewYear={viewYear}
              viewMonth={viewMonth}
              numeralMode={numeralMode}
              tasks={tasks}
              isCollapsed={isMonthlyTableCollapsed}
              onToggleCollapse={() => setIsMonthlyTableCollapsed((prev) => !prev)}
              onJumpToDate={(dateKey) => handleSelectDay(dateKey)}
              onOpenAddModal={() => handleOpenAddModal(selectedDateKey)}
              onEditTask={handleOpenEditModal}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>منظم المهام السنوي لجدول أعمالي</span>
          <span>يتم حفظ المهام والتفضيلات محلياً على جهازك تلقائياً</span>
        </div>
      </footer>

      <TaskModal
        isOpen={isModalOpen}
        initialDateKey={modalDateKey}
        editingTask={editingTask}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveModalTask}
      />
    </div>
  );
}
