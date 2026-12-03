import React, { useState } from 'react';
import { X, BookMarked, Search } from 'lucide-react';

interface GlossaryEntry {
  term: string;
  en: string;
  unit: 'IV-2' | 'IV-3' | '공통';
  summary: string;
  example: string;
}

const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: '정형 데이터',
    en: 'Structured Data',
    unit: 'IV-2',
    summary: '행(레코드)과 열(속성)로 구조화된 표 형태의 데이터입니다.',
    example: 'WHO 기대 수명 CSV(2,938행 × 22열), 엑셀 성적표',
  },
  {
    term: '비정형 데이터',
    en: 'Unstructured Data',
    unit: 'IV-3',
    summary: '고정된 표 구조가 없는 이미지·영상·음성·자연어 텍스트 데이터입니다.',
    example: '산불/비산불 사진(400×400×3 픽셀 행렬), CCTV 영상',
  },
  {
    term: '결측치 (NaN)',
    en: 'Missing Value',
    unit: 'IV-2',
    summary: '데이터 수집 과정에서 비어 있거나 누락된 값입니다. 처리하지 않으면 학습 오류가 납니다.',
    example: 'df.isna().sum()으로 확인 후 df.dropna()로 제거',
  },
  {
    term: '범주형 인코딩',
    en: 'Categorical Encoding',
    unit: 'IV-2',
    summary: '문자열로 된 범주 데이터를 기계학습 모델이 연산할 수 있도록 숫자로 바꾸는 과정입니다.',
    example: "Status: 'Developing' → 0, 'Developed' → 1",
  },
  {
    term: '상관계수 (r)',
    en: 'Correlation Coefficient',
    unit: 'IV-2',
    summary: '두 수치 변수 사이의 선형 관계 강도와 방향을 -1 ~ +1 사이 값으로 나타냅니다.',
    example: 'Schooling↔기대수명 (+0.8 내외 양의 상관), 성인사망률↔기대수명 (음의 상관)',
  },
  {
    term: '선형 회귀',
    en: 'Linear Regression',
    unit: 'IV-2',
    summary: '입력 특성(X)과 연속적인 타깃(y)의 관계를 직선(y = wx + b)으로 모델링하는 지도학습 알고리즘입니다.',
    example: 'LinearRegression().fit(X_train, y_train)',
  },
  {
    term: '결정 계수 (R²)',
    en: 'R-squared Score',
    unit: 'IV-2',
    summary: '회귀 모델이 실제 데이터의 변동을 얼마나 잘 설명하는지 나타내는 지표로, 1에 가까울수록 우수합니다.',
    example: '교과서 전체 특성 선형 회귀 결과 R² ≈ 0.7935 (약 79%)',
  },
  {
    term: '이상치',
    en: 'Outlier',
    unit: 'IV-2',
    summary: '다른 데이터들과 동떨어진 극단적이거나 잘못 기록된 값으로, 회귀선 기울기를 왜곡할 수 있습니다.',
    example: 'WHO 데이터에서 교육 연수(Schooling)가 0으로 기록된 국가 행',
  },
  {
    term: 'BGR ↔ RGB 변환',
    en: 'Color Space Conversion',
    unit: 'IV-3',
    summary: 'OpenCV는 이미지를 파랑-초록-빨강(BGR) 순으로 읽으므로 시각화·학습 시 RGB로 맞춰주는 작업입니다.',
    example: 'cv2.cvtColor(img_arr, cv2.COLOR_BGR2RGB)',
  },
  {
    term: '픽셀 정규화',
    en: 'Normalization (rescale=1/255)',
    unit: 'IV-3',
    summary: '0~255 범위의 픽셀 정수를 255로 나누어 0~1 사이 소수로 스케일을 맞추는 전처리입니다.',
    example: 'ImageDataGenerator(rescale=1/255)',
  },
  {
    term: '합성곱 (CNN · Convolution)',
    en: 'Convolutional Neural Network / Conv2D',
    unit: 'IV-3',
    summary: 'CNN의 핵심 연산으로, 작은 필터(3×3 커널)를 이미지 위로 이동하며 곱셈·덧셈 연산으로 윤곽선·질감 특징맵을 뽑아냅니다.',
    example: 'Conv2D(32, (3, 3), activation="relu")',
  },
  {
    term: '풀링 (Pooling)',
    en: 'MaxPool2D / AvgPool',
    unit: 'IV-3',
    summary: '특징맵의 영역(예: 2×2)에서 최댓값·평균값만 남겨 크기를 절반으로 줄이고 핵심 특징을 보존합니다.',
    example: 'MaxPool2D((2, 2)) → 398×398 크기를 199×199로 축소',
  },
  {
    term: '에포크 & 배치 크기',
    en: 'Epoch & Batch Size',
    unit: 'IV-3',
    summary: '배치 크기는 한 번에 가중치를 갱신하는 데이터 수, 에포크는 전체 데이터셋을 1회 모두 학습하는 단위입니다.',
    example: '324장 ÷ batch_size(9) = 36 steps_per_epoch, epochs=8 (회색조 15)',
  },
  {
    term: '데이터 편향성',
    en: 'Data Bias',
    unit: 'IV-3',
    summary: '학습 데이터가 특정 특징(예: 붉은색)에 치우쳐 모델이 새로운 상황에서 잘못된 판단을 내리는 문제입니다.',
    example: '빨간 건물을 산불로 오분류 → BGR2GRAY 회색조 변환으로 해결',
  },
  {
    term: '지속가능발전목표 (SDGs)',
    en: 'Sustainable Development Goals',
    unit: '공통',
    summary: '유엔(UN)이 채택한 인류 공통의 17개 발전 목표로, IV단원 프로젝트의 사회 문제 출발점입니다.',
    example: 'IV-2: SDGs 3번(건강과 웰빙) · IV-3: SDGs 13번(기후 변화 대응)',
  },
];

interface GlossaryModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlossaryModal: React.FC<GlossaryModalProps> = ({ open, onClose }) => {
  const [filter, setFilter] = useState<'전체' | 'IV-2' | 'IV-3' | '공통'>('전체');
  const [query, setQuery] = useState('');

  if (!open) return null;

  const filtered = GLOSSARY_ENTRIES.filter((item) => {
    const matchUnit = filter === '전체' || item.unit === filter;
    const q = query.trim().toLowerCase();
    const matchText =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.en.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q);
    return matchUnit && matchText;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[85vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-indigo-600" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                핵심 개념 · 용어 한눈에 보기
              </h2>
              <p className="text-xs text-slate-500">
                IV-2(기대 수명 예측) · IV-3(산불 이미지 분류) 필수 교과서 용어 15선
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5">
            {(['전체', 'IV-2', 'IV-3', '공통'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  filter === tab
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="용어 검색 (예: R², CNN, 편향성)"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((item) => (
            <div
              key={item.term}
              className="rounded-xl border border-slate-200 p-3.5 bg-white hover:border-slate-300 transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-extrabold text-slate-900">{item.term}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.unit === 'IV-2'
                        ? 'bg-indigo-100 text-indigo-800'
                        : item.unit === 'IV-3'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.unit}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 mb-1.5">{item.en}</div>
                <p className="text-xs text-slate-700 leading-relaxed">{item.summary}</p>
              </div>
              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
                예: {item.example}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
