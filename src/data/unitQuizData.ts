export type QuizCategory = 'iv-2' | 'iv-3' | 'all';

export interface QuizQuestion {
  id: string;
  unit: 'IV-2' | 'IV-3';
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ShortAnswerPrompt {
  id: string;
  unit: 'IV-2' | 'IV-3';
  prompt: string;
  placeholder: string;
  rubricHint: string;
}

export const UNIT_QUIZ_QUESTIONS: QuizQuestion[] = [
  // ===== IV-2: 정형 데이터 인공지능 프로젝트 실제 1 (기대 수명 예측하기) =====
  {
    id: 'Q1',
    unit: 'IV-2',
    topic: '정형 데이터와 타깃',
    question:
      'WHO 기대 수명 예측 프로젝트(IV-2)에서 표 형태(2,938행 × 22열)의 데이터를 무엇이라 하며, 모델이 예측해야 할 타깃(y) 열은 무엇인가?',
    options: [
      '비정형 데이터 / Country',
      '정형 데이터 / Life expectancy',
      '정형 데이터 / Population',
      '비정형 데이터 / Schooling',
    ],
    correctIndex: 1,
    explanation:
      '행과 열로 구조화된 CSV 표는 정형 데이터이며, SDGs 3번과 연계해 최종 예측하려는 타깃(정답) 변수는 기대 수명(Life expectancy)입니다.',
  },
  {
    id: 'Q2',
    unit: 'IV-2',
    topic: '결측치와 범주형 전처리',
    question:
      "기대 수명 데이터 전처리에서 df.dropna()와 df.replace({'Developing': 0, 'Developed': 1})을 수행하는 이유로 가장 적절한 것은?",
    options: [
      '파일 이름을 한글로 바꾸고 열 순서를 정렬하기 위해',
      '결측치(NaN)로 인한 학습 오류를 막고, 문자형 범주를 모델이 계산 가능한 숫자로 바꾸기 위해',
      '선진국 데이터를 모두 삭제하고 개발도상국만 남기기 위해',
      '이미지의 픽셀값을 0~1 사이로 정규화하기 위해',
    ],
    correctIndex: 1,
    explanation:
      '결측치(NaN)는 수학 연산 시 오류를 유발하므로 제거하고, 문자형(object) Status는 선형 회귀 계산을 위해 0과 1의 수치로 인코딩합니다.',
  },
  {
    id: 'Q3',
    unit: 'IV-2',
    topic: '상관관계 히트맵 해석',
    question:
      'WHO 데이터의 상관관계 히트맵 분석 결과, 기대 수명과 강한 양(+)의 상관관계를 보이는 속성과 거의 무관한 속성이 바르게 짝지어진 것은?',
    options: [
      '강한 양의 상관: Population / 무관: Schooling',
      '강한 양의 상관: Adult Mortality / 무관: Income composition',
      '강한 양의 상관: Schooling·Income composition / 무관: Population',
      '강한 양의 상관: Measles / 무관: GDP',
    ],
    correctIndex: 2,
    explanation:
      '교육 연수(Schooling)와 소득 자원 지수(Income composition)는 기대 수명과 높은 양(+)의 상관을 보이며, 인구수(Population)는 상관계수가 0에 가깝습니다.',
  },
  {
    id: 'Q4',
    unit: 'IV-2',
    topic: '데이터 분할과 회귀 유형',
    question:
      '기대 수명 예측 프로젝트에서 train_test_split(X, y, test_size=0.2)로 데이터를 8:2로 나누는 핵심 이유는?',
    options: [
      '학습 시간을 5배 늘리기 위해',
      '모델이 학습하지 않은 새로운 데이터(20%)로 일반화 성능을 객관적으로 평가하기 위해',
      '결측치를 자동으로 채워 넣기 위해',
      '이진 분류(0 또는 1) 문제로 바꾸기 위해',
    ],
    correctIndex: 1,
    explanation:
      '훈련 데이터로만 평가하면 단순 암기(과적합) 여부를 알 수 없으므로, 처음 보는 테스트 데이터 20%를 분리해 공정하게 성능을 검증합니다.',
  },
  {
    id: 'Q5',
    unit: 'IV-2',
    topic: '선형 회귀와 결정 계수(R²)',
    question:
      '선형 회귀(LinearRegression) 모델의 성능 평가 지표인 결정 계수(R²)에 대한 설명으로 옳은 것은?',
    options: [
      '0에 가까울수록 예측 성능이 가장 우수하다.',
      '1에 가까울수록 모델이 실제 데이터의 변동을 잘 설명하며 예측력이 높다.',
      '항상 정수(%)로만 출력된다.',
      '이미지 분류 전용 손실 함수이다.',
    ],
    correctIndex: 1,
    explanation:
      '결정 계수(R²)는 회귀 모델의 설명력을 나타내며 1에 가까울수록 우수합니다. 교과서 전체 특성 선형 회귀 결과는 약 0.7935(79%)입니다.',
  },
  {
    id: 'Q6',
    unit: 'IV-2',
    topic: '단일 변수 회귀와 이상치',
    question:
      '교육 연수(Schooling) 단일 변수로 회귀선을 그릴 때, 교육 연수가 0으로 잘못 기록된 이상치(Outlier)가 포함되면 어떤 현상이 발생하는가?',
    options: [
      '회귀선이 영향을 받아 기울기가 왜곡되고 예측 정확도가 떨어질 수 있다.',
      '결정 계수가 무조건 1.0이 된다.',
      '범주형 데이터가 문자열로 되돌아간다.',
      '모델 학습이 CNN으로 자동 전환된다.',
    ],
    correctIndex: 0,
    explanation:
      '극단적인 이상치(Schooling=0)는 직선 회귀 모델을 아래로 끌어당겨 기울기를 왜곡하므로 전처리 과정에서 이상치 점검이 중요합니다.',
  },

  // ===== IV-3: 비정형 데이터 인공지능 프로젝트 실제 2 (산불 이미지 분류하기) =====
  {
    id: 'Q7',
    unit: 'IV-3',
    topic: '비정형 이미지와 자동 라벨링',
    question:
      '산불 이미지 분류(IV-3)에서 구글 드라이브의 fire/와 non/ 폴더를 flow_from_directory()로 불러올 때 부여되는 클래스 번호와 이미지 형태는?',
    options: [
      'fire=1, non=0 / 표 형태 (324×22)',
      'fire=0, non=1 (알파벳 순) / 3차원 픽셀 행렬 (400, 400, 3)',
      'fire=0, non=1 / 1차원 문자 배열',
      '실행할 때마다 무작위 번호 부여 / (100, 100, 1)',
    ],
    correctIndex: 1,
    explanation:
      'Keras는 폴더명을 알파벳 순(fire→0, non→1)으로 자동 매핑하며, 400×400 컬러 이미지는 3채널(RGB) 픽셀 행렬 (400, 400, 3)으로 표현됩니다.',
  },
  {
    id: 'Q8',
    unit: 'IV-3',
    topic: 'BGR→RGB 및 픽셀 정규화',
    question:
      'OpenCV로 이미지를 읽은 뒤 cv2.COLOR_BGR2RGB 변환과 ImageDataGenerator(rescale=1/255) 정규화를 수행하는 이유로 바른 것은?',
    options: [
      'OpenCV의 BGR 색상 순서를 정상 RGB로 교정하고, 0~255 픽셀값을 0~1로 축소해 학습을 안정화하기 위해',
      '이미지 크기를 255배 확대하고 색상을 파란색으로 바꾸기 위해',
      '결측치가 있는 이미지를 삭제하기 위해',
      '선형 회귀의 결정 계수를 높이기 위해',
    ],
    correctIndex: 0,
    explanation:
      'OpenCV는 기본이 BGR이라 RGB로 변환해야 색이 정상 표시되며, 픽셀값을 255로 나누어 0~1 범위로 정규화하면 신경망 학습이 빠르고 안정적입니다.',
  },
  {
    id: 'Q9',
    unit: 'IV-3',
    topic: 'CNN 합성곱과 풀링 원리',
    question:
      '합성곱 신경망(CNN)을 구성하는 합성곱(Conv2D) 층과 최대 풀링(MaxPool2D) 층의 역할이 바르게 연결된 것은?',
    options: [
      '합성곱: 파일 압축 / 최대 풀링: 라벨 이름 생성',
      '합성곱: 3×3 등 필터로 이미지 특징 추출 / 최대 풀링: 영역 내 최댓값으로 크기 축소·핵심 보존',
      '합성곱: 0~1 확률 출력 / 최대 풀링: 문자 인코딩',
      '합성곱: 회색조 변환 / 최대 풀링: 이상치 제거',
    ],
    correctIndex: 1,
    explanation:
      '합성곱 층은 필터(커널)로 윤곽선·불꽃 질감 등의 특징맵을 추출하고, 최대 풀링 층은 2×2 영역의 최댓값만 남겨 연산량을 줄이며 핵심 특징을 보존합니다.',
  },
  {
    id: 'Q10',
    unit: 'IV-3',
    topic: '이진 분류 CNN 학습 설정',
    question:
      '산불(0)과 비산불(1) 2가지로 분류하는 교과서 CNN 모델의 출력층 활성화 함수와 컴파일 손실 함수 조합은?',
    options: [
      'ReLU + mean_squared_error',
      'Sigmoid + binary_crossentropy',
      'Linear + r2_score',
      'Softmax + dropna',
    ],
    correctIndex: 1,
    explanation:
      '이진 분류에서는 출력값을 0~1 확률로 변환하는 Sigmoid 활성화 함수와 binary_crossentropy 손실 함수를 사용합니다.',
  },
  {
    id: 'Q11',
    unit: 'IV-3',
    topic: '배치 크기와 에포크',
    question:
      '총 324장의 이미지를 batch_size=9, steps_per_epoch=36, epochs=8로 학습할 때 1 Epoch의 의미로 옳은 것은?',
    options: [
      '이미지 9장만 1번 학습하는 것',
      '324장 전체 데이터를 9장씩 36스텝에 걸쳐 모두 1회 학습 완료하는 주기',
      '이미지를 8등분으로 자르는 과정',
      '정확도가 8% 오를 때까지 대기하는 시간',
    ],
    correctIndex: 1,
    explanation:
      '9장(batch_size) × 36회(steps_per_epoch) = 324장 전체를 1번 모두 학습하면 1 Epoch가 완료됩니다.',
  },
  {
    id: 'Q12',
    unit: 'IV-3',
    topic: '데이터 편향성 해결 (심화)',
    question:
      '학습 정확도가 98% 이상이던 RGB 산불 모델이 빨간색 건물(test3.jpg)을 산불로 오분류한 원인과 교과서의 해결 방법은?',
    options: [
      '원인: 이미지 해상도 부족 / 해결: 배치 크기를 100으로 증가',
      '원인: 붉은색 픽셀에 치우친 데이터 편향성 / 해결: BGR2GRAY 회색조 변환 및 epochs=15 재학습',
      '원인: 폴더 이름 오타 / 해결: 파일 확장자를 CSV로 변경',
      '원인: 풀링 층 누락 / 해결: 선형 회귀 모델로 교체',
    ],
    correctIndex: 1,
    explanation:
      'RGB 모델이 붉은색에 과도하게 의존하는 데이터 편향성이 발생했으며, BGR2GRAY 회색조 변환으로 색상 편향을 낮추고 에포크를 15로 늘려 형태·질감 특징을 학습시켜 해결했습니다.',
  },
];

export const SHORT_ANSWER_PROMPTS: ShortAnswerPrompt[] = [
  {
    id: 'SA-IV2',
    unit: 'IV-2',
    prompt:
      '[IV-2 서술형] 기대 수명 예측 선형 회귀 모델의 성능을 더 높이기 위해, 데이터 전처리나 특성 선택 관점에서 어떤 개선을 시도해 볼 수 있을까요?',
    placeholder:
      '예: 상관관계가 낮은 인구수(Population) 열을 제외하고, 교육 연수가 0으로 잘못 입력된 이상치를 제거한 뒤 재학습합니다.',
    rubricHint: '상관관계 기반 특성 선별, 이상치 제거, 결측치 대체 전략 등 구체적 근거 제시 시 우수',
  },
  {
    id: 'SA-IV3',
    unit: 'IV-3',
    prompt:
      '[IV-3 서술형] 자율주행 사고나 빨간 건물 오분류 같은 인공지능의 데이터 편향성 문제를 예방하기 위해 어떤 해결 방법이 필요할까요?',
    placeholder:
      '예: BGR2GRAY 회색조 변환으로 색상 의존도를 줄이거나, 빨간 건물·노을·단풍 등 혼동하기 쉬운 비산불 이미지를 데이터셋에 다양하게 추가합니다.',
    rubricHint: '전처리(회색조) 해결 원리 또는 다양한 반례 데이터 보강을 함께 제시 시 우수',
  },
];

export function getQuestionsByCategory(category: QuizCategory): QuizQuestion[] {
  if (category === 'iv-2') return UNIT_QUIZ_QUESTIONS.filter((q) => q.unit === 'IV-2');
  if (category === 'iv-3') return UNIT_QUIZ_QUESTIONS.filter((q) => q.unit === 'IV-3');
  return UNIT_QUIZ_QUESTIONS;
}

export function getShortPromptsByCategory(category: QuizCategory): ShortAnswerPrompt[] {
  if (category === 'iv-2') return SHORT_ANSWER_PROMPTS.filter((p) => p.unit === 'IV-2');
  if (category === 'iv-3') return SHORT_ANSWER_PROMPTS.filter((p) => p.unit === 'IV-3');
  return SHORT_ANSWER_PROMPTS;
}
