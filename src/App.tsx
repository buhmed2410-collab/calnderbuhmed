import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  ClockAlert,
  Download,
  GripVertical,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Trash2,
} from 'lucide-react';
import { AnnualOverview } from './components/AnnualOverview';
import { BackupModal } from './components/BackupModal';
import { CommandPalette } from './components/CommandPalette';
import { FocusTodayView } from './components/FocusTodayView';
import { MobileDaySheet } from './components/MobileDaySheet';
import { MonthlyCalendar } from './components/MonthlyCalendar';
import { MonthlyTasksTable } from './components/MonthlyTasksTable';
import { SalaryReminderPanel } from './components/SalaryReminderPanel';
import { SalaryYearView } from './components/SalaryYearView';
import { TaskModal } from './components/TaskModal';
import { WeeklySchedule } from './components/WeeklySchedule';
import { usePlannerTasks, type NewTaskInput } from './hooks/usePlannerTasks';
import type {
  PlannerTask,
  SalaryInfo,
  ThemeName,
  ViewMode,
  WeeklyDisplayMode,
} from './types/planner';
import {
  ARABIC_MONTHS,
  CATEGORY_DOT_COLORS,
  CATEGORY_TEXT_STYLES,
  THEME_OPTIONS,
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

const THEME_DARK_STORAGE_KEY = 'ar_planner_theme_v1';
const COLOR_THEME_STORAGE_KEY = 'ar_planner_color_theme_v1';
const NUMERAL_STORAGE_KEY = 'ar_planner_numerals_v1';
const WEEKLY_MODE_STORAGE_KEY = 'ar_planner_weekly_mode_v1';

const NAV_VIEWS: { id: ViewMode; label: string }[] = [
  { id: 'today', label: 'اليوم' },
  { id: 'week', label: 'الأسبوع' },
  { id: 'month', label: 'الشهر' },
  { id: 'year', label: 'السنة' },
  { id: 'salary', label: 'الراتب' },
];

export default function App() {
  const [today, setToday] = useState<Date>(() => normalizeLocalDate(new Date()));

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_DARK_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [colorTheme, setColorTheme] = useState<ThemeName>(() => {
    try {
      const saved = localStorage.getItem(COLOR_THEME_STORAGE_KEY) as ThemeName | null;
      return saved && ['emerald', 'navy', 'stone', 'plum'].includes(saved) ? saved : 'emerald';
    } catch {
      return 'emerald';
    }
  });

  const [numeralMode, setNumeralMode] = useState<NumeralMode>(() => {
    try {
      return localStorage.getItem(NUMERAL_STORAGE_KEY) === 'arab' ? 'arab' : 'latn';
    } catch {
      return 'latn';
    }
  });

  const [weeklyDisplayMode, setWeeklyDisplayMode] = useState<WeeklyDisplayMode>(() => {
    try {
      return localStorage.getItem(WEEKLY_MODE_STORAGE_KEY) === 'table' ? 'table' : 'kanban';
    } catch {
      return 'kanban';
    }
  });

  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [isMonthlyTableCollapsed, setIsMonthlyTableCollapsed] = useState(false);

  // Modals & Popovers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDateKey, setModalDateKey] = useState(() => toDateKey(normalizeLocalDate(new Date())));
  const [editingTask, setEditingTask] = useState<PlannerTask | null>(null);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // Undo feedback
  const [undoTask, setUndoTask] = useState<PlannerTask | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_DARK_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', colorTheme);
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, colorTheme);
    } catch {
      // ignore
    }
  }, [colorTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(NUMERAL_STORAGE_KEY, numeralMode);
    } catch {
      // ignore
    }
  }, [numeralMode]);

  useEffect(() => {
    try {
      localStorage.setItem(WEEKLY_MODE_STORAGE_KEY, weeklyDisplayMode);
    } catch {
      // ignore
    }
  }, [weeklyDisplayMode]);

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

  const {
    tasks,
    tasksByDate,
    addTask,
    updateTask,
    moveTaskDate,
    toggleTask,
    deleteTask,
    restoreTask,
    importTasks,
  } = usePlannerTasks();

  const [selectedDayDraft, setSelectedDayDraft] = useState('');

  const handleOpenAddModal = useCallback(
    (dateKey: string = selectedDateKey) => {
      setEditingTask(null);
      setModalDateKey(dateKey);
      setIsModalOpen(true);
    },
    [selectedDateKey]
  );

  // Global keyboard shortcuts: Ctrl+K (Search) and N (New Task)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'k' || e.key === 'ن')) {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
        return;
      }

      if (isModalOpen || isCommandOpen) return;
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
  }, [isModalOpen, isCommandOpen, selectedDateKey, handleOpenAddModal]);

  const handleDeleteWithUndo = useCallback(
    (id: string) => {
      const removed = deleteTask(id);
      if (!removed) return;
      setUndoTask(removed);
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
      undoTimerRef.current = window.setTimeout(() => {
        setUndoTask(null);
        undoTimerRef.current = null;
      }, 6000);
    },
    [deleteTask]
  );

  const handleUndoDelete = () => {
    if (!undoTask) return;
    restoreTask(undoTask);
    setUndoTask(null);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  };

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

  const handleSelectDay = (dateKey: string, weekIdx?: number, openMobileSheet = false) => {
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

    if (openMobileSheet && window.innerWidth < 1024) {
      setIsMobileSheetOpen(true);
    }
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
    setViewMode('month');
    setViewYear(salaryInfo.year);
    setViewMonth(salaryInfo.month);
    const nextWeeks = getCalendarGrid(salaryInfo.year, salaryInfo.month, today);
    setSelectedWeekIndex(findWeekIndexForDate(nextWeeks, salaryInfo.adjustedDateKey));
    setSelectedDateKey(salaryInfo.adjustedDateKey);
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

  // Derived data
  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
  const monthTasks = useMemo(
    () => tasks.filter((t) => t.dateKey.startsWith(monthPrefix)),
    [tasks, monthPrefix]
  );
  const monthCompletedCount = monthTasks.filter((t) => t.completed).length;

  const todayTasks = tasksByDate[todayKey] ?? [];
  const selectedDayTasks = tasksByDate[selectedDateKey] ?? [];
  const selectedDayDate = parseDateKey(selectedDateKey);

  const overdueTasks = useMemo(
    () =>
      tasks
        .filter((t) => !t.completed && t.dateKey < todayKey)
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    [tasks, todayKey]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Top Bar Contract: Brand — 5 Nav Tabs — 1 Primary CTA */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setViewMode('month');
            }}
            className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0 truncate max-w-[210px] sm:max-w-none"
          >
            منظم المهام السنوي لجدول أعمالي
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_VIEWS.map((item) => {
              const isActive = viewMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewMode(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'theme-text font-bold border-current'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleOpenAddModal(selectedDateKey)}
              title="اختصار لوحة المفاتيح: N"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white theme-bg-solid rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة مهمة</span>
            </button>
          </div>
        </div>

        {/* Mobile View Tabs Row */}
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-3 py-1.5 flex items-center justify-between gap-1 overflow-x-auto bg-[#FAF9F6] dark:bg-slate-900">
          {NAV_VIEWS.map((item) => {
            const isActive = viewMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setViewMode(item.id)}
                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'theme-bg-solid text-white'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
        {/* Clean Editorial Workspace Utility Strip */}
        <section
          aria-label="أدوات العرض والمظهر والنسخ الاحتياطي"
          className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          {/* Summary Context */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700 dark:text-slate-300">
            <span>
              اليوم:{' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {formatArabicFullDate(today, numeralMode)}
              </strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
            <span>
              الراتب:{' '}
              <strong className="theme-text font-mono-num">
                {formatRemainingDaysLabel(salaryStatus.daysRemaining, numeralMode)}
              </strong>
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
            <span className="hidden sm:inline font-mono-num">
              إنجاز {ARABIC_MONTHS[viewMonth]}: {formatDigits(monthCompletedCount, numeralMode)}/
              {formatDigits(monthTasks.length, numeralMode)}
            </span>
          </div>

          {/* Controls: Search Ctrl+K, Theme Palette, Numeral Mode, Dark Mode, Backup */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCommandOpen(true)}
              className="h-8 px-2.5 inline-flex items-center gap-1.5 text-xs font-medium bg-[#F4F3EE] dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>بحث</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono-num bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded">
                Ctrl+K
              </kbd>
            </button>

            {/* Color Theme Swatches */}
            <div
              className="h-8 px-2 inline-flex items-center gap-1.5 bg-[#F4F3EE] dark:bg-slate-800 rounded-lg"
              role="group"
              aria-label="اختيار طابع الألوان"
            >
              <Palette className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setColorTheme(opt.id)}
                  title={opt.label}
                  aria-label={`ثيم ${opt.label}`}
                  aria-pressed={colorTheme === opt.id}
                  className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                    colorTheme === opt.id
                      ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white ring-offset-[#F4F3EE] dark:ring-offset-slate-800 scale-110'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: opt.swatch }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setNumeralMode((prev) => (prev === 'latn' ? 'arab' : 'latn'))}
              title="تبديل نمط الأرقام"
              className="h-8 px-2.5 text-xs font-bold font-mono-num bg-[#F4F3EE] dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {numeralMode === 'latn' ? '١٢٣ / 123' : '123 / ١٢٣'}
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الليلي'}
              className="h-8 px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#F4F3EE] dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">فاتح</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-700" />
                  <span className="hidden sm:inline">ليلي</span>
                </>
              )}
            </button>

            {/* Backup & Restore Center Button */}
            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              title="النسخ الاحتياطي والاستعادة (Excel / JSON / نسخ)"
              className="h-8 px-2.5 inline-flex items-center gap-1.5 text-xs font-medium bg-[#F4F3EE] dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>نسخة احتياطية</span>
            </button>
          </div>
        </section>

        {/* Active View Routing */}
        {viewMode === 'today' && (
          <FocusTodayView
            today={today}
            todayKey={todayKey}
            numeralMode={numeralMode}
            todayTasks={todayTasks}
            overdueTasks={overdueTasks}
            salaryStatus={salaryStatus}
            viewedMonthSalary={viewedMonthSalary}
            onQuickAddToday={(title) => handleQuickAddTask(todayKey, title)}
            onOpenAddModal={() => handleOpenAddModal(todayKey)}
            onEditTask={handleOpenEditModal}
            onToggleTask={toggleTask}
            onDeleteTask={handleDeleteWithUndo}
            onMoveTaskToToday={(id) => moveTaskDate(id, todayKey)}
            onJumpToSalaryDate={handleJumpToSalaryDate}
          />
        )}

        {viewMode === 'week' && (
          <WeeklySchedule
            week={activeWeek}
            today={today}
            numeralMode={numeralMode}
            displayMode={weeklyDisplayMode}
            selectedDateKey={selectedDateKey}
            tasksByDate={tasksByDate}
            salaryByDateKey={salaryByDateKey}
            onChangeDisplayMode={setWeeklyDisplayMode}
            onSelectDay={(dateKey) => handleSelectDay(dateKey)}
            onPrevWeek={handlePrevWeek}
            onNextWeek={handleNextWeek}
            onQuickAddTask={handleQuickAddTask}
            onOpenAddModal={(dateKey) => handleOpenAddModal(dateKey)}
            onEditTask={handleOpenEditModal}
            onToggleTask={toggleTask}
            onDeleteTask={handleDeleteWithUndo}
            onMoveTaskDate={moveTaskDate}
          />
        )}

        {viewMode === 'month' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
                  onSelectDay={(dateKey, wIdx) => handleSelectDay(dateKey, wIdx, true)}
                  onQuickAddForDay={(dateKey) => handleOpenAddModal(dateKey)}
                  onMoveTaskDate={moveTaskDate}
                  onGoToday={handleGoToday}
                  onJumpThisWeek={handleGoToday}
                  onJumpNextWeek={handleJumpNextWeek}
                  onPrint={() => window.print()}
                />
              </div>

              {/* Side Column: 1. Overdue strip (if any), 2. Selected Day Box, 3. Salary Ring */}
              <div className="lg:col-span-4 space-y-5">
                {overdueTasks.length > 0 && (
                  <section
                    aria-label="تذكير المهام الفائتة"
                    className="bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/70 rounded-xl overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-amber-200/70 dark:border-amber-800/70 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ClockAlert className="w-4 h-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
                        <h2 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                          مهام متأخرة ({formatDigits(overdueTasks.length, numeralMode)})
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewMode('today')}
                        className="text-[11px] font-semibold text-amber-800 dark:text-amber-200 hover:underline cursor-pointer"
                      >
                        عرض الكل
                      </button>
                    </div>
                    <ul className="divide-y divide-amber-200/50 dark:divide-amber-800/40 max-h-40 overflow-y-auto">
                      {overdueTasks.slice(0, 3).map((task) => (
                        <li key={task.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {task.title}
                            </p>
                            <p className="text-[10px] font-mono-num text-slate-600 dark:text-slate-300">
                              {task.dateKey}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => moveTaskDate(task.id, todayKey)}
                            title="ترحيل لليوم"
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 rounded text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer shrink-0"
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            <span>لليوم</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Selected Day Focused Box */}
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
                        className="font-mono-num text-xl font-extrabold theme-text leading-none"
                      >
                        /
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-3">
                    {selectedDayTasks.length === 0 ? (
                      <p className="text-xs text-slate-700 dark:text-slate-300 py-1.5 leading-relaxed">
                        لا توجد مهام مسجلة لهذا اليوم. أضف مهمة لتظهر علامة{' '}
                        <strong className="font-mono-num text-sm theme-text">/</strong> على هذا التاريخ في التقويم.
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                        {selectedDayTasks.map((task) => (
                          <li
                            key={task.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', task.id);
                              e.dataTransfer.effectAllowed = 'move';
                            }}
                            className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                              <button
                                type="button"
                                onClick={() => toggleTask(task.id)}
                                aria-label={task.completed ? `إلغاء إتمام ${task.title}` : `إتمام ${task.title}`}
                                className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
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
                                      : 'text-slate-900 dark:text-slate-100 font-semibold'
                                  }`}
                                >
                                  {task.title}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px]">
                                  <span className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT_COLORS[task.category]}`} />
                                  <span className={CATEGORY_TEXT_STYLES[task.category]}>
                                    {task.category}
                                  </span>
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteWithUndo(task.id)}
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
                        className="flex-1 h-9 px-3 text-xs bg-[#F4F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900"
                      />
                      <button
                        type="submit"
                        disabled={!selectedDayDraft.trim()}
                        className="h-9 px-3.5 text-xs font-semibold theme-bg-solid text-white disabled:opacity-35 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        تسجيل
                      </button>
                    </form>
                  </div>
                </section>

                {/* Salary Countdown Ring Panel */}
                <SalaryReminderPanel
                  salaryStatus={salaryStatus}
                  viewedMonthSalary={viewedMonthSalary}
                  numeralMode={numeralMode}
                  onJumpToSalaryDate={handleJumpToSalaryDate}
                />
              </div>
            </div>

            <WeeklySchedule
              week={activeWeek}
              today={today}
              numeralMode={numeralMode}
              displayMode={weeklyDisplayMode}
              selectedDateKey={selectedDateKey}
              tasksByDate={tasksByDate}
              salaryByDateKey={salaryByDateKey}
              onChangeDisplayMode={setWeeklyDisplayMode}
              onSelectDay={(dateKey) => handleSelectDay(dateKey)}
              onPrevWeek={handlePrevWeek}
              onNextWeek={handleNextWeek}
              onQuickAddTask={handleQuickAddTask}
              onOpenAddModal={(dateKey) => handleOpenAddModal(dateKey)}
              onEditTask={handleOpenEditModal}
              onToggleTask={toggleTask}
              onDeleteTask={handleDeleteWithUndo}
              onMoveTaskDate={moveTaskDate}
            />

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
              onDeleteTask={handleDeleteWithUndo}
            />
          </>
        )}

        {viewMode === 'year' && (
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
              setViewMode('month');
            }}
            onQuickAddForDay={(dateKey) => handleOpenAddModal(dateKey)}
          />
        )}

        {viewMode === 'salary' && (
          <SalaryYearView
            year={viewYear}
            numeralMode={numeralMode}
            salaryStatus={salaryStatus}
            tasks={tasks}
            onChangeYear={(yr) => setViewYear(yr)}
            onJumpToSalaryDate={handleJumpToSalaryDate}
            onToggleTask={toggleTask}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>منظم المهام السنوي لجدول أعمالي</span>
          <span>اضغط Ctrl+K للبحث الشامل أو N لإضافة مهمة · الحفظ تلقائي محلياً</span>
        </div>
      </footer>

      {/* Undo Delete Toast */}
      {undoTask && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 start-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white shadow-xl border border-slate-700"
        >
          <span className="text-xs font-medium max-w-[220px] truncate">
            تم حذف «{undoTask.title}»
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-white text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>تراجع</span>
          </button>
        </div>
      )}

      {/* Mobile Bottom Sheet for Selected Day */}
      <MobileDaySheet
        isOpen={isMobileSheetOpen}
        dateKey={selectedDateKey}
        dateObj={selectedDayDate}
        numeralMode={numeralMode}
        dayTasks={selectedDayTasks}
        salaryInfo={salaryByDateKey[selectedDateKey]}
        onClose={() => setIsMobileSheetOpen(false)}
        onQuickAdd={handleQuickAddTask}
        onOpenFullModal={(dk) => handleOpenAddModal(dk)}
        onToggleTask={toggleTask}
        onDeleteTask={handleDeleteWithUndo}
      />

      {/* Global Command Palette (Ctrl+K) */}
      <CommandPalette
        isOpen={isCommandOpen}
        numeralMode={numeralMode}
        tasks={tasks}
        onClose={() => setIsCommandOpen(false)}
        onSelectTaskDate={(dk) => {
          handleSelectDay(dk);
          setViewMode('month');
        }}
        onSwitchView={(mode) => setViewMode(mode)}
        onOpenNewTask={() => handleOpenAddModal(selectedDateKey)}
      />

      {/* Backup & Restore Modal */}
      <BackupModal
        isOpen={isBackupModalOpen}
        todayKey={todayKey}
        numeralMode={numeralMode}
        tasks={tasks}
        onClose={() => setIsBackupModalOpen(false)}
        onImportTasks={importTasks}
      />

      {/* Add / Edit Task Modal */}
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
