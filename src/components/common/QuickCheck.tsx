import React from 'react';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

interface QuickCheckProps {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  selectedIndex?: number;
  onSelect: (index: number) => void;
  accent?: 'indigo' | 'emerald';
}

export const QuickCheck: React.FC<QuickCheckProps> = ({
  question,
  options,
  correctIndex,
  explanation,
  selectedIndex,
  onSelect,
  accent = 'indigo',
}) => {
  const answered = selectedIndex !== undefined;
  const isCorrect = selectedIndex === correctIndex;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs no-print">
      <div className="flex items-center gap-2 mb-2.5">
        <HelpCircle
          className={`w-4 h-4 ${accent === 'indigo' ? 'text-indigo-600' : 'text-emerald-600'}`}
        />
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          핵심 확인 (1문항 체크)
        </span>
      </div>
      <p className="text-sm sm:text-base font-semibold text-slate-900 mb-3">{question}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {options.map((opt, idx) => {
          const isPicked = selectedIndex === idx;
          const isRightOption = idx === correctIndex;
          let cls =
            'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100';

          if (answered) {
            if (isPicked && isRightOption) {
              cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold';
            } else if (isPicked && !isRightOption) {
              cls = 'border-rose-400 bg-rose-50 text-rose-900 font-semibold';
            } else if (isRightOption) {
              cls = 'border-emerald-300 bg-emerald-50/50 text-emerald-800';
            } else {
              cls = 'border-slate-200 bg-white text-slate-400';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(idx)}
              className={`flex items-center justify-between gap-2 text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${cls}`}
            >
              <span>
                <span className="font-mono text-xs opacity-60 mr-1.5">{idx + 1}.</span>
                {opt}
              </span>
              {answered && isPicked && isRightOption && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              {answered && isPicked && !isRightOption && (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`mt-3 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed border ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <strong className="mr-1.5">{isCorrect ? '정답입니다!' : '다시 확인해 보세요:'}</strong>
          {explanation}
        </div>
      )}
    </div>
  );
};
