import { useEffect } from 'react';
import { X } from 'lucide-react';
import { BAT_SIZE_CHART } from '../data/catalog';
import { BatSizeCode } from '../types/creasefit';

interface SizeGuideModalProps {
  isOpen: boolean;
  highlightedSize?: BatSizeCode;
  onClose: () => void;
}

export function SizeGuideModal({ isOpen, highlightedSize, onClose }: SizeGuideModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
          <div>
            <p className="text-xs font-semibold text-[#15803D]">CreaseFit Sizing Reference</p>
            <h2
              id="size-guide-title"
              className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-0.5"
            >
              Cricket Bat &amp; Protective Gear Size Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Size Guide"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <p className="text-sm text-slate-600 leading-relaxed">
            Choosing the right handle length prevents bottom-hand dominance and reduces toe-drag.
            Measure player height barefoot against a flat wall and match the bracket below.
          </p>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse min-w-[580px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold">Bat Size</th>
                  <th className="py-3 px-4 font-semibold">Height (ft / in)</th>
                  <th className="py-3 px-4 font-semibold">Height (cm)</th>
                  <th className="py-3 px-4 font-semibold">Bat Length</th>
                  <th className="py-3 px-4 font-semibold">Auto Pads / Gloves</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {BAT_SIZE_CHART.map((row) => {
                  const isCurrent = highlightedSize === row.code;
                  return (
                    <tr
                      key={row.code}
                      className={isCurrent ? 'bg-[#F0FDF4]' : 'bg-white hover:bg-slate-50/70'}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {row.code}
                        {isCurrent && (
                          <span className="ml-2 text-xs font-medium text-[#15803D]">(Your Fit)</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {row.heightRangeFt}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {row.heightRangeCm}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {row.totalLengthCm} cm
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {row.protectiveSize} · {row.helmetSize.split(' ')[0]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Quick Fit Tip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold text-slate-900 mb-1">
                Between Harrow &amp; Short Handle?
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                If you are 5&apos;6&quot; and still growing, choose Harrow for cleaner swing control
                or opt for a featherlight (&lt;1130g) Short Handle blade.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold text-slate-900 mb-1">
                When to Choose Long Handle (LH)
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Players 6&apos;2&quot; and taller benefit from the extra 2.5 cm handle length to
                stay upright over full-length deliveries without cramping.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
