import React, { useState, useMemo } from 'react';
import {
  Database,
  Filter,
  Sparkles,
  SlidersHorizontal,
  TrendingUp,
  Users,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { LabShell, LabStepMeta } from './common/LabShell';
import { CoreConceptBoard } from './common/CoreConceptBoard';
import { CodePanel } from './common/CodePanel';
import { QuickCheck } from './common/QuickCheck';
import { TeacherTip } from './common/TeacherTip';
import { ProjectRubricReport, RubricStageItem } from './common/ProjectRubricReport';
import { UnitMotionSummary } from './common/UnitMotionSummary';
import { IV2_SUMMARY_CONFIG } from '../data/unitSummaryData';
import { useProjectProgress } from '../hooks/useLabState';
import {
  RAW_LIFE_DATA,
  FEATURE_METAS,
  FeatureKey,
  getCleanLifeData,
  getMissingCounts,
  hasMissingValue,
  pearsonCorrelation,
  runLinearRegression,
} from '../data/lifeExpectancyData';

const IV2_STEPS: LabStepMeta[] = [
  {
    id: 'define-collect',
    number: '01',
    title: '문제 정의 & WHO 데이터 탐색',
    shortTitle: '문제 정의·데이터',
    pages: 'p.191–192',
    ebookPrintPage: 191,
    coreQuestion: 'SDGs 3번(건강과 웰빙)과 연계해 어떤 정형 데이터로 기대 수명을 예측할까?',
  },
  {
    id: 'preprocess',
    number: '02',
    title: '데이터 전처리 시뮬레이터 (결측치·인코딩)',
    shortTitle: '전처리 시뮬레이터',
    pages: 'p.193',
    ebookPrintPage: 193,
    coreQuestion: '결측치(NaN)를 제거하고 문자형 범주 데이터를 숫자로 바꾸는 이유는 무엇일까?',
  },
  {
    id: 'visualize',
    number: '03',
    title: '시각화 & 상관관계 탐색기',
    shortTitle: '시각화·상관분석',
    pages: 'p.194–196',
    ebookPrintPage: 194,
    coreQuestion: '기대 수명과 가장 밀접한 관련이 있는 속성은 무엇인지 그래프로 찾아보자.',
  },
  {
    id: 'regression',
    number: '04',
    title: '선형 회귀 모델 학습 & 실시간 성능 평가',
    shortTitle: '선형 회귀 실험실',
    pages: 'p.197–199',
    ebookPrintPage: 197,
    coreQuestion: '훈련/테스트 비율과 입력 특성을 바꾸면 결정 계수(R²)와 예측 오차는 어떻게 변할까?',
  },
  {
    id: 'improve',
    number: '05',
    title: '수정 및 성능 개선: 교육 수준(Schooling) 단일 회귀',
    shortTitle: '모델 개선·이상치',
    pages: 'p.200',
    ebookPrintPage: 200,
    coreQuestion: '핵심 단일 변수(Schooling) 회귀선과 이상치(0년)가 모델에 미치는 영향을 확인하자.',
  },
  {
    id: 'summary-video',
    number: '06',
    title: '단원 핵심 정리 & 모션그래픽 요약 영상',
    shortTitle: '핵심 정리·영상',
    pages: 'p.190–201 종합',
    ebookPrintPage: 201,
    coreQuestion: '모션그래픽 영상, 핵심 흐름 맵, 플립카드, 빈칸 채우기로 IV-2 핵심을 완벽 정리하자.',
  },
  {
    id: 'rubric',
    number: '07',
    title: '프로젝트 정리 & 수행평가 리포트',
    shortTitle: '평가 리포트',
    pages: 'p.201',
    ebookPrintPage: 201,
    coreQuestion: '5단계 프로젝트 수행 과정을 스스로·모둠과 점검하고 리포트를 출력해 제출하자.',
  },
];

const IV2_RUBRIC_STAGES: RubricStageItem[] = [
  {
    key: 'define',
    stage: '1. 문제 정의',
    highCriteria: 'SDGs 3번과 기대 수명 예측 목표를 명확히 연결하고 모둠 역할을 구체적으로 분담함',
    modules: 'SDGs 3번, 역할 분담표',
  },
  {
    key: 'preprocess',
    stage: '2. 데이터 수집 및 전처리',
    highCriteria: '결측치(NaN) 확인·제거와 범주형(Status) 수치 변환의 필요성을 이해하고 정확히 수행함',
    modules: 'pandas, info(), isna().sum(), dropna(), replace()',
  },
  {
    key: 'algorithm',
    stage: '3. 기계학습 유형과 알고리즘 선정',
    highCriteria: '연속 수치 예측 문제임을 파악해 지도학습-회귀(선형 회귀)와 훈련/테스트 분할을 선택함',
    modules: 'train_test_split(test_size=0.2, random_state=96)',
  },
  {
    key: 'train',
    stage: '4. 모델 학습',
    highCriteria: 'LinearRegression 모델에 훈련 데이터를 학습시키고 가중치(coef_)와 편향(intercept_)을 해석함',
    modules: 'sklearn.linear_model.LinearRegression, fit()',
  },
  {
    key: 'evaluate',
    stage: '5. 성능 평가 및 수정',
    highCriteria: '결정 계수(R²)와 실제·예측 오차를 분석하고 핵심 특성(Schooling) 및 이상치 영향을 검증함',
    modules: 'r2_score(), predict(), plt.scatter(), plt.plot()',
  },
];

const HEATMAP_COLS: { key: 'lifeExpectancy' | FeatureKey; label: string }[] = [
  { key: 'lifeExpectancy', label: '기대수명' },
  { key: 'schooling', label: '교육연수' },
  { key: 'incomeComposition', label: '소득지수' },
  { key: 'adultMortality', label: '성인사망' },
  { key: 'bmi', label: 'BMI' },
  { key: 'gdp', label: 'GDP' },
  { key: 'population', label: '인구수' },
];

interface LifeExpectancyLabProps {
  teacherMode: boolean;
  presentationMode: boolean;
  progressHook: ReturnType<typeof useProjectProgress>;
}

export const LifeExpectancyLab: React.FC<LifeExpectancyLabProps> = ({
  teacherMode,
  presentationMode,
  progressHook,
}) => {
  const {
    progress,
    toggleStepComplete,
    updateRole,
    updateQuiz,
    updateRubric,
    updateMeta,
    resetProgress,
  } = progressHook;

  const [activeStepIdx, setActiveStepIdx] = useState(0);

  // Step 1 state
  const [tableFilter, setTableFilter] = useState<'all' | 'Developed' | 'Developing' | 'missing'>('all');

  // Step 2 state (Preprocessing Simulator)
  const [dropNaApplied, setDropNaApplied] = useState(false);
  const [encodeApplied, setEncodeApplied] = useState(false);

  // Step 3 state (Visualization Explorer)
  const [vizTab, setVizTab] = useState<'hist' | 'heatmap' | 'violin'>('heatmap');
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number; val: number } | null>({
    r: 0,
    c: 1,
    val: 0.78,
  });

  // Step 4 state (Live Linear Regression Lab)
  const [selectedFeatures, setSelectedFeatures] = useState<FeatureKey[]>([
    'schooling',
    'incomeComposition',
    'adultMortality',
    'statusNum',
    'bmi',
    'polio',
    'gdp',
    'alcohol',
    'totalExpenditure',
    'population',
  ]);
  const [testSize, setTestSize] = useState(0.2);
  const [randomState, setRandomState] = useState(96);

  // Step 5 state (Schooling single variable + outlier toggle)
  const [removeOutliers, setRemoveOutliers] = useState(false);
  const [simSchooling, setSimSchooling] = useState(14.0);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  const cleanData = useMemo(() => getCleanLifeData(), []);
  const missingCounts = useMemo(() => getMissingCounts(), []);

  // Filtered rows for Step 1
  const step1Rows = useMemo(() => {
    if (tableFilter === 'missing') return RAW_LIFE_DATA.filter(hasMissingValue);
    if (tableFilter === 'Developed') return RAW_LIFE_DATA.filter((r) => r.status === 'Developed');
    if (tableFilter === 'Developing') return RAW_LIFE_DATA.filter((r) => r.status === 'Developing');
    return RAW_LIFE_DATA;
  }, [tableFilter]);

  // Step 2 preview rows (show mix of clean + missing rows so user sees dropna effect dramatically!)
  const step2PreviewRows = useMemo(() => {
    const base = [
      RAW_LIFE_DATA[0],
      RAW_LIFE_DATA[2],
      RAW_LIFE_DATA[26],
      RAW_LIFE_DATA[53], // Tuvalu NaN
      RAW_LIFE_DATA[54], // Monaco NaN
      RAW_LIFE_DATA[55], // Congo NaN
      RAW_LIFE_DATA[56], // Iceland NaN
      RAW_LIFE_DATA[57], // Syria NaN
      RAW_LIFE_DATA[47],
      RAW_LIFE_DATA[58], // Cuba NaN
    ];
    return dropNaApplied ? base.filter((r) => !hasMissingValue(r)) : base;
  }, [dropNaApplied]);

  // Step 3 Heatmap Matrix
  const heatmapMatrix = useMemo(() => {
    return HEATMAP_COLS.map((rowCol) =>
      HEATMAP_COLS.map((colCol) => {
        const xs = cleanData.map((d) => d[rowCol.key]);
        const ys = cleanData.map((d) => d[colCol.key]);
        return Number(pearsonCorrelation(xs, ys).toFixed(2));
      })
    );
  }, [cleanData]);

  // Step 3 Histogram bins
  const histBins = useMemo(() => {
    const bins = [
      { label: '50–55', min: 50, max: 55, count: 0 },
      { label: '55–60', min: 55, max: 60, count: 0 },
      { label: '60–65', min: 60, max: 65, count: 0 },
      { label: '65–70', min: 65, max: 70, count: 0 },
      { label: '70–75', min: 70, max: 75, count: 0 },
      { label: '75–80', min: 75, max: 80, count: 0 },
      { label: '80–85', min: 80, max: 86, count: 0 },
    ];
    cleanData.forEach((d) => {
      const b = bins.find((bin) => d.lifeExpectancy >= bin.min && d.lifeExpectancy < bin.max);
      if (b) b.count++;
    });
    return bins;
  }, [cleanData]);

  // Step 3 Developed vs Developing stats
  const statusStats = useMemo(() => {
    const dev = cleanData.filter((d) => d.status === 'Developed').map((d) => d.lifeExpectancy);
    const ing = cleanData.filter((d) => d.status === 'Developing').map((d) => d.lifeExpectancy);
    const stats = (arr: number[]) => {
      const sorted = [...arr].sort((a, b) => a - b);
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      return {
        min: sorted[0],
        q1: sorted[Math.floor(sorted.length * 0.25)],
        med: sorted[Math.floor(sorted.length * 0.5)],
        q3: sorted[Math.floor(sorted.length * 0.75)],
        max: sorted[sorted.length - 1],
        avg: Number(avg.toFixed(1)),
        values: arr,
      };
    };
    return { developed: stats(dev), developing: stats(ing) };
  }, [cleanData]);

  // Step 4 Live Multi-variable Regression
  const regResult = useMemo(
    () => runLinearRegression(cleanData, selectedFeatures, testSize, randomState),
    [cleanData, selectedFeatures, testSize, randomState]
  );

  // Step 5 Single-variable Schooling Regression
  const schoolingData = useMemo(
    () => (removeOutliers ? cleanData.filter((d) => d.schooling > 0) : cleanData),
    [cleanData, removeOutliers]
  );

  const schoolingReg = useMemo(
    () => runLinearRegression(schoolingData, ['schooling'], 0.2, 96),
    [schoolingData]
  );

  const schoolingSlope = schoolingReg.coefficients.schooling || 0;
  const schoolingIntercept = schoolingReg.intercept || 0;
  const predictedAtSim = Number((schoolingSlope * simSchooling + schoolingIntercept).toFixed(1));

  const toggleFeature = (key: FeatureKey) => {
    setSelectedFeatures((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      }
      return [...prev, key];
    });
  };

  const experimentSummary = `선택 특성 ${selectedFeatures.length}개 / test_size=${Math.round(
    testSize * 100
  )}% 기준 결정 계수 R²=${regResult.r2Test.toFixed(3)}, 평균 오차 MAE=${regResult.maeTest.toFixed(
    2
  )}년 | Schooling 단일 회귀(${removeOutliers ? '이상치 제외' : '이상치 포함'}) R²=${schoolingReg.r2Test.toFixed(3)}`;

  const corrColor = (v: number) => {
    if (v >= 0.7) return 'bg-indigo-600 text-white';
    if (v >= 0.4) return 'bg-indigo-400 text-white';
    if (v >= 0.15) return 'bg-indigo-100 text-indigo-900';
    if (v <= -0.6) return 'bg-rose-600 text-white';
    if (v <= -0.3) return 'bg-rose-300 text-rose-950';
    return 'bg-slate-100 text-slate-600';
  };

  return (
    <LabShell
      unitBadge="IV-2 · 정형 데이터 예측"
      unitTitle="기대 수명 예측하기"
      sdgLabel="SDGs 3번 건강하고 행복한 삶 보장"
      accent="indigo"
      steps={IV2_STEPS}
      activeStepIdx={activeStepIdx}
      completedSteps={progress.completedSteps}
      presentationMode={presentationMode}
      onSelectStep={setActiveStepIdx}
      onToggleComplete={toggleStepComplete}
    >
      {/* STEP 1: Problem Definition & WHO Data Explorer */}
      {activeStepIdx === 0 && (
        <>
          {/* Structured Core Learning Board (Step 1) */}
          <CoreConceptBoard
            accent="indigo"
            heading="정형 데이터와 기대 수명 예측 문제 이해하기"
            subtitle="교과서 p.191–192 핵심 사항을 먼저 확인하고 아래 데이터 탐색기로 검증해 보세요."
            cards={[
              {
                tag: '1. 문제 정의 (SDGs 3번)',
                title: '건강하고 행복한 삶 보장',
                summary:
                  '국가의 보건·경제·교육 지표(20여 개 속성)를 바탕으로 그 나라의 평균 기대 수명(연속 수치)을 예측하는 모델을 만듭니다.',
                highlight: '목표: Life expectancy 예측',
              },
              {
                tag: '2. 정형 데이터 구조',
                title: '행(국가·연도) × 열(속성) 표',
                summary:
                  '정형 데이터는 엑셀·CSV처럼 고정된 행과 열을 가집니다. WHO 원본 데이터는 2,938개 행과 22개 열로 구성됩니다.',
                highlight: '입력 특성(X) → 타깃(y)',
              },
              {
                tag: '3. 자료형 점검 포인트',
                title: '수치형 vs 문자형(object)',
                summary:
                  '기계학습 모델은 숫자만 계산합니다. float64/int64는 바로 쓸 수 있지만 Country·Status 같은 object(문자열)는 전처리가 필요합니다.',
                highlight: 'df.info()로 자료형·결측치 확인',
              },
            ]}
            terms={[
              {
                term: '정형 데이터',
                meaning: '행(레코드)과 열(필드/속성)로 규칙적으로 구조화된 표 형태 데이터입니다. CSV 파일이 대표적입니다.',
              },
              {
                term: '특성(Feature, X)',
                meaning: '예측에 사용하는 입력 변수들입니다. 이 프로젝트에서는 교육 연수, 소득 지수, 성인 사망률, GDP 등이 해당합니다.',
              },
              {
                term: '타깃(Target, y)',
                meaning: '인공지능 모델이 최종적으로 맞혀야 하는 정답 열입니다. 여기서는 기대 수명(Life expectancy)입니다.',
              },
              {
                term: 'SDGs 3번',
                meaning: 'UN 지속가능발전목표 17개 중 3번으로 "모든 연령층을 위한 건강한 삶 보장과 복지 증진"을 뜻합니다.',
              },
            ]}
            callout="아래 데이터 탐색기에서 '결측치(NaN) 포함 행' 필터와 Status(object) 열을 직접 확인해 보세요."
          />

          {/* Team Role Assignment Board (p.191) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">모둠원 역할 분담 보드 (p.191)</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { key: 'planner', label: '프로젝트 기획자', hint: '목표·일정 수립' },
                { key: 'collector', label: '데이터 수집가', hint: 'WHO CSV 확보' },
                { key: 'analyst', label: '데이터 분석가', hint: '전처리·시각화' },
                { key: 'developer', label: '모델 개발자', hint: '선형 회귀 학습' },
                { key: 'presenter', label: '프로젝트 발표자', hint: '결과 공유·정리' },
              ].map((role) => (
                <div key={role.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-xs font-bold text-slate-800">{role.label}</div>
                  <div className="text-[11px] text-slate-400 mb-2">{role.hint}</div>
                  <input
                    type="text"
                    value={progress.roles[role.key] || ''}
                    onChange={(e) => updateRole(role.key, e.target.value)}
                    placeholder="이름 입력"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-400"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Interactive WHO Dataset Table Explorer */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="p-4 sm:px-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">
                  WHO 기대 수명 데이터 탐색기 (df.head() / df.info())
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `전체 (${RAW_LIFE_DATA.length})` },
                    { id: 'Developed', label: '선진국 (Developed)' },
                    { id: 'Developing', label: '개발도상국 (Developing)' },
                    { id: 'missing', label: '결측치(NaN) 포함 행' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTableFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      tableFilter === f.id
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Country <span className="font-mono text-[10px] text-slate-400">object</span></th>
                    <th className="px-3 py-2.5 font-semibold">Status <span className="font-mono text-[10px] text-amber-600">object</span></th>
                    <th className="px-3 py-2.5 font-semibold text-indigo-700 bg-indigo-50/70">Life expectancy (타깃)</th>
                    <th className="px-3 py-2.5 font-semibold">Schooling</th>
                    <th className="px-3 py-2.5 font-semibold">Income comp.</th>
                    <th className="px-3 py-2.5 font-semibold">Adult Mortality</th>
                    <th className="px-3 py-2.5 font-semibold">GDP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {step1Rows.slice(0, 14).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2 font-medium text-slate-900">{r.country}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            r.status === 'Developed'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-mono font-bold bg-indigo-50/30">
                        {r.lifeExpectancy === null ? (
                          <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">NaN</span>
                        ) : (
                          `${r.lifeExpectancy}세`
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {r.schooling === null ? <span className="text-rose-600">NaN</span> : r.schooling}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {r.incomeComposition === null ? <span className="text-rose-600">NaN</span> : r.incomeComposition}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {r.adultMortality === null ? <span className="text-rose-600">NaN</span> : r.adultMortality}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {r.gdp === null ? <span className="text-rose-600">NaN</span> : r.gdp.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
              <span>상위 {Math.min(14, step1Rows.length)}개 행 표시 (필터 결과 총 {step1Rows.length}행)</span>
              <span>⚠️ 원본 CSV에서는 일부 열 이름 앞뒤 공백(예: 'Life expectancy ')을 주의해야 합니다.</span>
            </div>
          </div>

          <CodePanel
            title="데이터 로드 및 구조 확인 (p.192)"
            colabHint="Kaggle에서 'Life Expectancy (WHO)'를 검색해 Life Expectancy Data.csv를 코랩에 업로드하세요."
            lines={[
              { code: 'import pandas as pd', tip: '표 형태(정형 데이터)를 다루는 핵심 라이브러리 Pandas를 불러옵니다.' },
              { code: "df = pd.read_csv('Life Expectancy Data.csv')", tip: 'CSV 파일을 데이터프레임(df)으로 읽어옵니다.' },
              { code: 'df.info()', tip: '전체 행/열 수(2,938×22), 결측치가 아닌 값 개수, 자료형(float64/object)을 한눈에 확인합니다.' },
              { code: 'df.head()', tip: '상위 5개 행을 미리 보며 속성과 데이터 형태를 점검합니다.' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="이 데이터셋에서 인공지능이 맞혀야 할 정답(타깃) 열은 무엇이며, 문자형(object) 열은 왜 그대로 모델에 넣기 어려울까요?"
            answerGuide="타깃 변수는 'Life expectancy'입니다. 'Country'와 'Status'는 문자열(object)이므로 수학적 계산을 하는 선형 회귀 모델에 넣기 전 제거하거나 숫자(0, 1)로 인코딩해야 합니다."
            caution="원본 Kaggle CSV 파일의 열 이름에 공백이 포함되어 있어 코랩 실습 시 KeyError가 자주 발생합니다. df.columns를 출력해 확인하도록 지도하세요."
          />

          <QuickCheck
            question="WHO 기대 수명 데이터에서 df.info()를 실행했을 때, 수치형(float/int)이 아니라 문자열(object)로 되어 있어 전처리가 필요한 속성은?"
            options={['Life expectancy', 'Status (Developed / Developing)', 'Schooling', 'Adult Mortality']}
            correctIndex={1}
            explanation="Status 열은 'Developed'와 'Developing' 같은 문자열(범주형 데이터)이므로 다음 단계에서 숫자 0과 1로 변환해야 합니다."
            selectedIndex={progress.quizAnswers['iv2-q1']}
            onSelect={(i) => updateQuiz('iv2-q1', i)}
          />
        </>
      )}

      {/* STEP 2: Data Preprocessing Simulator */}
      {activeStepIdx === 1 && (
        <>
          <CoreConceptBoard
            accent="indigo"
            heading="데이터 전처리 핵심: 왜 결측치를 없애고 숫자로 바꿀까?"
            subtitle="교과서 p.193 — 모델 학습 전 데이터를 깨끗한 수치 행렬로 정제하는 2가지 필수 단계입니다."
            cards={[
              {
                tag: '전처리 ① 결측치 처리',
                title: '빈칸(NaN)이 있으면 학습 오류 발생',
                summary:
                  '누락된 값(NaN)은 수학 연산이 불가능하므로 제거(dropna)하거나 평균·중앙값으로 대체(fillna)해야 합니다. 본 프로젝트는 충분한 행이 있어 제거 방식을 씁니다.',
                highlight: 'df.isna().sum() → df.dropna()',
              },
              {
                tag: '전처리 ② 범주형 인코딩',
                title: '문자 범주를 숫자 코드로 변환',
                summary:
                  "선형 회귀는 가중치를 곱해 더하는 수식 모델이므로 'Developing'과 'Developed' 같은 문자를 0과 1로 바꾸어 계산 가능하게 만듭니다.",
                highlight: "Developing → 0 / Developed → 1",
              },
            ]}
            terms={[
              {
                term: '결측치 (NaN)',
                meaning: 'Not a Number의 약자로, 조사 누락 등으로 비어 있는 데이터 칸을 의미합니다.',
              },
              {
                term: 'df.dropna()',
                meaning: '결측치가 하나라도 들어 있는 행 전체를 삭제해 완전한 행만 남기는 Pandas 함수입니다.',
              },
              {
                term: '범주형 인코딩',
                meaning: '문자열로 표현된 범주(등급·국가유형 등)를 모델이 계산할 수 있는 수치(0, 1 등)로 변환하는 작업입니다.',
              },
            ]}
            callout="아래 실험기에서 두 버튼을 차례로 눌러 NaN 행이 사라지고 Status가 0/1로 바뀌는 모습을 확인하세요."
          />
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-indigo-600" />
                  인터랙티브 전처리 실험기 — 버튼으로 직접 변환해 보기
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  두 전처리 스위치를 켜고 끄며 데이터 행 수, 결측치(NaN), 문자형 열이 어떻게 바뀌는지 확인하세요.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDropNaApplied((v) => !v)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    dropNaApplied
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                      : 'bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-50'
                  }`}
                >
                  {dropNaApplied ? '✓ 결측치 제거 적용됨 (dropna)' : '1) 결측치 제거 실행 (df.dropna)'}
                </button>
                <button
                  type="button"
                  onClick={() => setEncodeApplied((v) => !v)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    encodeApplied
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                      : 'bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-50'
                  }`}
                >
                  {encodeApplied ? '✓ 범주형 인코딩 적용됨 (0/1)' : '2) 범주형 숫자 변환 (replace)'}
                </button>
              </div>
            </div>

            {/* Live KPI Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="text-xs text-slate-500">현재 데이터 행 수 (df.shape)</div>
                <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                  {dropNaApplied ? `${cleanData.length}행` : `${RAW_LIFE_DATA.length}행`}
                  {dropNaApplied && (
                    <span className="text-xs font-semibold text-rose-600 ml-2">
                      (-{RAW_LIFE_DATA.length - cleanData.length}행 제거)
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  교과서 전체 데이터: 2,938행 → 결측 제거 후 1,649행
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="text-xs text-slate-500">남은 결측치 총합 (df.isna().sum())</div>
                <div
                  className={`text-2xl font-extrabold font-mono mt-1 ${
                    dropNaApplied ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {dropNaApplied
                    ? '0개'
                    : `${Object.values(missingCounts).reduce((a, b) => a + b, 0)}개`}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {dropNaApplied ? '모든 결측 행이 깨끗이 정리됨' : 'NaN이 남아있으면 학습 시 오류 발생'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="text-xs text-slate-500">Status 열 표현 방식</div>
                <div className="text-lg font-extrabold font-mono text-indigo-700 mt-1.5">
                  {encodeApplied ? '0 (개도국) / 1 (선진국)' : "'Developing' / 'Developed'"}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {encodeApplied ? '수치 연산 가능 상태' : '문자열(object) — 모델 직접 입력 불가'}
                </div>
              </div>
            </div>

            {/* Live Table Preview */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Country</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Life expectancy</th>
                    <th className="px-3 py-2">Alcohol</th>
                    <th className="px-3 py-2">Total exp.</th>
                    <th className="px-3 py-2">GDP</th>
                    <th className="px-3 py-2">상태</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {step2PreviewRows.map((r) => {
                    const missing = hasMissingValue(r);
                    return (
                      <tr key={r.id} className={missing ? 'bg-rose-50/50' : 'bg-white'}>
                        <td className="px-3 py-2 font-semibold text-slate-800">{r.country}</td>
                        <td className="px-3 py-2 font-mono">
                          {encodeApplied ? (
                            <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold">
                              {r.status === 'Developed' ? 1 : 0}
                            </span>
                          ) : (
                            <span className="text-slate-600">{r.status}</span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {r.lifeExpectancy === null ? (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">NaN</span>
                          ) : (
                            r.lifeExpectancy
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {r.alcohol === null ? (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">NaN</span>
                          ) : (
                            r.alcohol
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {r.totalExpenditure === null ? (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">NaN</span>
                          ) : (
                            r.totalExpenditure
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {r.gdp === null ? (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">NaN</span>
                          ) : (
                            r.gdp.toLocaleString()
                          )}
                        </td>
                        <td className="px-3 py-2">
                          {missing ? (
                            <span className="text-rose-600 font-semibold">결측 행</span>
                          ) : (
                            <span className="text-emerald-600 font-semibold">정상</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <CodePanel
            title="결측치 제거 및 범주형 인코딩 (p.193)"
            lines={[
              { code: 'df.isna().sum()', tip: '각 열에 결측치(NaN)가 몇 개씩 있는지 합계로 확인합니다.' },
              { code: 'df = df.dropna()', tip: '결측치가 하나라도 포함된 행을 모두 삭제합니다.' },
              { code: "df = df.replace({'Developing': 0, 'Developed': 1})", tip: '문자형 Status 값을 기계학습 모델이 계산할 수 있는 0과 1로 변환합니다.' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="결측치를 무조건 삭제(dropna)하는 것 외에 다른 처리 방법은 없을까요?"
            answerGuide="평균값이나 중앙값으로 대체(fillna)하는 방법도 있습니다. 다만 본 프로젝트에서는 데이터 양이 충분하고(2,938행) 정확한 국가 지표를 유지하기 위해 dropna()를 사용합니다."
          />

          <QuickCheck
            question="범주형 데이터인 Status 열을 {'Developing': 0, 'Developed': 1}로 변환하는 가장 핵심적인 이유는?"
            options={[
              '파일 용량을 절반으로 줄이기 위해',
              '선형 회귀 등 기계학습 알고리즘이 수치 연산을 수행할 수 있도록 하기 위해',
              '그래프 색상을 파란색으로 바꾸기 위해',
              '결측치를 자동으로 채우기 위해',
            ]}
            correctIndex={1}
            explanation="기계학습 모델은 내부적으로 가중치를 곱하고 더하는 수치 계산을 하므로 문자형 범주 데이터를 숫자로 인코딩해야 합니다."
            selectedIndex={progress.quizAnswers['iv2-q2']}
            onSelect={(i) => updateQuiz('iv2-q2', i)}
          />
        </>
      )}

      {/* STEP 3: Visualization & Correlation Explorer */}
      {activeStepIdx === 2 && (
        <>
          <CoreConceptBoard
            accent="indigo"
            heading="시각화 목적 & 상관계수(r) 읽는 법 한눈에 정리"
            subtitle="교과서 p.194–196 — 어떤 그래프를 언제 쓰고, 상관계수 숫자가 무엇을 뜻하는지 파악하세요."
            cards={[
              {
                tag: '히스토그램 (hist)',
                title: '하나의 수치 분포 확인',
                summary:
                  '기대 수명이 어느 나이대에 가장 몰려 있는지(75~80세 최다), 한쪽으로 치우쳐 있는지 구간별 막대로 봅니다.',
                highlight: '단일 변수 분포 파악',
              },
              {
                tag: '상관관계 히트맵 (heatmap)',
                title: '모든 속성 간 영향력 비교',
                summary:
                  '+1에 가까우면 강한 양의 상관(함께 증가), -1에 가까우면 강한 음의 상관(반대 방향), 0에 가까우면 관계가 거의 없습니다.',
                highlight: '-1(음) ◀ 0(무관) ▶ +1(양)',
              },
              {
                tag: '바이올린·산점도 (violin / pair)',
                title: '집단 간 차이·관계 패턴 확인',
                summary:
                  '선진국(1)과 개발도상국(0)의 기대 수명 분포 차이나, GDP·홍역 등과 기대 수명의 점 분포를 직관적으로 비교합니다.',
                highlight: '집단 비교 · 이상치 발견',
              },
            ]}
            terms={[
              {
                term: '양(+)의 상관관계',
                meaning: '한 변수가 커질 때 다른 변수도 함께 커지는 관계입니다. 예: 교육 연수(Schooling) ↑ → 기대 수명 ↑',
              },
              {
                term: '음(-)의 상관관계',
                meaning: '한 변수가 커질 때 다른 변수는 작아지는 관계입니다. 예: 성인 사망률(Adult Mortality) ↑ → 기대 수명 ↓',
              },
              {
                term: '상관 ≠ 인과',
                meaning: '두 지표가 함께 움직인다고 해서 반드시 하나가 다른 하나의 직접 원인이라고 단정할 수는 없습니다.',
              },
            ]}
            callout="아래 히트맵에서 셀을 직접 클릭해 '기대수명'과 상관이 가장 높은 속성(교육·소득)과 낮은 속성(인구수)을 확인해 보세요."
          />
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  교과서 핵심 시각화 탐색기 (p.194–196)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  탭을 전환하며 기대 수명 분포, 속성 간 상관관계, 국가 수준별 차이를 직접 확인하세요.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { id: 'heatmap', label: '상관관계 히트맵' },
                    { id: 'hist', label: '기대 수명 히스토그램' },
                    { id: 'violin', label: '선진국 vs 개도국 비교' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setVizTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      vizTab === t.id
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB 1: Interactive Correlation Heatmap */}
            {vizTab === 'heatmap' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-8 overflow-x-auto">
                  <div className="inline-block min-w-full">
                    <div
                      className="grid gap-1 text-[11px]"
                      style={{ gridTemplateColumns: `82px repeat(${HEATMAP_COLS.length}, minmax(52px, 1fr))` }}
                    >
                      <div />
                      {HEATMAP_COLS.map((c) => (
                        <div key={c.key} className="text-center font-bold text-slate-600 py-1 truncate">
                          {c.label}
                        </div>
                      ))}

                      {HEATMAP_COLS.map((rowCol, rIdx) => (
                        <React.Fragment key={rowCol.key}>
                          <div className="font-bold text-slate-700 flex items-center pr-2 justify-end">
                            {rowCol.label}
                          </div>
                          {HEATMAP_COLS.map((colCol, cIdx) => {
                            const val = heatmapMatrix[rIdx][cIdx];
                            const isPicked = selectedCell?.r === rIdx && selectedCell?.c === cIdx;
                            return (
                              <button
                                key={colCol.key}
                                type="button"
                                onClick={() => setSelectedCell({ r: rIdx, c: cIdx, val })}
                                className={`h-11 rounded-lg font-mono font-bold text-xs flex items-center justify-center transition-transform cursor-pointer ${corrColor(
                                  val
                                )} ${isPicked ? 'ring-2 ring-slate-900 scale-105' : 'hover:opacity-90'}`}
                              >
                                {val.toFixed(2)}
                              </button>
                            );
                          })}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
                  <div className="text-xs font-bold text-indigo-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    선택한 상관계수 해석
                  </div>
                  {selectedCell && (
                    <>
                      <div className="text-sm font-bold text-slate-900">
                        {HEATMAP_COLS[selectedCell.r].label} ↔ {HEATMAP_COLS[selectedCell.c].label}
                      </div>
                      <div className="text-3xl font-extrabold font-mono text-indigo-700">
                        r = {selectedCell.val.toFixed(2)}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {selectedCell.r === selectedCell.c
                          ? '자기 자신과의 상관계수는 항상 1.00입니다.'
                          : selectedCell.val >= 0.6
                          ? '강한 양(+)의 상관관계입니다. 한 값이 커질수록 다른 값도 뚜렷하게 높아지는 핵심 예측 변수입니다!'
                          : selectedCell.val <= -0.6
                          ? '강한 음(-)의 상관관계입니다. 성인 사망률이 높을수록 기대 수명이 급격히 낮아집니다.'
                          : Math.abs(selectedCell.val) < 0.2
                          ? '상관관계가 거의 없습니다(0에 가까움). 인구수(Population) 등은 기대 수명 예측에 직접 영향이 매우 적습니다.'
                          : '중간 수준의 상관관계가 존재합니다.'}
                      </p>
                    </>
                  )}
                  <div className="pt-2 border-t border-indigo-200/70 text-[11px] text-slate-600 space-y-1">
                    <div>• <strong>핵심 발견 1:</strong> 교육연수(Schooling), 소득지수(Income)가 강한 양의 상관</div>
                    <div>• <strong>핵심 발견 2:</strong> 성인사망률(Adult Mortality)은 강한 음의 상관</div>
                    <div>• <strong>핵심 발견 3:</strong> 인구수(Population)는 거의 무관</div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Histogram */}
            {vizTab === 'hist' && (
              <div className="space-y-4">
                <div className="h-64 flex items-end gap-2 sm:gap-4 px-2 pt-6 pb-2 border-b border-slate-200">
                  {histBins.map((b) => {
                    const maxCount = Math.max(...histBins.map((x) => x.count));
                    const heightPct = maxCount ? (b.count / maxCount) * 100 : 0;
                    const isPeak = b.count === maxCount;
                    return (
                      <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-xs font-mono font-bold text-slate-700">{b.count}</span>
                        <div
                          className={`w-full max-w-16 rounded-t-xl transition-all ${
                            isPeak ? 'bg-indigo-600' : 'bg-indigo-300/80 hover:bg-indigo-400'
                          }`}
                          style={{ height: `${Math.max(8, heightPct)}%` }}
                        />
                        <span className="text-[11px] font-mono text-slate-500">{b.label}세</span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  📌 <strong>핵심 관찰 (p.194):</strong> 기대 수명은 주로 <strong>75~85세 구간에 가장 많이 분포</strong>하며,
                  일부 저개발 국가가 50~65세 구간에 분포해 왼쪽으로 꼬리가 긴 형태를 보입니다.
                </p>
              </div>
            )}

            {/* TAB 3: Developed vs Developing Distribution */}
            {vizTab === 'violin' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      title: 'Developed (선진국 = 1)',
                      stat: statusStats.developed,
                      color: 'indigo',
                      note: '65세 미만 국가가 없고, 대부분 75~84세의 높은 구간에 밀집해 있습니다.',
                    },
                    {
                      title: 'Developing (개발도상국 = 0)',
                      stat: statusStats.developing,
                      color: 'amber',
                      note: '51세부터 80세까지 폭넓게 분포하며, 선진국보다 평균 기대 수명이 약 10년 낮습니다.',
                    },
                  ].map((g) => (
                    <div key={g.title} className="rounded-xl border border-slate-200 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{g.title}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                            g.color === 'indigo'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          평균 {g.stat.avg}세
                        </span>
                      </div>

                      {/* Horizontal Box + Dots Plot (50 to 85 scale) */}
                      <div className="relative h-14 bg-slate-50 rounded-lg border border-slate-100 px-3 flex items-center">
                        {/* Range line */}
                        <div
                          className="absolute h-0.5 bg-slate-400"
                          style={{
                            left: `${((g.stat.min - 48) / 38) * 100}%`,
                            width: `${((g.stat.max - g.stat.min) / 38) * 100}%`,
                          }}
                        />
                        {/* IQR Box */}
                        <div
                          className={`absolute h-7 rounded-md opacity-80 ${
                            g.color === 'indigo' ? 'bg-indigo-500' : 'bg-amber-500'
                          }`}
                          style={{
                            left: `${((g.stat.q1 - 48) / 38) * 100}%`,
                            width: `${((g.stat.q3 - g.stat.q1) / 38) * 100}%`,
                          }}
                        />
                        {/* Median line */}
                        <div
                          className="absolute h-9 w-0.5 bg-slate-900"
                          style={{ left: `${((g.stat.med - 48) / 38) * 100}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[11px] font-mono text-slate-500">
                        <span>최소 {g.stat.min}세</span>
                        <span>중앙값 {g.stat.med}세</span>
                        <span>최대 {g.stat.max}세</span>
                      </div>
                      <p className="text-xs text-slate-600">{g.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <CodePanel
            title="데이터 시각화 코드 (p.194–196)"
            lines={[
              { code: "df['Life expectancy'].hist()", tip: '기대 수명의 구간별 빈도를 히스토그램으로 확인합니다.' },
              { code: "sns.heatmap(df.corr(numeric_only=True), annot=True, cmap='coolwarm')", tip: '모든 수치 열 사이의 상관계수를 색상 지도로 한눈에 비교합니다.' },
              { code: "px.violin(df, x='Status', y='Life expectancy', color='Status', box=True)", tip: '선진국(1)과 개발도상국(0)의 기대 수명 분포와 박스플롯을 나란히 비교합니다.' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="히트맵에서 상관계수가 높다고 해서 반드시 '인과관계'라고 말할 수 있을까요?"
            answerGuide="상관관계는 두 변수가 함께 움직이는 경향을 보여줄 뿐 직접 원인을 단정하지는 않습니다. 예컨대 교육 연수가 높은 국가는 의료·소득 수준도 함께 높아 기대 수명이 높게 나타납니다."
          />

          <QuickCheck
            question="상관관계 히트맵 분석 결과, 기대 수명(Life expectancy)과 가장 강한 양(+)의 상관관계를 보이는 핵심 속성 조합은?"
            options={[
              'Population(인구수)과 Total expenditure(보건 지출 비율)',
              'Schooling(교육 연수)과 Income composition(소득 자원 지수)',
              'Measles(홍역 발병 수)와 Adult Mortality(성인 사망률)',
              'Year(연도)와 Population(인구수)',
            ]}
            correctIndex={1}
            explanation="교육 연수(Schooling)와 소득 자원 지수(Income composition)는 기대 수명과 매우 높은 양(+)의 상관관계를 보이며, 인구수는 거의 무관합니다."
            selectedIndex={progress.quizAnswers['iv2-q3']}
            onSelect={(i) => updateQuiz('iv2-q3', i)}
          />
        </>
      )}

      {/* STEP 4: Live Multi-Variable Linear Regression Lab */}
      {activeStepIdx === 3 && (
        <>
          <CoreConceptBoard
            accent="indigo"
            heading="선형 회귀(Linear Regression)와 결정 계수(R²) 핵심 원리"
            subtitle="교과서 p.197–199 — 연속 수치를 예측하는 지도학습 회귀의 핵심 3요소입니다."
            cards={[
              {
                tag: '1. 왜 훈련/테스트를 나눌까?',
                title: '80% 학습 · 20% 시험 평가',
                summary:
                  '공부한 문제(훈련 데이터)로만 시험 보면 진짜 실력을 알 수 없습니다. 모델이 처음 보는 20% 테스트 데이터로 일반화 성능을 검증합니다.',
                highlight: 'train_test_split(test_size=0.2)',
              },
              {
                tag: '2. 선형 회귀의 핵심 수식',
                title: 'y = w₁x₁ + w₂x₂ + ... + b',
                summary:
                  '각 특성(x)의 중요도를 나타내는 가중치(w, coef_)와 기본 출발점인 편향(b, intercept_)을 데이터로부터 자동 학습합니다.',
                highlight: '학습 결과: coef_ & intercept_',
              },
              {
                tag: '3. 성능 평가 지표 (R²)',
                title: '결정 계수: 1에 가까울수록 우수',
                summary:
                  '모델이 실제 기대 수명의 차이를 몇 %나 설명하는지 나타냅니다. 교과서 전체 특성 학습 결과는 약 0.7935(79%)입니다.',
                highlight: '0.8↑ 우수 · 0.5~0.7 보통 · 0↓ 낮음',
              },
            ]}
            compareTable={{
              title: '지도학습의 두 갈래: 회귀(예측) vs 분류 비교',
              leftHeader: '회귀 / 예측 (IV-2 기대 수명)',
              rightHeader: '분류 (IV-3 산불 이미지)',
              rows: [
                { label: '출력 형태', left: '연속적인 실수 값 (예: 78.4세)', right: '정해진 범주·라벨 (예: 산불 0 / 비산불 1)' },
                { label: '대표 평가 지표', left: '결정 계수(R²), 평균 오차(MAE/MSE)', right: '정확도(Accuracy), 혼동 행렬' },
              ],
            }}
            callout="아래 실험실에서 '낮은 상관만 (비교 실험)' 버튼을 눌러 특성 선택이 R²에 미치는 극적인 차이를 직접 확인해 보세요!"
          />
          <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                  실시간 선형 회귀(LinearRegression) 학습·평가 실험실
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  입력 특성과 테스트 비율(test_size)을 바꾸면 브라우저에서 선형 회귀 모델이 즉시 재학습됩니다.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedFeatures(FEATURE_METAS.map((f) => f.key))}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold cursor-pointer"
                >
                  전체 특성 (교과서)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFeatures(['schooling', 'incomeComposition', 'adultMortality'])}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  핵심 3개만
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFeatures(['population', 'totalExpenditure'])}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                >
                  낮은 상관만 (비교 실험)
                </button>
              </div>
            </div>

            {/* Feature Selector Pills */}
            <div>
              <div className="text-xs font-bold text-slate-600 mb-2">
                1) 입력 특성(X) 선택 ({selectedFeatures.length}개 선택됨)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FEATURE_METAS.map((f) => {
                  const active = selectedFeatures.includes(f.key);
                  return (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => toggleFeature(f.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        active
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {f.labelKo} <span className="font-mono opacity-75 text-[10px]">({f.colName.split(' ')[0]})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Train / Test Split Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>테스트 데이터 비율 (test_size)</span>
                  <span className="font-mono text-indigo-700">
                    {Math.round((1 - testSize) * 100)}% 훈련 : {Math.round(testSize * 100)}% 테스트
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={0.4}
                  step={0.05}
                  value={testSize}
                  onChange={(e) => setTestSize(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>10%</span>
                  <span>교과서 기본 20% (8:2)</span>
                  <span>40%</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>분할 시드 (random_state)</span>
                  <span className="font-mono text-indigo-700">{randomState}</span>
                </div>
                <div className="flex gap-1.5">
                  {[96, 42, 7, 2025].map((seed) => (
                    <button
                      key={seed}
                      type="button"
                      onClick={() => setRandomState(seed)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                        randomState === seed
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {seed === 96 ? '96 (교과서)' : seed}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Metrics KPI */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3.5">
                <div className="text-[11px] font-bold text-indigo-700">테스트 결정 계수 (R²)</div>
                <div
                  className={`text-2xl font-extrabold font-mono mt-1 ${
                    regResult.r2Test >= 0.75
                      ? 'text-indigo-700'
                      : regResult.r2Test >= 0.4
                      ? 'text-amber-600'
                      : 'text-rose-600'
                  }`}
                >
                  {regResult.r2Test.toFixed(3)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  1.0에 가까울수록 우수 (교과서 ~0.794)
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="text-[11px] font-bold text-slate-500">평균 예측 오차 (MAE)</div>
                <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                  ±{regResult.maeTest.toFixed(1)}년
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">실제와 예측의 평균 차이</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="text-[11px] font-bold text-slate-500">편향 (intercept_)</div>
                <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                  {regResult.intercept.toFixed(1)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">선형 회귀식의 절편(b)</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <div className="text-[11px] font-bold text-slate-500">데이터 분할 수</div>
                <div className="text-xl font-extrabold font-mono text-slate-900 mt-1">
                  {regResult.trainCount} / {regResult.testCount}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">훈련(Train) / 테스트(Test)</div>
              </div>
            </div>

            {/* Test Country Predictions Comparison (p.199) */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                테스트 국가별 실제 기대 수명 vs 모델 예측값 비교 (p.199)
              </h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-3 py-2">국가 (Test Set)</th>
                      <th className="px-3 py-2">실제 기대 수명</th>
                      <th className="px-3 py-2">모델 예측값 (predict)</th>
                      <th className="px-3 py-2">오차 (예측 − 실제)</th>
                      <th className="px-3 py-2 w-40">시각 비교</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {regResult.testPredictions.slice(0, 7).map((row) => {
                      const absErr = Math.abs(row.error);
                      return (
                        <tr key={row.country}>
                          <td className="px-3 py-2 font-semibold text-slate-800">{row.country}</td>
                          <td className="px-3 py-2 font-mono">{row.actual.toFixed(1)}세</td>
                          <td className="px-3 py-2 font-mono font-bold text-indigo-700">
                            {row.predicted.toFixed(1)}세
                          </td>
                          <td className="px-3 py-2 font-mono">
                            <span
                              className={`px-1.5 py-0.5 rounded font-semibold ${
                                absErr <= 2.5
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : absErr <= 5
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {row.error > 0 ? `+${row.error.toFixed(1)}` : row.error.toFixed(1)}년
                            </span>
                          </td>
                          <td className="px-3 py-2">
                            <div className="space-y-1">
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-slate-500 rounded-full"
                                  style={{ width: `${Math.min(100, (row.actual / 90) * 100)}%` }}
                                />
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-indigo-500 rounded-full"
                                  style={{ width: `${Math.min(100, (row.predicted / 90) * 100)}%` }}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <CodePanel
            title="데이터 분할, 선형 회귀 학습 및 결정 계수 평가 (p.197–199)"
            lines={[
              { code: "X = df.drop(['Life expectancy', 'Country'], axis=1)", tip: '타깃(기대 수명)과 고유 이름(국가명)을 제외한 입력 특성 X를 만듭니다.' },
              { code: "y = df.loc[:, 'Life expectancy']", tip: '예측해야 할 정답(기대 수명)을 y로 분리합니다.' },
              { code: 'X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=96)', tip: '훈련용 80%, 평가용 20%로 데이터를 분할합니다.' },
              { code: 'linear_reg = LinearRegression().fit(X_train, y_train)', tip: '훈련 데이터로 가중치(coef_)와 편향(intercept_)을 학습합니다.' },
              { code: 'y_pred = linear_reg.predict(X_test)', tip: '학습하지 않은 테스트 데이터로 기대 수명을 예측합니다.' },
              { code: 'print(r2_score(y_test, y_pred))  # 약 0.7935', tip: '결정 계수(R²)로 예측 설명력을 평가합니다 (1에 가까울수록 우수).' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="상단에서 '낮은 상관만 (비교 실험)' 버튼을 눌러 Population과 Total expenditure만 선택했을 때 R² 값이 어떻게 변하나요?"
            answerGuide="R² 값이 크게 떨어지거나 0에 가까워집니다. 좋은 모델 성능은 알고리즘뿐 아니라 '타깃과 관련 높은 좋은 특성(Feature) 선택'에서 결정됨을 직관적으로 체험시킬 수 있습니다."
          />

          <QuickCheck
            question="선형 회귀 모델의 성능 평가 지표인 결정 계수(R²)에 대한 설명으로 옳은 것은?"
            options={[
              '0에 가까울수록 예측 성능이 완벽하다.',
              '1에 가까울수록 모델이 실제 데이터의 변동을 잘 설명하고 예측력이 높다.',
              '분류 문제의 정확도(%)와 완전히 같은 공식이다.',
              '훈련 데이터 비율이 0%일 때 가장 높게 나온다.',
            ]}
            correctIndex={1}
            explanation="결정 계수(R²)는 회귀 모델의 설명력을 나타내며, 1에 가까울수록 실제값과 예측값이 잘 일치함을 뜻합니다."
            selectedIndex={progress.quizAnswers['iv2-q4']}
            onSelect={(i) => updateQuiz('iv2-q4', i)}
          />
        </>
      )}

      {/* STEP 5: Single-Variable Schooling Regression & Outlier Lab (p.200) */}
      {activeStepIdx === 4 && (
        <>
          <CoreConceptBoard
            accent="indigo"
            heading="모델 수정·개선: 단일 핵심 변수와 이상치(Outlier)의 영향"
            subtitle="교과서 p.200 — 회귀선을 눈으로 확인하며 데이터 품질이 예측식에 미치는 영향을 배웁니다."
            cards={[
              {
                tag: '1. 단일 변수 시각화',
                title: 'Schooling 1개로 직선 추세 확인',
                summary:
                  '특성이 20개면 그래프를 그릴 수 없지만, 상관이 가장 높은 교육 연수(Schooling) 하나만 쓰면 산점도 위에 2차원 빨간 회귀선을 직접 그려 해석할 수 있습니다.',
                highlight: 'reshape(-1, 1)로 2차원 변환 필수',
              },
              {
                tag: '2. 이상치(Outlier) 주의',
                title: '잘못 기록된 0값이 직선을 왜곡',
                summary:
                  'WHO 원본 데이터에는 교육 연수가 0년으로 누락·오기입된 일부 국가가 있습니다. 이런 이상치가 섞이면 회귀선 기울기가 실제보다 완만하게 왜곡됩니다.',
                highlight: '전처리 → 재학습 → 성능 재평가 반복',
              },
              {
                tag: '3. 성능 개선 3대 전략',
                title: '더 정확한 예측 모델을 만들려면?',
                summary:
                  '① 상관관계 높은 핵심 특성 선별 ② 이상치·결측치 정밀 정제 ③ 비선형·앙상블 등 다양한 알고리즘 비교 적용이 대표적입니다.',
                highlight: '데이터 품질이 모델 성능을 결정',
              },
            ]}
            callout="아래 그래프에서 '이상치(Schooling=0) 제외해 보기' 버튼을 눌러 빨간 회귀선 기울기 변화를 직접 확인하세요."
          />
          <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  교육 수준(Schooling) 단일 변수 회귀선 & 이상치 실험 (p.200)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  왼쪽 하단의 이상치(Schooling = 0)를 제외해 보며 빨간 회귀선과 R² 변화를 직접 확인하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRemoveOutliers((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  removeOutliers
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                }`}
              >
                {removeOutliers ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    이상치(Schooling=0) 제외됨
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    이상치(Schooling=0) 제외해 보기
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* Interactive SVG Scatter + Red Regression Line */}
              <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <svg viewBox="0 0 540 310" className="w-full h-auto">
                  {/* Grid lines */}
                  {[50, 60, 70, 80, 90].map((yVal) => {
                    const py = 265 - ((yVal - 45) / 45) * 235;
                    return (
                      <g key={yVal}>
                        <line x1={52} y1={py} x2={515} y2={py} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <text x={44} y={py + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                          {yVal}
                        </text>
                      </g>
                    );
                  })}
                  {[0, 5, 10, 15, 20].map((xVal) => {
                    const px = 52 + (xVal / 22) * 463;
                    return (
                      <g key={xVal}>
                        <line x1={px} y1={30} x2={px} y2={265} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <text x={px} y={282} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                          {xVal}년
                        </text>
                      </g>
                    );
                  })}

                  {/* Axis labels */}
                  <text x={280} y={302} textAnchor="middle" className="fill-slate-600 text-[11px] font-bold">
                    Schooling (평균 교육 연수)
                  </text>
                  <text
                    x={16}
                    y={150}
                    textAnchor="middle"
                    transform="rotate(-90 16 150)"
                    className="fill-slate-600 text-[11px] font-bold"
                  >
                    Life expectancy (기대 수명)
                  </text>

                  {/* Red Regression Line */}
                  {(() => {
                    const x1 = 0;
                    const y1 = schoolingSlope * x1 + schoolingIntercept;
                    const x2 = 21;
                    const y2 = schoolingSlope * x2 + schoolingIntercept;
                    const px1 = 52 + (x1 / 22) * 463;
                    const py1 = 265 - ((y1 - 45) / 45) * 235;
                    const px2 = 52 + (x2 / 22) * 463;
                    const py2 = 265 - ((y2 - 45) / 45) * 235;
                    return (
                      <line
                        x1={px1}
                        y1={Math.max(25, Math.min(270, py1))}
                        x2={px2}
                        y2={Math.max(25, Math.min(270, py2))}
                        stroke="#e11d48"
                        strokeWidth={2.5}
                      />
                    );
                  })()}

                  {/* Interactive Simulator Point on Regression Line */}
                  {(() => {
                    const sx = 52 + (simSchooling / 22) * 463;
                    const sy = 265 - ((predictedAtSim - 45) / 45) * 235;
                    return (
                      <g>
                        <circle cx={sx} cy={sy} r={7} fill="#e11d48" fillOpacity={0.2} />
                        <circle cx={sx} cy={sy} r={4} fill="#e11d48" stroke="#ffffff" strokeWidth={1.5} />
                      </g>
                    );
                  })()}

                  {/* Scatter dots */}
                  {schoolingData.map((d) => {
                    const cx = 52 + (d.schooling / 22) * 463;
                    const cy = 265 - ((d.lifeExpectancy - 45) / 45) * 235;
                    const isOutlier = d.schooling === 0;
                    return (
                      <circle
                        key={d.id}
                        cx={cx}
                        cy={cy}
                        r={isOutlier ? 6 : 4.2}
                        fill={
                          isOutlier
                            ? '#f59e0b'
                            : d.status === 'Developed'
                            ? '#4f46e5'
                            : '#64748b'
                        }
                        fillOpacity={0.85}
                        stroke="#ffffff"
                        strokeWidth={1}
                        onMouseEnter={() =>
                          setHoveredCountry(
                            `${d.country}: 교육 ${d.schooling}년 / 기대수명 ${d.lifeExpectancy}세`
                          )
                        }
                        onMouseLeave={() => setHoveredCountry(null)}
                        className="cursor-pointer"
                      />
                    );
                  })}
                </svg>

                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1 text-[11px] text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> 선진국
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> 개발도상국
                    </span>
                    {!removeOutliers && (
                      <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 이상치(0년)
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                      <span className="w-3 h-0.5 bg-rose-600" /> 회귀선
                    </span>
                  </div>
                  <span className="font-mono text-slate-700 font-semibold">
                    {hoveredCountry || '점에 마우스를 올리면 국가 정보를 볼 수 있습니다'}
                  </span>
                </div>
              </div>

              {/* Right Equation + Live Predictor */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-xl bg-slate-900 text-white p-4 space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    학습된 단일 선형 회귀식
                  </div>
                  <div className="font-mono text-base font-bold text-rose-300">
                    y = {schoolingSlope.toFixed(2)}x + {schoolingIntercept.toFixed(1)}
                  </div>
                  <div className="text-xs text-slate-300">
                    교육 연수가 <strong>1년 늘어나면</strong> 기대 수명이 평균{' '}
                    <strong className="text-white">+{schoolingSlope.toFixed(2)}년</strong> 증가하는 경향
                  </div>
                  <div className="pt-2 border-t border-slate-700 flex justify-between text-xs">
                    <span className="text-slate-400">단일 변수 R²</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {schoolingReg.r2Test.toFixed(3)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-3">
                  <div className="text-xs font-bold text-indigo-800">직접 예측해 보기</div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>평균 교육 연수 (Schooling)</span>
                      <span className="font-mono text-indigo-700">{simSchooling.toFixed(1)}년</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={20}
                      step={0.5}
                      value={simSchooling}
                      onChange={(e) => setSimSchooling(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>
                  <div className="rounded-lg bg-white border border-indigo-100 p-3 flex items-center justify-between">
                    <span className="text-xs text-slate-500">예측 기대 수명</span>
                    <span className="text-xl font-extrabold font-mono text-rose-600">
                      {predictedAtSim}세
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <CodePanel
            title="Schooling 단일 변수 재학습 및 회귀선 시각화 (p.200)"
            lines={[
              { code: "X = df['Schooling'].values.reshape(-1, 1)", tip: 'Scikit-learn 입력 형식에 맞게 1차원 배열을 2차원(행×1열)으로 변환합니다.' },
              { code: 'lin_reg = LinearRegression().fit(X, y)', tip: '교육 연수 하나만으로 선형 회귀 모델을 학습합니다.' },
              { code: "plt.scatter(X, y, alpha=0.5)", tip: '실제 국가 데이터를 산점도로 표시합니다.' },
              { code: "plt.plot(X, lin_reg.predict(X), color='red')", tip: '모델이 예측한 직선(빨간 회귀선)을 겹쳐 그려 추세를 확인합니다.' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="이상치(Schooling=0)를 포함할 때와 제외할 때 회귀선의 기울기가 어떻게 달라지나요?"
            answerGuide="교육 연수가 0으로 잘못 기록된(또는 미집계된) 이상치가 포함되면 회귀선이 아래로 끌어당겨져 기울기가 완만해지고 예측 정확도가 떨어집니다. 전처리 단계에서 이상치 점검이 필수임을 강조해 주세요."
          />

          <QuickCheck
            question="단일 특성(Schooling)을 LinearRegression().fit()에 넣을 때 .values.reshape(-1, 1)을 사용하는 이유는?"
            options={[
              '교육 연수를 내림차순으로 정렬하기 위해',
              'Scikit-learn 모델이 2차원 입력 배열(샘플 수 × 특성 수)을 요구하기 때문에',
              '결측치를 1로 채우기 위해',
              '그래프의 선 색상을 빨간색으로 지정하기 위해',
            ]}
            correctIndex={1}
            explanation="Scikit-learn의 fit() 메서드는 특성(X)이 1개뿐이더라도 반드시 2차원 형태(n_samples, 1)로 전달해야 합니다."
            selectedIndex={progress.quizAnswers['iv2-q5']}
            onSelect={(i) => updateQuiz('iv2-q5', i)}
          />
        </>
      )}

      {/* STEP 6: Interactive Unit Core Summary & Motion-Graphics Video */}
      {activeStepIdx === 5 && <UnitMotionSummary config={IV2_SUMMARY_CONFIG} />}

      {/* STEP 7: Project Summary & Rubric Report (p.201) */}
      {activeStepIdx === 6 && (
        <ProjectRubricReport
          projectTitle="IV-2. 정형 데이터 인공지능 프로젝트 실제 1 ([예측] 기대 수명 예측하기)"
          textbookPage="p.190–201"
          sdgLabel="SDGs 3번 건강하고 행복한 삶 보장"
          stages={IV2_RUBRIC_STAGES}
          progress={progress}
          experimentSummary={experimentSummary}
          onUpdateMeta={updateMeta}
          onUpdateRubric={updateRubric}
          onReset={resetProgress}
          accent="indigo"
        />
      )}
    </LabShell>
  );
};
