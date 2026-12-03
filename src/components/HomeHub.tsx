import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Lock,
  Sparkles,
  BarChart3,
  Flame,
  ExternalLink,
  GraduationCap,
  Users,
  ClipboardCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { CURRICULUM, getEbookUrl, SubUnit } from '../data/curriculum';

interface HomeHubProps {
  onNavigate: (route: 'iv-2' | 'iv-3') => void;
  onOpenQuiz: () => void;
  onOpenGlossary: () => void;
  iv2CompletedCount: number;
  iv2TotalSteps: number;
  iv3CompletedCount: number;
  iv3TotalSteps: number;
  teacherMode: boolean;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  onNavigate,
  onOpenQuiz,
  onOpenGlossary,
  iv2CompletedCount,
  iv2TotalSteps,
  iv3CompletedCount,
  iv3TotalSteps,
  teacherMode,
}) => {
  const [showGuide, setShowGuide] = useState(false);

  const activeUnits = CURRICULUM.flatMap((u) => u.subUnits).filter((s) => s.status === 'active');

  const getProgressInfo = (route?: 'iv-2' | 'iv-3') => {
    if (route === 'iv-2') return { done: iv2CompletedCount, total: iv2TotalSteps };
    if (route === 'iv-3') return { done: iv3CompletedCount, total: iv3TotalSteps };
    return { done: 0, total: 1 };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-xs">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-50 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-emerald-50 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              씨마스 2022 개정 고등학교 『인공지능 기초』 인터랙티브 학습실
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              핵심 원리를 직접 조작하며 배우는
              <br />
              <span className="text-indigo-600">인공지능 프로젝트 실습실</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              긴 설명 대신 <strong>핵심 개념 · 실시간 시뮬레이터 · 한 줄 코드 해설 · 수행평가 리포트</strong>를
              한곳에 담았습니다. 현재 <strong>대단원 IV의 정형·비정형 데이터 프로젝트 2종</strong>을 바로 실습할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={getEbookUrl(6)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-slate-500" />
              전자교과서 열기
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              운영·활용 가이드
            </button>
          </div>
        </div>

        {/* Featured Active Project Cards */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          {activeUnits.map((unit: SubUnit) => {
            const isIndigo = unit.accent === 'indigo';
            const prog = getProgressInfo(unit.route);
            const pct = Math.round((prog.done / prog.total) * 100);

            return (
              <div
                key={unit.id}
                onClick={() => unit.route && onNavigate(unit.route)}
                className={`group rounded-2xl border p-5 sm:p-6 transition-all cursor-pointer flex flex-col justify-between bg-gradient-to-br ${
                  isIndigo
                    ? 'from-indigo-50/70 via-white to-white border-indigo-200 hover:border-indigo-400 hover:shadow-md'
                    : 'from-emerald-50/70 via-white to-white border-emerald-200 hover:border-emerald-400 hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                        isIndigo
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isIndigo ? (
                        <BarChart3 className="w-3.5 h-3.5" />
                      ) : (
                        <Flame className="w-3.5 h-3.5" />
                      )}
                      대단원 IV-{unit.code} · {unit.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      {unit.estimatedHours}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {unit.subtitle}
                  </h2>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {unit.title} ({unit.pages}) · {unit.sdg}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{unit.summary}</p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {unit.keywords?.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-600"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-500 font-medium">내 학습 진도</span>
                      <span className="font-bold text-slate-700">
                        {prog.done}/{prog.total}단계 ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isIndigo ? 'bg-indigo-600' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold text-white shrink-0 transition-transform group-hover:translate-x-0.5 ${
                      isIndigo ? 'bg-indigo-600' : 'bg-emerald-600'
                    }`}
                  >
                    실습하기
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {/* Quick Banner for Unit Assessment & Teacher Aggregation */}
        <div className="relative z-10 mt-4 rounded-2xl border border-slate-200 bg-slate-900 text-white p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5 text-emerald-400" />
            </span>
            <div>
              <div className="text-sm font-extrabold">
                수업 확인 단원 정리 평가 & 교사 데이터 일괄 취합
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                IV-2·IV-3 핵심 12문항 + 서술형 2문항을 풀고 제출하면 문항별 정답률 분석, 엑셀(CSV) 다운로드, 구글 시트 자동 취합까지 한 번에 처리됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenQuiz}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold shrink-0 transition-colors cursor-pointer"
          >
            단원 평가·취합 열기
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Core Learning Overview: Structured (IV-2) vs Unstructured (IV-3) at a Glance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-1.5">
              핵심 학습 구조 한눈에 보기
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              정형 데이터(IV-2) vs 비정형 데이터(IV-3) 핵심 비교
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              두 프로젝트는 모두 동일한 <strong>인공지능 문제 해결 5단계</strong>를 따르지만, 데이터 형태에 따라 전처리·알고리즘·평가 지표가 달라집니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenGlossary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-800 text-xs font-bold transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            핵심 용어 15선 펼쳐보기
          </button>
        </div>

        {/* Common 5-Step AI Project Pipeline */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { step: '01', label: '문제 정의', desc: 'SDGs 연계 · 목표 설정' },
            { step: '02', label: '수집·전처리', desc: '결측치·인코딩 / RGB·정규화' },
            { step: '03', label: '탐색·시각화', desc: '상관 히트맵 / 픽셀·특징맵' },
            { step: '04', label: '모델 학습', desc: '선형 회귀 / CNN 9층' },
            { step: '05', label: '평가·개선', desc: 'R²·이상치 / 편향성 해결' },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5"
            >
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[11px] font-extrabold text-indigo-600">
                  {item.step}
                </span>
                <span className="text-xs font-extrabold text-slate-900">{item.label}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Side-by-Side Core Concept Comparison Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 font-bold text-slate-600 w-32">핵심 요소</th>
                <th className="px-4 py-2.5 font-extrabold text-indigo-700">
                  IV-2. 기대 수명 예측하기 (정형)
                </th>
                <th className="px-4 py-2.5 font-extrabold text-emerald-700">
                  IV-3. 산불 이미지 분류하기 (비정형)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-xs sm:text-[13px]">
              <tr>
                <td className="px-4 py-2.5 font-bold text-slate-700 bg-slate-50/50">연계 SDGs</td>
                <td className="px-4 py-2.5 text-slate-700">3번 건강하고 행복한 삶 보장</td>
                <td className="px-4 py-2.5 text-slate-700">13번 기후 변화 대응</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold text-slate-700 bg-slate-50/50">데이터 형태</td>
                <td className="px-4 py-2.5 text-slate-700">
                  표(CSV) 정형 데이터 (<span className="font-mono">2,938행 × 22열</span>)
                </td>
                <td className="px-4 py-2.5 text-slate-700">
                  이미지 비정형 데이터 (<span className="font-mono">324장, 400×400×3</span>)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold text-slate-700 bg-slate-50/50">핵심 전처리</td>
                <td className="px-4 py-2.5 text-slate-700">
                  결측치 제거(<span className="font-mono">dropna</span>) · 범주형 숫자 변환(<span className="font-mono">0/1</span>)
                </td>
                <td className="px-4 py-2.5 text-slate-700">
                  색상 변환(<span className="font-mono">BGR→RGB</span>) · 픽셀 정규화(<span className="font-mono">1/255</span>)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold text-slate-700 bg-slate-50/50">학습 유형·모델</td>
                <td className="px-4 py-2.5 text-slate-700">
                  지도학습 <strong>예측(회귀)</strong> · 선형 회귀(<span className="font-mono">LinearRegression</span>)
                </td>
                <td className="px-4 py-2.5 text-slate-700">
                  딥러닝 <strong>이진 분류</strong> · 합성곱 신경망(<span className="font-mono">CNN</span>)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold text-slate-700 bg-slate-50/50">성능 평가·개선</td>
                <td className="px-4 py-2.5 text-slate-700">
                  결정 계수(<strong>R² ≈ 0.79</strong>) · 핵심 변수(<span className="font-mono">Schooling</span>) & 이상치 점검
                </td>
                <td className="px-4 py-2.5 text-slate-700">
                  정확도·손실 곡선 · 빨간 건물 편향성 → <strong>BGR2GRAY</strong> 해결
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Collapsible Multi-Stakeholder Operation Guide */}
      {(showGuide || teacherMode) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              학습실 운영 및 활용 안내 (교사 · 학생 · 평가자 · 피평가자)
            </h2>
            {!teacherMode && (
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                닫기
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-4 space-y-1.5">
              <div className="font-bold text-amber-900 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                교사 (수업 운영)
              </div>
              <p className="text-amber-950/80 leading-relaxed">
                상단 <strong>발표 모드</strong>로 교실 화면에 크게 띄우고, <strong>교사 가이드</strong>를 켜면 각 단계의
                핵심 발문·예시 답안·지도 유의점이 표시됩니다.
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/80 p-4 space-y-1.5">
              <div className="font-bold text-indigo-900 flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                학생 (자기주도·협력 실습)
              </div>
              <p className="text-indigo-950/80 leading-relaxed">
                별도 로그인 없이 브라우저에서 바로 시뮬레이터를 조작하고, 핵심 코드를 복사해 Google Colab으로
                확장 실습합니다. 진도는 자동 저장됩니다.
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-4 space-y-1.5">
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4" />
                평가자 · 피평가자 (수행평가)
              </div>
              <p className="text-emerald-950/80 leading-relaxed">
                교과서 5단계 3수준 루브릭 기준이 사전에 공개되며, 실험 결과와 자가·모둠 평가가{' '}
                <strong>A4 PDF 리포트</strong>로 자동 정리되어 클래스룸 제출이 간편합니다.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Full 4-Unit Textbook Curriculum Map */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">전체 단원 구성 (교과서 목차)</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              전체 4개 대단원 중 <strong>IV-2, IV-3</strong>가 우선 개발되었으며, 나머지 단원은 순차적으로 오픈됩니다.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              학습 가능 (2개)
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-slate-300" />
              개발중 (7개)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {CURRICULUM.map((major) => {
            const hasActive = major.subUnits.some((s) => s.status === 'active');
            return (
              <div
                key={major.id}
                className={`rounded-2xl border bg-white p-5 transition-all ${
                  hasActive ? 'border-slate-300 shadow-xs lg:col-span-2' : 'border-slate-200/90'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 ${
                        hasActive
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {major.roman}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{major.title}</h3>
                      <p className="text-xs text-slate-500">{major.pages}</p>
                    </div>
                  </div>
                  {!hasActive && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold">
                      <Lock className="w-3 h-3" />
                      개발중
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 mb-4">{major.description}</p>

                <div
                  className={`grid gap-2.5 ${
                    hasActive ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1'
                  }`}
                >
                  {major.subUnits.map((sub) => {
                    const active = sub.status === 'active';
                    const isIndigo = sub.accent === 'indigo';
                    return (
                      <div
                        key={sub.id}
                        onClick={() => active && sub.route && onNavigate(sub.route)}
                        className={`rounded-xl border p-3.5 flex flex-col justify-between transition-all ${
                          active
                            ? isIndigo
                              ? 'border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/80 hover:border-indigo-400 cursor-pointer'
                              : 'border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50/80 hover:border-emerald-400 cursor-pointer'
                            : 'border-slate-100 bg-slate-50/70'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`text-xs font-bold ${
                                active
                                  ? isIndigo
                                    ? 'text-indigo-700'
                                    : 'text-emerald-700'
                                  : 'text-slate-400'
                              }`}
                            >
                              {major.roman}-{sub.code} · {sub.pages}
                            </span>
                            {active ? (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  isIndigo
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                학습 가능
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-500 text-[11px] font-semibold">
                                개발중
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-sm font-bold ${
                              active ? 'text-slate-900' : 'text-slate-500'
                            }`}
                          >
                            {sub.title}
                          </div>
                          {sub.subtitle && (
                            <p className="text-xs text-slate-500 mt-1 leading-snug">{sub.subtitle}</p>
                          )}
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between">
                          <a
                            href={`${getEbookUrl(sub.ebookPage - 2)}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                          >
                            교과서 보기
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          {active && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold ${
                                isIndigo ? 'text-indigo-700' : 'text-emerald-700'
                              }`}
                            >
                              입장
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
