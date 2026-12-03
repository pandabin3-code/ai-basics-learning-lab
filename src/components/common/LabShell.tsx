import React from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { getEbookUrl } from '../../data/curriculum';

export interface LabStepMeta {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  pages: string;
  ebookPrintPage: number;
  coreQuestion: string;
}

interface LabShellProps {
  unitBadge: string;
  unitTitle: string;
  sdgLabel: string;
  accent: 'indigo' | 'emerald';
  steps: LabStepMeta[];
  activeStepIdx: number;
  completedSteps: string[];
  presentationMode: boolean;
  onSelectStep: (idx: number) => void;
  onToggleComplete: (stepId: string) => void;
  children: React.ReactNode;
}

export const LabShell: React.FC<LabShellProps> = ({
  unitBadge,
  unitTitle,
  sdgLabel,
  accent,
  steps,
  activeStepIdx,
  completedSteps,
  presentationMode,
  onSelectStep,
  onToggleComplete,
  children,
}) => {
  const current = steps[activeStepIdx];
  const isCompleted = completedSteps.includes(current.id);
  const progressPct = Math.round((completedSteps.length / steps.length) * 100);

  const isIndigo = accent === 'indigo';
  const activeStepCls = isIndigo
    ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
    : 'bg-emerald-50 border-emerald-300 text-emerald-900';
  const badgeCls = isIndigo
    ? 'bg-indigo-100 text-indigo-800'
    : 'bg-emerald-100 text-emerald-800';
  const barCls = isIndigo ? 'bg-indigo-600' : 'bg-emerald-600';
  const btnPrimary = isIndigo
    ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
    : 'bg-emerald-600 hover:bg-emerald-700 text-white';

  return (
    <div
      className={`mx-auto px-4 sm:px-6 py-6 ${
        presentationMode ? 'max-w-5xl' : 'max-w-7xl'
      }`}
    >
      {/* Mobile / Presentation Step Pill Bar */}
      <div className={`no-print mb-5 ${presentationMode ? 'block' : 'lg:hidden'}`}>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {steps.map((s, idx) => {
            const done = completedSteps.includes(s.id);
            const active = idx === activeStepIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? activeStepCls
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <span className="font-mono text-[11px] opacity-70">{s.number}</span>
                )}
                {s.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Slim Step Sidebar (Desktop, hidden in presentation mode & print) */}
        {!presentationMode && (
          <aside className="hidden lg:block w-68 shrink-0 sticky top-20 no-print space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${badgeCls}`}>
                  {unitBadge}
                </span>
                <span className="text-xs font-bold text-slate-600">{progressPct}%</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900 leading-snug">{unitTitle}</h2>
              <p className="text-[11px] text-slate-500 mt-1">{sdgLabel}</p>

              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mt-3">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barCls}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <nav className="rounded-2xl border border-slate-200 bg-white p-2 shadow-xs space-y-1">
              {steps.map((step, idx) => {
                const done = completedSteps.includes(step.id);
                const active = idx === activeStepIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    className={`w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                      active
                        ? activeStepCls
                        : 'border-transparent hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle
                          className={`w-4 h-4 ${
                            active ? 'text-current opacity-80' : 'text-slate-300'
                          }`}
                        />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-snug truncate">
                        {step.number}. {step.shortTitle}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{step.pages}</div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Main Learning Canvas */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* Step Header Banner */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs no-print">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeCls}`}>
                  STEP {current.number} / 0{steps.length}
                </span>
                <span className="text-xs font-medium text-slate-400">교과서 {current.pages}</span>
              </div>
              <a
                href={getEbookUrl(current.ebookPrintPage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                해당 페이지 열기
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {current.title}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">{current.coreQuestion}</p>
          </div>

          {/* Step Body */}
          <div className="space-y-6">{children}</div>

          {/* Bottom Navigation & Complete Toggle */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              disabled={activeStepIdx === 0}
              onClick={() => onSelectStep(activeStepIdx - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              이전 단계
            </button>

            <button
              type="button"
              onClick={() => onToggleComplete(current.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                isCompleted
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 ${isCompleted ? 'text-emerald-600' : 'text-slate-400'}`}
              />
              {isCompleted ? '이 단계 완료됨' : '이 단계 완료 체크'}
            </button>

            <button
              type="button"
              disabled={activeStepIdx === steps.length - 1}
              onClick={() => {
                if (!isCompleted) onToggleComplete(current.id);
                onSelectStep(activeStepIdx + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold transition-colors cursor-pointer ${btnPrimary}`}
            >
              다음 단계
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};
