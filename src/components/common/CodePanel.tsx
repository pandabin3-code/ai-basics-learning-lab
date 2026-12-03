import React, { useState } from 'react';
import { Code2, Copy, Check, ChevronDown, ChevronUp, ExternalLink, Info } from 'lucide-react';

export interface AnnotatedLine {
  code: string;
  tip?: string;
}

interface CodePanelProps {
  title: string;
  colabHint?: string;
  lines: AnnotatedLine[];
  defaultOpen?: boolean;
  accent?: 'indigo' | 'emerald';
}

export const CodePanel: React.FC<CodePanelProps> = ({
  title,
  colabHint,
  lines,
  defaultOpen = false,
  accent = 'indigo',
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);

  const rawCode = lines.map((l) => l.code).join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const accentBadge =
    accent === 'indigo'
      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs no-print">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${accentBadge}`}>
            <Code2 className="w-3.5 h-3.5" />
            핵심 코드
          </span>
          <span className="text-sm font-semibold text-slate-800 truncate">{title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500">
          <span className="hidden sm:inline">{open ? '접기' : '코드·한 줄 해설 보기'}</span>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-slate-900 text-slate-300 text-xs border-b border-slate-800">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Info className="w-3.5 h-3.5 text-sky-400" />
              파란 점(•)이 있는 줄을 클릭하거나 올리면 핵심 역할을 바로 볼 수 있습니다.
            </span>
            <div className="flex items-center gap-2">
              <a
                href="https://colab.research.google.com/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Colab 열기
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    복사됨
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    복사
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-slate-950 text-slate-100 p-3 overflow-x-auto font-mono text-[13px] leading-relaxed">
            {lines.map((line, idx) => {
              const hasTip = Boolean(line.tip);
              const isSelected = activeLine === idx;
              return (
                <div
                  key={idx}
                  onMouseEnter={() => hasTip && setActiveLine(idx)}
                  onClick={() => hasTip && setActiveLine(isSelected ? null : idx)}
                  className={`flex items-start gap-3 px-2 py-0.5 rounded transition-colors ${
                    hasTip ? 'cursor-pointer hover:bg-slate-800/80' : ''
                  } ${isSelected ? 'bg-slate-800' : ''}`}
                >
                  <span className="w-6 text-right text-slate-600 select-none shrink-0 text-xs pt-0.5">
                    {idx + 1}
                  </span>
                  <span className="w-2.5 shrink-0 pt-1.5">
                    {hasTip && <span className="block w-1.5 h-1.5 rounded-full bg-sky-400" />}
                  </span>
                  <pre className="whitespace-pre text-slate-100 flex-1">{line.code}</pre>
                </div>
              );
            })}
          </div>

          {activeLine !== null && lines[activeLine]?.tip && (
            <div className="px-4 py-2.5 bg-sky-950 text-sky-100 text-xs sm:text-sm border-t border-sky-900 flex items-start gap-2">
              <span className="font-mono text-sky-400 font-semibold shrink-0">L{activeLine + 1}</span>
              <span>{lines[activeLine].tip}</span>
            </div>
          )}

          {colabHint && (
            <div className="px-4 py-2 bg-slate-50 text-xs text-slate-600 border-t border-slate-200">
              💡 <strong>실습 팁:</strong> {colabHint}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
