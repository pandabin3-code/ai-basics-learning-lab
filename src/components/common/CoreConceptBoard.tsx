import React, { useState } from 'react';
import { BookOpenCheck, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';

export interface ConceptCardItem {
  tag: string;
  title: string;
  summary: string;
  highlight?: string;
}

export interface CompareRow {
  label: string;
  left: string;
  right: string;
}

export interface KeyTermChip {
  term: string;
  meaning: string;
}

interface CoreConceptBoardProps {
  accent: 'indigo' | 'emerald';
  heading: string;
  subtitle?: string;
  cards: ConceptCardItem[];
  compareTable?: {
    title: string;
    leftHeader: string;
    rightHeader: string;
    rows: CompareRow[];
  };
  terms?: KeyTermChip[];
  callout?: string;
}

export const CoreConceptBoard: React.FC<CoreConceptBoardProps> = ({
  accent,
  heading,
  subtitle,
  cards,
  compareTable,
  terms,
  callout,
}) => {
  const [selectedTerm, setSelectedTerm] = useState<KeyTermChip | null>(terms?.[0] ?? null);
  const [collapsed, setCollapsed] = useState(false);

  const isIndigo = accent === 'indigo';
  const badgeCls = isIndigo
    ? 'bg-indigo-100 text-indigo-800'
    : 'bg-emerald-100 text-emerald-800';
  const borderAccent = isIndigo ? 'border-indigo-200/80' : 'border-emerald-200/80';
  const tagCls = isIndigo
    ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
    : 'text-emerald-700 bg-emerald-50 border-emerald-200';
  const activeChipCls = isIndigo
    ? 'bg-indigo-600 text-white border-indigo-600'
    : 'bg-emerald-600 text-white border-emerald-600';

  return (
    <section className={`rounded-2xl border ${borderAccent} bg-white shadow-xs overflow-hidden`}>
      {/* Header */}
      <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0 ${badgeCls}`}>
            <BookOpenCheck className="w-3.5 h-3.5" />
            핵심 학습
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">{heading}</h2>
            {subtitle && <p className="text-xs text-slate-500 hidden sm:block">{subtitle}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 shrink-0 cursor-pointer no-print"
        >
          {collapsed ? '펼치기' : '접기'}
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-5 space-y-4">
          {/* Scannable Key Concept Cards (2 or 3 cols) */}
          <div
            className={`grid grid-cols-1 ${
              cards.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
            } gap-3`}
          >
            {cards.map((card, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 flex flex-col justify-between gap-2"
              >
                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold border mb-2 ${tagCls}`}
                  >
                    {card.tag}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-relaxed">
                    {card.summary}
                  </p>
                </div>
                {card.highlight && (
                  <div className="pt-2 border-t border-slate-200/70 text-[11px] font-semibold text-slate-700 font-mono">
                    {card.highlight}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Optional Clean Visual Comparison Table */}
          {compareTable && (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700">
                {compareTable.title}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white border-b border-slate-100 text-slate-500">
                    <tr>
                      <th className="px-3.5 py-2 font-semibold w-28">구분</th>
                      <th className="px-3.5 py-2 font-bold text-indigo-700">{compareTable.leftHeader}</th>
                      <th className="px-3.5 py-2 font-bold text-emerald-700">{compareTable.rightHeader}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {compareTable.rows.map((r) => (
                      <tr key={r.label}>
                        <td className="px-3.5 py-2 font-bold text-slate-700 bg-slate-50/50">{r.label}</td>
                        <td className="px-3.5 py-2 text-slate-700">{r.left}</td>
                        <td className="px-3.5 py-2 text-slate-700">{r.right}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Optional Interactive Key Term Chips */}
          {terms && terms.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500 mr-1">
                  핵심 용어 클릭 확인:
                </span>
                {terms.map((t) => {
                  const active = selectedTerm?.term === t.term;
                  return (
                    <button
                      key={t.term}
                      type="button"
                      onClick={() => setSelectedTerm(t)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? activeChipCls
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {t.term}
                    </button>
                  );
                })}
              </div>
              {selectedTerm && (
                <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong className="text-slate-900 mr-1.5">{selectedTerm.term}:</strong>
                  {selectedTerm.meaning}
                </div>
              )}
            </div>
          )}

          {/* Optional 1-line Core Takeaway Callout */}
          {callout && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium flex items-start gap-2 ${
                isIndigo
                  ? 'bg-indigo-50/80 text-indigo-950 border border-indigo-200/70'
                  : 'bg-emerald-50/80 text-emerald-950 border border-emerald-200/70'
              }`}
            >
              <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
              <span>{callout}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
