import React, { useState } from 'react';
import { Printer, Copy, Check, Star, RotateCcw, Award } from 'lucide-react';
import { ProjectProgress } from '../../hooks/useLabState';

export interface RubricStageItem {
  key: string;
  stage: string;
  highCriteria: string;
  modules: string;
}

interface ProjectRubricReportProps {
  projectTitle: string;
  textbookPage: string;
  sdgLabel: string;
  stages: RubricStageItem[];
  progress: ProjectProgress;
  experimentSummary: string;
  onUpdateMeta: (field: 'studentName' | 'studentId' | 'teamName' | 'expectedEffect', value: string) => void;
  onUpdateRubric: (itemKey: string, target: 'self' | 'team', score: number) => void;
  onReset: () => void;
  accent?: 'indigo' | 'emerald';
}

export const ProjectRubricReport: React.FC<ProjectRubricReportProps> = ({
  projectTitle,
  textbookPage,
  sdgLabel,
  stages,
  progress,
  experimentSummary,
  onUpdateMeta,
  onUpdateRubric,
  onReset,
  accent = 'indigo',
}) => {
  const [copied, setCopied] = useState(false);

  const selfAvg = (() => {
    const vals = stages.map((s) => progress.rubric[s.key]?.self || 0).filter((v) => v > 0);
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '-';
  })();

  const teamAvg = (() => {
    const vals = stages.map((s) => progress.rubric[s.key]?.team || 0).filter((v) => v > 0);
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '-';
  })();

  const buildPlainTextSummary = () => {
    const lines = [
      `[인공지능 기초 프로젝트 수행 리포트]`,
      `프로젝트: ${projectTitle} (${textbookPage})`,
      `연계 목표: ${sdgLabel}`,
      `학번/이름: ${progress.studentId || '미입력'} / ${progress.studentName || '미입력'} | 모둠: ${progress.teamName || '미입력'}`,
      ``,
      `1. 모둠 역할 분담`,
      `- 기획자: ${progress.roles.planner || '-'} | 수집가: ${progress.roles.collector || '-'} | 분석가: ${progress.roles.analyst || '-'} | 개발자: ${progress.roles.developer || '-'} | 발표자: ${progress.roles.presenter || '-'}`,
      ``,
      `2. 핵심 실험 결과`,
      experimentSummary,
      ``,
      `3. 5단계 자가/모둠 평가 (3점 만점)`,
      ...stages.map(
        (s) =>
          `- ${s.stage}: 나(${progress.rubric[s.key]?.self || 0}/3), 모둠(${progress.rubric[s.key]?.team || 0}/3)`
      ),
      `평균: 나 ${selfAvg} / 모둠 ${teamAvg}`,
      ``,
      `4. 프로젝트 기대 효과 및 성찰`,
      progress.expectedEffect || '(미작성)',
    ];
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const accentBtn =
    accent === 'indigo'
      ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
      : 'bg-emerald-600 hover:bg-emerald-700 text-white';

  return (
    <div className="space-y-6">
      {/* Interactive Assessment Workspace (Screen) */}
      <div className="no-print space-y-6">
        {/* Student Identity Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">1. 제출자 및 모둠 정보</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                입력한 내용은 브라우저에 자동 저장되며, PDF 인쇄·제출 리포트 상단에 반영됩니다.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? '요약 복사됨' : 'LMS 제출용 복사'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${accentBtn}`}
              >
                <Printer className="w-3.5 h-3.5" />
                PDF 리포트 인쇄·저장
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">학번</label>
              <input
                type="text"
                value={progress.studentId}
                onChange={(e) => onUpdateMeta('studentId', e.target.value)}
                placeholder="예: 20315"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">이름</label>
              <input
                type="text"
                value={progress.studentName}
                onChange={(e) => onUpdateMeta('studentName', e.target.value)}
                placeholder="예: 김인공"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">모둠명</label>
              <input
                type="text"
                value={progress.teamName}
                onChange={(e) => onUpdateMeta('teamName', e.target.value)}
                placeholder="예: 3모둠 (AI가디언즈)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
            </div>
          </div>
        </div>

        {/* 5-Stage Rubric Table (p.201 / p.217) */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                2. 5단계 자가·모둠 평가 루브릭 ({textbookPage})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                평가 기준(★ 1: 노력 필요 · ★★ 2: 보통 · ★★★ 3: 우수)을 확인하고 나와 모둠을 평가해 보세요.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                나 평균: {selfAvg} / 3.0
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                모둠 평균: {teamAvg} / 3.0
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {stages.map((item) => {
              const rating = progress.rubric[item.key] || { self: 0, team: 0 };
              return (
                <div
                  key={item.key}
                  className="p-4 sm:px-5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
                >
                  <div className="lg:col-span-6">
                    <div className="font-semibold text-sm text-slate-900">{item.stage}</div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      <span className="font-semibold text-emerald-700">★★★ 기준:</span> {item.highCriteria}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 mt-1">핵심 도구: {item.modules}</p>
                  </div>

                  <div className="lg:col-span-3 flex items-center justify-between lg:justify-center gap-2 bg-slate-50 rounded-lg px-3 py-2">
                    <span className="text-xs font-semibold text-slate-600">나 (자가)</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => onUpdateRubric(item.key, 'self', n)}
                          aria-label={`${item.stage} 자가 ${n}점`}
                          className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              rating.self >= n
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-3 flex items-center justify-between lg:justify-center gap-2 bg-slate-50 rounded-lg px-3 py-2">
                    <span className="text-xs font-semibold text-slate-600">모둠 (협력)</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => onUpdateRubric(item.key, 'team', n)}
                          aria-label={`${item.stage} 모둠 ${n}점`}
                          className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              rating.team >= n
                                ? 'fill-indigo-400 text-indigo-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reflection / Expected Effect */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-base font-bold text-slate-900">
            3. 프로젝트 기대 효과 및 모둠 성찰
          </h3>
          <p className="text-xs text-slate-500">
            완성한 인공지능 모델이 사회·환경 문제 해결({sdgLabel})에 어떤 도움이 될지, 개선하고 싶은 점은 무엇인지 정리해 보세요.
          </p>
          <textarea
            rows={4}
            value={progress.expectedEffect}
            onChange={(e) => onUpdateMeta('expectedEffect', e.target.value)}
            placeholder="예: 이 모델을 활용하면 ~ 문제를 사전에 파악할 수 있으며, 추후 ~ 데이터를 보완하면 정확도와 공정성을 더 높일 수 있습니다."
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
          />

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              실습 중 기록된 실험 요약: {experimentSummary}
            </span>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('이 단원의 저장된 학습 기록을 초기화할까요?')) {
                  onReset();
                }
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              기록 초기화
            </button>
          </div>
        </div>
      </div>

      {/* Printable A4 Assessment Sheet (Only visible during print / PDF save) */}
      <div className="print-only text-slate-900 space-y-5">
        <div className="border-b-2 border-slate-900 pb-3 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">씨마스 2022 개정 고등학교 『인공지능 기초』</p>
            <h1 className="text-xl font-bold mt-1">{projectTitle} — 수행평가 리포트</h1>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p>교과서 {textbookPage}</p>
            <p>{sdgLabel}</p>
          </div>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-xs">
          <tbody>
            <tr>
              <th className="border border-slate-300 bg-slate-100 px-3 py-2 text-left w-24">학번</th>
              <td className="border border-slate-300 px-3 py-2">{progress.studentId || '—'}</td>
              <th className="border border-slate-300 bg-slate-100 px-3 py-2 text-left w-24">이름</th>
              <td className="border border-slate-300 px-3 py-2">{progress.studentName || '—'}</td>
              <th className="border border-slate-300 bg-slate-100 px-3 py-2 text-left w-24">모둠명</th>
              <td className="border border-slate-300 px-3 py-2">{progress.teamName || '—'}</td>
            </tr>
          </tbody>
        </table>

        <div className="print-break-avoid">
          <h2 className="text-sm font-bold mb-1.5">1. 모둠원 역할 분담 및 실험 결과 요약</h2>
          <div className="border border-slate-300 rounded p-3 text-xs space-y-1.5">
            <p>
              <strong>역할 분담:</strong> 기획({progress.roles.planner || '-'}) · 수집({progress.roles.collector || '-'}) · 분석({progress.roles.analyst || '-'}) · 개발({progress.roles.developer || '-'}) · 발표({progress.roles.presenter || '-'})
            </p>
            <p>
              <strong>핵심 실험 결과:</strong> {experimentSummary}
            </p>
          </div>
        </div>

        <div className="print-break-avoid">
          <h2 className="text-sm font-bold mb-1.5">2. 5단계 수행 과정 자가·모둠 평가</h2>
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-2.5 py-2 text-left">단계</th>
                <th className="border border-slate-300 px-2.5 py-2 text-left">핵심 라이브러리·명령어</th>
                <th className="border border-slate-300 px-2.5 py-2 text-center w-20">나 (3점)</th>
                <th className="border border-slate-300 px-2.5 py-2 text-center w-20">모둠 (3점)</th>
              </tr>
            </thead>
            <tbody>
              {stages.map((s) => (
                <tr key={s.key}>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">{s.stage}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 font-mono text-[11px]">{s.modules}</td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                    {'★'.repeat(progress.rubric[s.key]?.self || 0) || '—'}
                  </td>
                  <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                    {'★'.repeat(progress.rubric[s.key]?.team || 0) || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="print-break-avoid">
          <h2 className="text-sm font-bold mb-1.5">3. 프로젝트 기대 효과 및 성찰</h2>
          <div className="border border-slate-300 rounded p-3 text-xs min-h-[80px] whitespace-pre-wrap">
            {progress.expectedEffect || '(작성 내용 없음)'}
          </div>
        </div>
      </div>
    </div>
  );
};
