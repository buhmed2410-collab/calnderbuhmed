import { AlertCircle, Banknote, CalendarCheck, Clock } from 'lucide-react';
import type { NextSalaryStatus, SalaryInfo } from '../types/planner';
import {
  formatArabicFullDate,
  formatDigits,
  formatRemainingDaysLabel,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface SalaryReminderPanelProps {
  salaryStatus: NextSalaryStatus;
  viewedMonthSalary: SalaryInfo;
  numeralMode: NumeralMode;
  onJumpToSalaryDate: (salaryInfo: SalaryInfo) => void;
}

export function SalaryReminderPanel({
  salaryStatus,
  viewedMonthSalary,
  numeralMode,
  onJumpToSalaryDate,
}: SalaryReminderPanelProps) {
  const { nextSalary, daysRemaining, progressPercent, upcomingThree } = salaryStatus;

  const isSameAsNext =
    viewedMonthSalary.year === nextSalary.year && viewedMonthSalary.month === nextSalary.month;

  const isImminent = daysRemaining <= 3;

  return (
    <section
      id="salary-reminder"
      aria-label="تذكير الراتب الشهري"
      className={`border rounded-xl overflow-hidden transition-colors ${
        isImminent
          ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/80'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {isImminent ? (
            <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true" />
          ) : (
            <Banknote className="w-4 h-4 text-teal-700 dark:text-teal-300 shrink-0" aria-hidden="true" />
          )}
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            تذكير الراتب الشهري
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onJumpToSalaryDate(nextSalary)}
          className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          تحديد في التقويم
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* Primary countdown */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs text-slate-700 dark:text-slate-300 mb-1">
              الأيام المتبقية للراتب القادم
            </p>
            <div className="flex items-baseline gap-2">
              <span
                className={`font-mono-num text-4xl font-extrabold tracking-tight ${
                  isImminent
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatDigits(daysRemaining, numeralMode)}
              </span>
              <span
                className={`text-sm font-semibold ${
                  isImminent
                    ? 'text-amber-800 dark:text-amber-200'
                    : 'text-teal-700 dark:text-teal-300'
                }`}
              >
                {formatRemainingDaysLabel(daysRemaining, numeralMode)}
              </span>
            </div>
            {isImminent && (
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-200 mt-1">
                {daysRemaining === 0 ? 'موعد صرف الراتب اليوم!' : 'اقترب موعد صرف الراتب'}
              </p>
            )}
          </div>

          <div className="text-start sm:text-end">
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-1">موعد الصرف القادم</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {formatArabicFullDate(nextSalary.adjustedDate, numeralMode)}
            </p>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
              {nextSalary.wasShifted
                ? formatDigits(nextSalary.shiftReason ?? '', numeralMode)
                : `في الموعد المعتاد (${formatDigits(23, numeralMode)} من الشهر)`}
            </p>
          </div>
        </div>

        {/* Cycle progress bar */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 mb-1.5">
            <span>تقدم دورة الشهر</span>
            <span className="font-mono-num font-semibold">
              {formatDigits(progressPercent, numeralMode)}%
            </span>
          </div>
          <div
            className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="نسبة الأيام المنقضية من دورة الراتب"
          >
            <div
              className={`h-full transition-all duration-300 ${
                isImminent
                  ? 'bg-gradient-to-l from-amber-500 to-emerald-600'
                  : 'bg-teal-700 dark:bg-teal-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Viewed month salary note if browsing another month */}
        {!isSameAsNext && (
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <CalendarCheck className="w-4 h-4 text-teal-700 dark:text-teal-300 shrink-0" aria-hidden="true" />
              <span>
                راتب {viewedMonthSalary.monthNameAr} {formatDigits(viewedMonthSalary.year, numeralMode)}:{' '}
                <strong className="font-bold text-slate-900 dark:text-white">
                  {viewedMonthSalary.dayNameAr} {formatDigits(viewedMonthSalary.dayOfMonth, numeralMode)} {viewedMonthSalary.monthNameAr}
                </strong>
                {viewedMonthSalary.wasShifted ? ' (مُقدّم)' : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onJumpToSalaryDate(viewedMonthSalary)}
              className="text-teal-700 dark:text-teal-300 font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              عرض الأسبوع
            </button>
          </div>
        )}

        {/* Rule + 3-month upcoming salary schedule */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">مواعيد الصرف القادمة</h3>
            <span className="text-[11px] text-slate-600 dark:text-slate-300">
              القاعدة: {formatDigits(23, numeralMode)} (أو الخميس {formatDigits('21/22', numeralMode)})
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900/70">
            {upcomingThree.map((item) => (
              <button
                key={`${item.year}-${item.month}`}
                type="button"
                onClick={() => onJumpToSalaryDate(item)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-start cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.monthNameAr} {formatDigits(item.year, numeralMode)}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    {item.wasShifted ? 'مُقدّم للخميس' : 'الموعد المعتاد'}
                  </span>
                </div>
                <span className="font-mono-num font-bold text-teal-800 dark:text-teal-300 whitespace-nowrap shrink-0">
                  {item.dayNameAr} {formatDigits(item.dayOfMonth, numeralMode)}/{formatDigits(String(item.month + 1).padStart(2, '0'), numeralMode)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
