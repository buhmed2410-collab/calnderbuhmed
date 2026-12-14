import { useRef, useState } from 'react';
import { Check, Copy, Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import type { PlannerTask } from '../types/planner';
import {
  ARABIC_WEEKDAYS,
  formatDigits,
  parseDateKey,
  type NumeralMode,
} from '../utils/dateAndSalary';

interface BackupModalProps {
  isOpen: boolean;
  todayKey: string;
  numeralMode: NumeralMode;
  tasks: PlannerTask[];
  onClose: () => void;
  onImportTasks: (incoming: unknown) => number;
}

export function BackupModal({
  isOpen,
  todayKey,
  numeralMode,
  tasks,
  onClose,
  onImportTasks,
}: BackupModalProps) {
  const [pasteText, setPasteText] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const backupJsonString = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      version: 1,
      tasks,
    },
    null,
    2
  );

  const triggerDownload = (content: string, mimeType: string, filename: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleDownloadJson = () => {
    triggerDownload(backupJsonString, 'application/json;charset=utf-8', `planner-backup-${todayKey}.json`);
    setFeedback({
      type: 'ok',
      text: 'تم تنزيل ملف الاستعادة (.json). احتفظ به لاستيراده لاحقاً داخل المنظم.',
    });
  };

  const handleDownloadAllCsv = () => {
    const sorted = [...tasks].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const headers = ['التاريخ', 'اليوم', 'المهمة', 'الوقت', 'التصنيف', 'الأولوية', 'ملاحظة', 'تم'];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows = sorted.map((t) => {
      const d = parseDateKey(t.dateKey);
      return [
        t.dateKey,
        ARABIC_WEEKDAYS[d.getDay()],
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
    triggerDownload(csvContent, 'text/csv;charset=utf-8;', `planner-all-tasks-${todayKey}.csv`);
    setFeedback({
      type: 'ok',
      text: 'تم تنزيل ملف Excel (.csv) لجميع مهامك، ويمكنك فتحه مباشرة في برنامج إكسل.',
    });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(backupJsonString);
      setCopied(true);
      setFeedback({ type: 'ok', text: 'تم نسخ بيانات النسخة الاحتياطية إلى الحافظة.' });
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setFeedback({ type: 'err', text: 'تعذّر النسخ التلقائي — يمكنك تحديد النص أدناه ونسخه يدوياً.' });
    }
  };

  const handleRestoreFromText = (rawText: string) => {
    try {
      const parsed = JSON.parse(rawText);
      const list = Array.isArray(parsed) ? parsed : parsed?.tasks;
      const count = onImportTasks(list);
      if (count > 0) {
        setFeedback({
          type: 'ok',
          text: `تمت استعادة ${formatDigits(count, numeralMode)} مهمة بنجاح.`,
        });
        setPasteText('');
      } else {
        setFeedback({ type: 'err', text: 'لم يتم العثور على مهام صالحة في هذه البيانات.' });
      }
    } catch {
      setFeedback({ type: 'err', text: 'صيغة الملف أو النص غير صالحة. تأكد أنه ملف نسخة احتياطية JSON.' });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      handleRestoreFromText(text);
    } catch {
      setFeedback({ type: 'err', text: 'تعذّرت قراءة الملف المحدد.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 dark:bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 id="backup-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
              النسخ الاحتياطي والاستعادة
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              إجمالي المهام المحفوظة حالياً: <strong className="font-mono-num">{formatDigits(tasks.length, numeralMode)}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          {feedback && (
            <div
              className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Export Section */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              ١. حفظ نسخة من مهامك
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              ملف <strong>Excel (.csv)</strong> مخصص لفتحه وقراءته في برنامج إكسل، بينما ملف <strong>الاستعادة (.json)</strong> يُستخدم لإرجاع المهام داخل المنظم ولا يُفتح بالضغط المزدوج في ويندوز.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadAllCsv}
                className="h-10 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>تنزيل لـ Excel</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="h-10 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold theme-bg-solid text-white rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>ملف استعادة JSON</span>
              </button>

              <button
                type="button"
                onClick={handleCopyJson}
                className="h-10 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#F4F3EE] dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
              </button>
            </div>
          </div>

          {/* Import / Restore Section */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                ٢. استعادة مهام من نسخة سابقة
              </h3>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#F4F3EE] dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>اختيار ملف JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json,text/plain"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="أو الصق هنا نص النسخة الاحتياطية (JSON) لاستعادته مباشرة..."
              className="w-full p-3 text-xs font-mono-num bg-[#F4F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none resize-none"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="button"
                disabled={!pasteText.trim()}
                onClick={() => handleRestoreFromText(pasteText)}
                className="px-4 py-2 text-xs font-semibold text-white theme-bg-solid disabled:opacity-35 disabled:cursor-not-allowed rounded-lg cursor-pointer"
              >
                استعادة النص الملصق
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
