import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import type { NextSalaryStatus, PlannerTask, SalaryInfo } from '../types/planner';
import {
  ARABIC_MONTHS,
  formatDigits,
  getYearSalarySchedule,
  parseDateKey,
  type NumeralMode,
} from '../utils/dateAndSalary';
import { SalaryReminderPanel } from './SalaryReminderPanel';

interface SalaryYearViewProps {
  year: number;
  numeralMode: NumeralMode;
  salaryStatus: NextSalaryStatus;
  tasks: PlannerTask[];
  onChangeYear: (year: number) => void;
  onJumpToSalaryDate: (info: SalaryInfo) => void;
  onToggleTask: (id: string) => void;
}

export function SalaryYearView({
  year,
  numeralMode,
  salaryStatus,
  tasks,
  onChangeYear,
  onJumpToSalaryDate,
  onToggleTask,
}: SalaryYearViewProps) {
  const schedule = getYearSalarySchedule(year);
  const financialTasks = tasks
    .filter((t) => t.category === 'مالي')
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const viewedMonthSalary = schedule[salaryStatus.nextSalary.month] ?? schedule[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-6">
        <section
          aria-label={`جدول مواعيد الراتب لعام ${year}`}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                جدول مواعيد الراتب السنوي ({formatDigits(year, numeralMode)})
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                الصرف الأساسي يوم {formatDigits(23, numeralMode)}، ويُقدّم إلى الخميس {formatDigits(22, numeralMode)} إذا صادف الجمعة، أو الخميس {formatDigits(21, numeralMode)} إذا صادف السبت.
              </p>
            </div>

            <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
              <button
                type="button"
                onClick={() => onChangeYear(year - 1)}
                aria-label="السنة السابقة"
                className="h-9 px-3 flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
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
                className="h-9 px-3 flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>{formatDigits(year + 1, numeralMode)}</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[540px]">
              <thead>
                <tr className="bg-[#FAF9F6] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 text-start">
                  <th className="py-2.5 px-5">الشهر</th>
                  <th className="py-2.5 px-4">يوم الصرف</th>
                  <th className="py-2.5 px-4">التاريخ الفعلي</th>
                  <th className="py-2.5 px-4">حالة التعديل</th>
                  <th className="py-2.5 px-4 text-end">عرض</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {schedule.map((item) => {
                  const isNext =
                    item.year === salaryStatus.nextSalary.year &&
                    item.month === salaryStatus.nextSalary.month;

                  return (
                    <tr
                      key={item.month}
                      className={
                        isNext
                          ? 'theme-bg-soft'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors'
                      }
                    >
                      <td className="py-3 px-5 font-bold text-slate-900 dark:text-slate-100">
                        {item.monthNameAr}
                        {isNext && (
                          <span className="ms-2 text-[11px] font-bold theme-text">· القادم</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200">
                        {item.dayNameAr}
                      </td>
                      <td className="py-3 px-4 font-mono-num font-bold text-emerald-700 dark:text-emerald-300">
                        {formatDigits(item.dayOfMonth, numeralMode)} {item.monthNameAr}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {item.wasShifted ? (
                          <span className="text-amber-700 dark:text-amber-300 font-semibold">
                            {formatDigits(item.shiftReason ?? 'مُقدّم للخميس', numeralMode)}
                          </span>
                        ) : (
                          <span className="text-slate-600 dark:text-slate-300">
                            في موعده المعتاد ({formatDigits(23, numeralMode)})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          type="button"
                          onClick={() => onJumpToSalaryDate(item)}
                          className="text-xs font-semibold theme-text hover:underline cursor-pointer"
                        >
                          في التقويم
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Financial Category Tasks */}
        <section
          aria-label="المهام والالتزامات المالية"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              المهام المالية المسجلة
            </h3>
            <span className="text-xs font-mono-num text-emerald-700 dark:text-emerald-300 font-bold">
              {formatDigits(financialTasks.length, numeralMode)}
            </span>
          </div>

          {financialTasks.length === 0 ? (
            <p className="px-5 py-6 text-xs text-slate-600 dark:text-slate-300">
              لا توجد مهام مصنفة كـ «مالي» حتى الآن. عند إضافة مهمة بتصنيف «مالي» ستظهر هنا لمتابعة الالتزامات مع الراتب.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {financialTasks.map((task) => {
                const d = parseDateKey(task.dateKey);
                return (
                  <li key={task.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                          task.completed
                            ? 'theme-bg-solid border-transparent text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {task.completed && <Check className="w-3 h-3" />}
                      </button>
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
                    <span className="text-xs font-mono-num text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {formatDigits(d.getDate(), numeralMode)} {ARABIC_MONTHS[d.getMonth()]}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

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
