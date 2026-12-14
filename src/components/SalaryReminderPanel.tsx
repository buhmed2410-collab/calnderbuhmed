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

  // SVG Circular Progress Ring geometry
  const size = 96;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progressPercent / 100) * circumference;

  return (
    <section
      id="salary-reminder"
      aria-label="تذكير الراتب الشهري"
      className={`border rounded-xl overflow-hidden transition-colors ${
        isImminent
          ? 'bg-amber-50/60 dark:bg-amber-950/25 border-amber-300 dark:border-amber-800/80'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {isImminent ? (
            <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true" />
          ) : (
            <Banknote className="w-4 h-4 theme-text shrink-0" aria-hidden="true" />
          )}
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            تذكير الراتب الشهري
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onJumpToSalaryDate(nextSalary)}
          className="text-xs font-semibold theme-text hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          تحديد في التقويم
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Executive Circular Progress Ring + Countdown */}
        <div className="flex items-center gap-4">
          <div className="relative shrink-0 w-24 h-24 flex items-center justify-center">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                strokeWidth={strokeWidth}
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className={`transition-all duration-500 ${
                  isImminent ? 'stroke-amber-600 dark:stroke-amber-400' : 'theme-stroke'
                }`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`font-mono-num text-2xl font-extrabold leading-none ${
                  isImminent
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatDigits(daysRemaining, numeralMode)}
              </span>
              <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 mt-1">
                {daysRemaining === 0 ? 'اليوم' : 'يوم متبقٍ'}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs text-slate-600 dark:text-slate-300">موعد الصرف القادم</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {formatArabicFullDate(nextSalary.adjustedDate, numeralMode)}
            </p>
            <p
              className={`text-xs font-semibold ${
                isImminent ? 'text-amber-800 dark:text-amber-200' : 'theme-text'
              }`}
            >
              {formatRemainingDaysLabel(daysRemaining, numeralMode)}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {nextSalary.wasShifted
                ? formatDigits(nextSalary.shiftReason ?? '', numeralMode)
                : `في الموعد المعتاد (${formatDigits(23, numeralMode)} من الشهر)`}
            </p>
          </div>
        </div>

        {/* Cycle progress summary */}
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-100 dark:border-slate-800/80">
          <span>تقدم دورة الشهر</span>
          <span className="font-mono-num font-bold text-slate-800 dark:text-slate-200">
            {formatDigits(progressPercent, numeralMode)}%
          </span>
        </div>

        {/* Viewed month salary note if browsing another month */}
        {!isSameAsNext && (
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <CalendarCheck className="w-4 h-4 theme-text shrink-0" aria-hidden="true" />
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
              className="theme-text font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              عرض
            </button>
          </div>
        )}

        {/* Rule + 3-month upcoming salary schedule */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">مواعيد الصرف القادمة</h3>
            <span className="text-[11px] text-slate-600 dark:text-slate-300">
              {formatDigits(23, numeralMode)} أو الخميس {formatDigits('21/22', numeralMode)}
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
                <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0">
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
