import { UnitSummaryConfig } from '../components/common/UnitMotionSummary';

export const IV2_SUMMARY_CONFIG: UnitSummaryConfig = {
  accent: 'indigo',
  unitTitle: 'IV-2. 정형 데이터 프로젝트 — 기대 수명 예측하기',
  videoFile: 'iv2-life-expectancy-motion.mp4',
  videoDownloadName: 'IV-2_기대수명예측_핵심모션그래픽.mp4',
  durationLabel: '1분 06초',
  chapters: [
    {
      id: 's1',
      title: '01. 문제 정의 & WHO 정형 데이터',
      caption: 'SDGs 3번(건강과 웰빙)과 연계해 WHO 2,938행×22열 정형 데이터로 기대 수명(y)을 예측합니다.',
      startSec: 0.0,
      endSec: 18.63,
    },
    {
      id: 's2',
      title: '02. 데이터 전처리 (결측치·인코딩)',
      caption: 'df.dropna()로 빈칸(NaN)을 제거하고, 문자형 Status를 Developing(0) · Developed(1)로 변환합니다.',
      startSec: 18.63,
      endSec: 30.95,
    },
    {
      id: 's3',
      title: '03. 시각화 & 상관관계 히트맵',
      caption: '교육 연수(Schooling)·소득 지수는 강한 양(+)의 상관, 성인 사망률은 강한 음(-)의 상관, 인구수는 거의 무관합니다.',
      startSec: 30.95,
      endSec: 43.51,
    },
    {
      id: 's4',
      title: '04. 선형 회귀 & 결정 계수(R²)',
      caption: '8:2로 분할해 선형 회귀(y = wx + b)를 학습하면 결정 계수 R² ≈ 0.7935로 높은 예측 설명력을 얻습니다.',
      startSec: 43.51,
      endSec: 54.9,
    },
    {
      id: 's5',
      title: '05. 단일 변수 개선 & 이상치 점검',
      caption: 'Schooling=0 같은 이상치는 회귀선 기울기를 왜곡하므로 전처리와 재평가를 반복해 모델을 개선합니다.',
      startSec: 54.9,
      endSec: 65.81,
    },
  ],
  mindmap: [
    {
      step: '01',
      title: '문제 정의 & 수집',
      keyword: 'SDGs 3번 · WHO CSV',
      summary:
        '건강하고 행복한 삶 보장(SDGs 3번)을 위해 WHO 2,938행×22열 정형 데이터를 불러와 특성(X)과 타깃(Life expectancy)을 파악합니다.',
      codeSnippet: `df = pd.read_csv('Life Expectancy Data.csv')\ndf.info()\ndf.head()`,
      pitfall: '원본 CSV의 열 이름 앞뒤 공백(예: "Life expectancy ")으로 KeyError가 날 수 있으니 df.columns를 꼭 확인하세요.',
      page: 'p.191–192',
    },
    {
      step: '02',
      title: '전처리 (정제·변환)',
      keyword: 'dropna · 0/1 인코딩',
      summary:
        '학습 오류를 일으키는 빈칸(NaN) 행을 dropna()로 제거하고, 문자열 Status(Developing/Developed)를 모델이 연산할 수 있는 0과 1로 바꿉니다.',
      codeSnippet: `df = df.dropna()\ndf = df.replace({'Developing': 0, 'Developed': 1})`,
      pitfall: 'Country(국가명)나 Status 같은 object(문자형) 열을 변환·제외하지 않고 회귀 모델에 넣으면 ValueError가 발생합니다.',
      page: 'p.193',
    },
    {
      step: '03',
      title: '시각화·상관 분석',
      keyword: '히트맵 · 바이올린',
      summary:
        '히스토그램·히트맵·바이올린 플롯으로 기대 수명 분포와 핵심 영향 변수를 찾습니다. 교육(Schooling)·소득은 강한 양의 상관, 성인 사망률은 강한 음의 상관입니다.',
      codeSnippet: `sns.heatmap(df.corr(numeric_only=True), annot=True)\npx.violin(df, x='Status', y='Life expectancy', box=True)`,
      pitfall: '상관계수가 높다고 해서 반드시 직접적인 인과관계라고 단정할 수는 없습니다(상관 ≠ 인과).',
      page: 'p.194–196',
    },
    {
      step: '04',
      title: '선형 회귀 & 평가',
      keyword: 'LinearRegression · R²',
      summary:
        '데이터를 8:2로 분할해 선형 회귀(y = w₁x₁ + ... + b)를 학습하고, 테스트 데이터로 결정 계수(R² ≈ 0.7935)와 국가별 예측 오차를 평가합니다.',
      codeSnippet: `X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=96)\nmodel = LinearRegression().fit(X_tr, y_tr)\nprint(r2_score(y_te, model.predict(X_te)))`,
      pitfall: '훈련 데이터로만 평가하면 단순 암기(과적합) 여부를 알 수 없어 반드시 분리된 테스트 데이터로 검증해야 합니다.',
      page: 'p.197–199',
    },
    {
      step: '05',
      title: '수정 및 성능 개선',
      keyword: 'Schooling · 이상치',
      summary:
        '핵심 단일 변수(Schooling) 회귀선을 시각화해 Schooling=0 같은 이상치가 직선 기울기를 왜곡하는지 점검하고 재학습합니다.',
      codeSnippet: `X = df['Schooling'].values.reshape(-1, 1)\nplt.scatter(X, y)\nplt.plot(X, lin_reg.predict(X), color='red')`,
      pitfall: '단일 열을 Scikit-learn에 넣을 때 .reshape(-1, 1)로 2차원 형태를 맞추지 않으면 오류가 발생합니다.',
      page: 'p.200',
    },
  ],
  flashcards: [
    {
      id: 'f1',
      tag: '데이터 구조',
      front: 'WHO 기대 수명 CSV(2,938행×22열)는 정형/비정형 중 무엇이며, 타깃(y) 열은?',
      back: '행과 열이 고정된 정형 데이터이며, 모델이 예측해야 할 타깃 변수(y)는 연속 수치인 Life expectancy(기대 수명)입니다.',
    },
    {
      id: 'f2',
      tag: '전처리 핵심',
      front: "Status 열을 {'Developing': 0, 'Developed': 1}로 바꾸는 이유는?",
      back: '선형 회귀는 가중치를 곱하고 더하는 수학 연산 모델이므로 문자열(object)을 숫자(0/1)로 인코딩해야 학습할 수 있습니다.',
    },
    {
      id: 'f3',
      tag: '상관 분석',
      front: '히트맵에서 기대 수명과 강한 양(+)의 상관 속성 2개와 거의 무관한 속성 1개는?',
      back: '강한 양(+)의 상관: 교육 연수(Schooling), 소득 자원 지수(Income composition) / 거의 무관: 인구수(Population).',
    },
    {
      id: 'f4',
      tag: '데이터 분할',
      front: 'train_test_split(test_size=0.2)로 8:2 분할하는 가장 중요한 목적은?',
      back: '모델이 학습하지 않은 처음 보는 데이터(20%)로 일반화 성능을 객관적으로 검증하고 과적합(단순 암기)을 방지하기 위함입니다.',
    },
    {
      id: 'f5',
      tag: '성능 지표',
      front: '결정 계수(R²)가 0.7935라는 것은 무엇을 뜻하며, 이상적인 값은?',
      back: '모델이 실제 기대 수명 변동의 약 79.4%를 설명한다는 뜻이며, 결정 계수는 1.0에 가까울수록 예측력이 우수합니다.',
    },
    {
      id: 'f6',
      tag: '모델 개선',
      front: 'Schooling 단일 회귀 시 .reshape(-1, 1)과 이상치(Schooling=0) 점검이 왜 필요한가?',
      back: 'Scikit-learn은 2차원 입력을 요구하므로 reshape(-1, 1)이 필요하며, 0년 같은 이상치는 회귀선 기울기를 완만하게 왜곡합니다.',
    },
  ],
  blanks: [
    {
      id: 'b1',
      before: 'WHO 데이터에서 빈칸(결측치)이 포함된 행을 제거하기 위해 사용하는 Pandas 명령어는 ',
      answer: 'df.dropna()',
      after: ' 이다.',
    },
    {
      id: 'b2',
      before: '상관관계 히트맵에서 기대 수명과 강한 양(+)의 상관을 보이는 대표 교육 지표는 ',
      answer: 'Schooling',
      after: ' 이다.',
    },
    {
      id: 'b3',
      before: '연속된 기대 수명 수치를 예측하기 위해 선정한 지도학습 회귀 알고리즘은 ',
      answer: 'LinearRegression',
      after: ' 이다.',
    },
    {
      id: 'b4',
      before: '회귀 모델의 설명력을 0~1 사이로 나타내며 1에 가까울수록 우수한 평가 지표는 ',
      answer: '결정 계수(R²)',
      after: ' 이다.',
    },
    {
      id: 'b5',
      before: '교육 연수가 0으로 잘못 기록되어 회귀선 기울기를 왜곡할 수 있는 극단값을 ',
      answer: '이상치(Outlier)',
      after: ' 라고 한다.',
    },
  ],
  distractorChips: ['Population', 'BGR2GRAY', 'MaxPool2D'],
};

export const IV3_SUMMARY_CONFIG: UnitSummaryConfig = {
  accent: 'emerald',
  unitTitle: 'IV-3. 비정형 데이터 프로젝트 — 산불 이미지 분류하기',
  videoFile: 'iv3-wildfire-cnn-motion.mp4',
  videoDownloadName: 'IV-3_산불이미지분류_핵심모션그래픽.mp4',
  durationLabel: '1분 10초',
  chapters: [
    {
      id: 's1',
      title: '01. 문제 정의 & 비정형 이미지 (324장)',
      caption: 'SDGs 13번(기후 변화 대응)과 연계해 산불(fire 162장) · 비산불(non 162장) 400×400×3 이미지를 이진 분류합니다.',
      startSec: 0.0,
      endSec: 18.44,
    },
    {
      id: 's2',
      title: '02. 색상 변환(BGR→RGB) & 정규화',
      caption: 'OpenCV 기본 BGR을 RGB로 교정해 색 깨짐을 막고, 0~255 픽셀값을 255로 나누어 0~1로 정규화합니다.',
      startSec: 18.44,
      endSec: 30.67,
    },
    {
      id: 's3',
      title: '03. CNN 원리: 합성곱 & 최대 풀링',
      caption: '3×3 필터 합성곱(Conv2D)으로 불꽃 윤곽선 특징맵을 추출하고, 2×2 최대 풀링(MaxPool2D)으로 크기를 압축합니다.',
      startSec: 30.67,
      endSec: 43.23,
    },
    {
      id: 's4',
      title: '04. 9층 CNN 구조 & 학습 곡선',
      caption: '(Conv2D+MaxPool)×3 → Flatten → Dense(128) → Sigmoid(1) 구조로 학습해 정확도 98% 이상을 달성합니다.',
      startSec: 43.23,
      endSec: 55.6,
    },
    {
      id: 's5',
      title: '05. 심화: 편향성 해결 (BGR2GRAY)',
      caption: 'RGB 모델의 붉은색 편향으로 빨간 건물이 산불로 오분류되지만, BGR2GRAY 회색조 + epochs=15로 해결합니다!',
      startSec: 55.6,
      endSec: 70.18,
    },
  ],
  mindmap: [
    {
      step: '01',
      title: '문제 정의 & 데이터',
      keyword: 'SDGs 13번 · 324장',
      summary:
        '기후 변화 대응(SDGs 13번)을 위해 fire(162장)·non(162장) 총 324장의 비정형 컬러 이미지(400×400×3)를 구글 드라이브에 구성합니다.',
      codeSnippet: `drive.mount('/gdrive', force_remount=True)\nlen(os.listdir('/gdrive/My Drive/fire/fire')) # 162`,
      pitfall: 'flow_from_directory()는 폴더 알파벳 순으로 라벨을 자동 부여합니다: fire(f) → 0, non(n) → 1.',
      page: 'p.203–204',
    },
    {
      step: '02',
      title: '채널 변환 & 정규화',
      keyword: 'BGR2RGB · 1/255',
      summary:
        'OpenCV가 BGR 순서로 읽은 배열을 RGB로 교정하고, ImageDataGenerator(rescale=1/255)로 0~255 픽셀을 0~1 사이 소수로 정규화합니다.',
      codeSnippet: `img_rgb = cv2.cvtColor(img_arr, cv2.COLOR_BGR2RGB)\ntrain_datagen = ImageDataGenerator(rescale=1/255)`,
      pitfall: 'BGR→RGB 변환을 생략하면 주황색 산불 불꽃이 파란색으로 뒤바뀌어 보입니다.',
      page: 'p.205–210',
    },
    {
      step: '03',
      title: 'CNN 핵심 원리',
      keyword: '합성곱 · 최대 풀링',
      summary:
        'Conv2D(3×3 필터)로 불꽃 윤곽선과 연기 질감의 특징맵을 추출하고, MaxPool2D(2×2)로 공간 크기를 절반씩 줄이며 핵심 신호만 유지합니다.',
      codeSnippet: `Conv2D(32, (3, 3), activation='relu', input_shape=(400, 400, 3))\nMaxPool2D((2, 2))`,
      pitfall: '이미지를 처음부터 1줄로 펴면 이웃 픽셀 간 공간 위치 정보가 사라지므로 반드시 합성곱·풀링을 먼저 거칩니다.',
      page: 'p.208–209',
    },
    {
      step: '04',
      title: '컴파일 & 모델 학습',
      keyword: 'Sigmoid · Epoch',
      summary:
        '이진 분류용 binary_crossentropy와 Adam으로 컴파일하고, 9장씩 36스텝(=324장)으로 8 Epoch 학습해 98~99% 정확도를 달성합니다.',
      codeSnippet: `model.compile(loss='binary_crossentropy', optimizer='adam', metrics=['accuracy'])\nmodel.fit(train_gen, steps_per_epoch=36, epochs=8)`,
      pitfall: 'batch_size × steps_per_epoch가 전체 이미지 수(9 × 36 = 324)와 맞아야 1 Epoch가 전체 데이터를 1회 학습합니다.',
      page: 'p.209–211',
    },
    {
      step: '05',
      title: '심화: 편향성 해결',
      keyword: 'BGR2GRAY · ep=15',
      summary:
        'RGB 모델이 빨간 건물(test3.jpg)을 산불([0.])로 오분류하는 색상 편향을 발견하고, BGR2GRAY 회색조 변환과 epochs=15 재학습으로 해결합니다.',
      codeSnippet: `gray_img = cv2.cvtColor(img_arr, cv2.COLOR_BGR2GRAY)\ngray_model.fit(train_gen, steps_per_epoch=36, epochs=15)`,
      pitfall: '회색조로 바꾸면 색상 정보가 줄어 8 Epoch만으로는 부족하므로 epochs=15로 늘려 질감·형태 특징을 충분히 학습시킵니다.',
      page: 'p.212–216',
    },
  ],
  flashcards: [
    {
      id: 'f1',
      tag: '자동 라벨링',
      front: '구글 드라이브의 fire/와 non/ 폴더를 flow_from_directory()로 읽으면 클래스 번호는?',
      back: '알파벳 순서에 따라 fire가 0(산불), non이 1(비산불)로 자동 지정됩니다.',
    },
    {
      id: 'f2',
      tag: '색상·정규화',
      front: 'OpenCV 이미지를 COLOR_BGR2RGB로 바꾸고 rescale=1/255를 적용하는 이유는?',
      back: 'OpenCV의 BGR 순서를 정상 RGB로 교정하고, 0~255 픽셀 정수를 0~1 범위로 축소해 딥러닝 학습을 빠르고 안정적으로 만들기 위함입니다.',
    },
    {
      id: 'f3',
      tag: 'CNN 연산',
      front: '합성곱(Conv2D)과 최대 풀링(MaxPool2D)의 역할을 각각 한 문장으로 설명하면?',
      back: '합성곱은 3×3 등 필터로 이미지 특징맵을 추출하고, 최대 풀링은 2×2 영역의 최댓값만 남겨 크기를 축소하면서 핵심 특징을 보존합니다.',
    },
    {
      id: 'f4',
      tag: '이진 분류 출력',
      front: '산불(0) vs 비산불(1) 이진 분류 CNN의 출력층 활성화 함수와 손실 함수 조합은?',
      back: '0~1 사이 확률을 출력하는 Sigmoid 활성화 함수와 binary_crossentropy 손실 함수를 사용합니다.',
    },
    {
      id: 'f5',
      tag: '배치와 에포크',
      front: '324장 이미지를 batch_size=9로 학습할 때 1 Epoch당 필요한 steps_per_epoch는?',
      back: '324 ÷ 9 = 36스텝입니다. 9장씩 36번 가중치를 갱신하면 전체 데이터 324장을 1회(1 Epoch) 모두 학습합니다.',
    },
    {
      id: 'f6',
      tag: '데이터 편향성',
      front: '빨간 건물을 산불로 오분류한 원인과 교과서에서 제시한 2단계 해결 방법은?',
      back: '붉은색 픽셀 편향(Data Bias)이 원인이며, cv2.COLOR_BGR2GRAY 회색조 변환과 epochs=15 재학습으로 정상 분류([1.] Non Fire)에 성공했습니다.',
    },
  ],
  blanks: [
    {
      id: 'b1',
      before: 'OpenCV로 읽은 이미지의 색상 깨짐을 바로잡기 위해 사용하는 변환 상수는 ',
      answer: 'COLOR_BGR2RGB',
      after: ' 이다.',
    },
    {
      id: 'b2',
      before: '0~255 픽셀값을 0~1 범위로 맞추는 전처리 옵션은 ',
      answer: 'rescale=1/255',
      after: ' 이다.',
    },
    {
      id: 'b3',
      before: 'CNN에서 2×2 구역의 가장 큰 특징값만 남겨 크기를 절반으로 압축하는 층은 ',
      answer: 'MaxPool2D',
      after: ' 이다.',
    },
    {
      id: 'b4',
      before: '이진 분류 CNN의 마지막 출력층에서 0~1 사이 확률을 내보내는 활성화 함수는 ',
      answer: 'Sigmoid',
      after: ' 이다.',
    },
    {
      id: 'b5',
      before: '빨간 건물을 산불로 착각하는 색상 편향성을 줄이기 위해 회색조로 바꾸는 옵션은 ',
      answer: 'COLOR_BGR2GRAY',
      after: ' 이다.',
    },
  ],
  distractorChips: ['df.dropna()', 'LinearRegression', 'r2_score'],
};
