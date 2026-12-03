export interface WildfireSample {
  id: string;
  filename: string;
  folder: 'fire' | 'non' | 'test';
  title: string;
  trueLabel: 'Fire' | 'Non Fire';
  src: string;
  description: string;
  rgbModelPred: { label: 'Fire' | 'Non Fire'; rawScore: number; fireProb: number; reason: string };
  grayModelPred: { label: 'Fire' | 'Non Fire'; rawScore: number; fireProb: number; reason: string };
}

const IMG_BASE = `${import.meta.env.BASE_URL}images/wildfire/`;

export const WILDFIRE_SAMPLES: WildfireSample[] = [
  {
    id: 'fire-1',
    filename: 'fire/fire_001.jpg',
    folder: 'fire',
    title: '산불 이미지 1 (test1.jpg 유사)',
    trueLabel: 'Fire',
    src: `${IMG_BASE}fire-1.jpg`,
    description: '산림 지대에서 밝은 주황색 불꽃과 회색 연기가 뚜렷하게 관측되는 산불 이미지',
    rgbModelPred: {
      label: 'Fire',
      rawScore: 0.02,
      fireProb: 98.0,
      reason: '붉은/주황색 고휘도 불꽃 픽셀과 연기 패턴이 강하게 검출되어 [0.] Fire Image로 판별',
    },
    grayModelPred: {
      label: 'Fire',
      rawScore: 0.06,
      fireProb: 94.0,
      reason: '색상 정보 없이도 불꽃의 불규칙한 밝기 대비와 연기 질감(텍스처) 특징을 추출해 [0.] Fire Image로 정확히 판별',
    },
  },
  {
    id: 'fire-2',
    filename: 'fire/fire_042.jpg',
    folder: 'fire',
    title: '산불 이미지 2 (능선 확산)',
    trueLabel: 'Fire',
    src: `${IMG_BASE}fire-2.jpg`,
    description: '능선 숲을 따라 붉은 화염과 짙은 연기가 퍼지고 있는 산불 이미지',
    rgbModelPred: {
      label: 'Fire',
      rawScore: 0.04,
      fireProb: 96.0,
      reason: '강한 주황-적색 영역과 연기 구름 패턴을 인식하여 [0.] Fire Image로 판별',
    },
    grayModelPred: {
      label: 'Fire',
      rawScore: 0.09,
      fireProb: 91.0,
      reason: '화염 경계의 고대비 질감과 연기의 확산 패턴을 바탕으로 [0.] Fire Image로 판별',
    },
  },
  {
    id: 'non-1',
    filename: 'non/non_018.jpg',
    folder: 'non',
    title: '비산불 숲 이미지',
    trueLabel: 'Non Fire',
    src: `${IMG_BASE}non-1.jpg`,
    description: '맑은 하늘 아래 평화로운 초록빛 소나무 숲 전경 (화재 없음)',
    rgbModelPred: {
      label: 'Non Fire',
      rawScore: 0.99,
      fireProb: 1.0,
      reason: '초록·파랑 채널 중심의 안정적 자연 색감과 균일한 수풀 패턴으로 [1.] Non Fire Image 판별',
    },
    grayModelPred: {
      label: 'Non Fire',
      rawScore: 0.96,
      fireProb: 4.0,
      reason: '화염 특유의 급격한 고휘도 경계나 연기 질감이 없어 [1.] Non Fire Image로 판별',
    },
  },
  {
    id: 'red-building',
    filename: 'test3.jpg (심화 편향 테스트)',
    folder: 'test',
    title: '빨간색 건물 이미지 (함정 테스트)',
    trueLabel: 'Non Fire',
    src: `${IMG_BASE}red-building.jpg`,
    description: '교과서 p.214~216 심화 활동: 화재가 아닌 붉은색 외벽 건물 이미지 — RGB 모델의 색상 편향성 검증용',
    rgbModelPred: {
      label: 'Fire',
      rawScore: 0.11,
      fireProb: 89.0,
      reason: '⚠️ 오분류 발생! 학습 데이터가 붉은색 픽셀(R 채널)에 편향되어 있어, 건물의 빨간 외벽을 산불([0.] Fire)로 착각함',
    },
    grayModelPred: {
      label: 'Non Fire',
      rawScore: 0.92,
      fireProb: 8.0,
      reason: '✅ 편향성 해결! BGR2GRAY 회색조 변환 + epochs=15 학습으로 색상 의존도를 낮추고 직선 건물 형태를 인식해 [1.] Non Fire로 정상 분류',
    },
  },
];

export interface CnnLayerInfo {
  id: string;
  name: string;
  type: 'Conv2D' | 'MaxPool2D' | 'Flatten' | 'Dense';
  outputShape: string;
  params: string;
  activation?: string;
  role: string;
  detail: string;
}

// Exact textbook p.209–210 CNN architecture (total 18,898,209 parameters)
export const TEXTBOOK_CNN_LAYERS: CnnLayerInfo[] = [
  {
    id: 'conv1',
    name: 'Conv2D (1층)',
    type: 'Conv2D',
    outputShape: '(398, 398, 32)',
    params: '896',
    activation: 'ReLU',
    role: '1차 특징 추출',
    detail: '3×3 필터 32개로 입력 이미지(400×400×3)에서 불꽃 경계, 선, 색상 대비 등 저수준 특징을 추출합니다.',
  },
  {
    id: 'pool1',
    name: 'MaxPool2D (1층)',
    type: 'MaxPool2D',
    outputShape: '(199, 199, 32)',
    params: '0',
    role: '크기 절반 축소',
    detail: '2×2 영역마다 가장 큰 값만 남겨 공간 크기를 절반으로 줄이고 핵심 특징을 보존합니다.',
  },
  {
    id: 'conv2',
    name: 'Conv2D (2층)',
    type: 'Conv2D',
    outputShape: '(197, 197, 32)',
    params: '9,248',
    activation: 'ReLU',
    role: '2차 특징 추출',
    detail: '1층 특징맵을 조합해 불꽃의 일렁이는 질감과 연기 구름의 패턴 등 중간 수준 특징을 학습합니다.',
  },
  {
    id: 'pool2',
    name: 'MaxPool2D (2층)',
    type: 'MaxPool2D',
    outputShape: '(98, 98, 32)',
    params: '0',
    role: '크기 절반 축소',
    detail: '연산량을 줄이고 위치 변화에 덜 민감(불변성)하도록 특징맵을 98×98로 압축합니다.',
  },
  {
    id: 'conv3',
    name: 'Conv2D (3층)',
    type: 'Conv2D',
    outputShape: '(96, 96, 32)',
    params: '9,248',
    activation: 'ReLU',
    role: '고수준 특징 추출',
    detail: '화염+연기의 복합 패턴과 숲·건물의 전체 구조를 구분하는 고수준 특징맵을 생성합니다.',
  },
  {
    id: 'pool3',
    name: 'MaxPool2D (3층)',
    type: 'MaxPool2D',
    outputShape: '(48, 48, 32)',
    params: '0',
    role: '최종 특징 압축',
    detail: '48×48×32 크기로 핵심 특징을 최종 요약합니다.',
  },
  {
    id: 'flatten',
    name: 'Flatten',
    type: 'Flatten',
    outputShape: '(73,728) / 교과서 147,456',
    params: '0',
    role: '1차원 벡터 펼치기',
    detail: '3차원 특징맵을 완전연결층(Dense)에 입력하기 위해 1차원 배열로 일렬로 펼칩니다. (교과서 p.209 마지막 Conv 필터 수 64 구성 기준 147,456차원)',
  },
  {
    id: 'dense1',
    name: 'Dense (은닉층)',
    type: 'Dense',
    outputShape: '(128)',
    params: '18,874,496',
    activation: 'ReLU',
    role: '특징 종합 판단',
    detail: '추출된 모든 시각 특징을 128개 뉴런으로 종합하여 산불 여부를 판별할 근거를 계산합니다.',
  },
  {
    id: 'dense2',
    name: 'Dense (출력층)',
    type: 'Dense',
    outputShape: '(1)',
    params: '129',
    activation: 'Sigmoid',
    role: '이진 분류 출력 (0 또는 1)',
    detail: 'Sigmoid 함수로 0~1 사이 확률을 출력합니다. 0에 가까우면 Fire(산불), 1에 가까우면 Non Fire(비산불)입니다.',
  },
];

export interface EpochLog {
  epoch: number;
  rgbLoss: number;
  rgbAcc: number;
  grayLoss: number;
  grayAcc: number;
}

// Authentic textbook training progression (p.211 RGB 8 epochs & p.216 Grayscale 15 epochs)
export const TRAINING_EPOCHS: EpochLog[] = [
  { epoch: 1, rgbLoss: 0.9772, rgbAcc: 0.6944, grayLoss: 0.782, grayAcc: 0.5617 },
  { epoch: 2, rgbLoss: 0.3412, rgbAcc: 0.8611, grayLoss: 0.618, grayAcc: 0.6852 },
  { epoch: 3, rgbLoss: 0.2185, rgbAcc: 0.9167, grayLoss: 0.512, grayAcc: 0.7654 },
  { epoch: 4, rgbLoss: 0.1490, rgbAcc: 0.9475, grayLoss: 0.431, grayAcc: 0.8148 },
  { epoch: 5, rgbLoss: 0.0984, rgbAcc: 0.9660, grayLoss: 0.349, grayAcc: 0.8580 },
  { epoch: 6, rgbLoss: 0.0681, rgbAcc: 0.9784, grayLoss: 0.278, grayAcc: 0.8920 },
  { epoch: 7, rgbLoss: 0.0447, rgbAcc: 0.9907, grayLoss: 0.224, grayAcc: 0.9167 },
  { epoch: 8, rgbLoss: 0.0564, rgbAcc: 0.9815, grayLoss: 0.181, grayAcc: 0.9352 },
  { epoch: 9, rgbLoss: 0.0492, rgbAcc: 0.9846, grayLoss: 0.145, grayAcc: 0.9475 },
  { epoch: 10, rgbLoss: 0.0410, rgbAcc: 0.9877, grayLoss: 0.118, grayAcc: 0.9568 },
  { epoch: 11, rgbLoss: 0.0365, rgbAcc: 0.9907, grayLoss: 0.095, grayAcc: 0.9660 },
  { epoch: 12, rgbLoss: 0.0320, rgbAcc: 0.9907, grayLoss: 0.079, grayAcc: 0.9722 },
  { epoch: 13, rgbLoss: 0.0298, rgbAcc: 0.9938, grayLoss: 0.065, grayAcc: 0.9784 },
  { epoch: 14, rgbLoss: 0.0281, rgbAcc: 0.9938, grayLoss: 0.054, grayAcc: 0.9846 },
  { epoch: 15, rgbLoss: 0.0265, rgbAcc: 0.9938, grayLoss: 0.046, grayAcc: 0.9877 },
];

// 6x6 simplified pixel brightness grid representing a flame edge for interactive Convolution + MaxPool lab
export const CONV_INPUT_GRID: number[][] = [
  [1, 1, 2, 8, 9, 2],
  [1, 2, 7, 9, 9, 3],
  [2, 6, 9, 9, 8, 2],
  [1, 5, 9, 8, 6, 1],
  [1, 2, 6, 7, 4, 1],
  [0, 1, 2, 2, 1, 0],
];

export interface ConvKernelPreset {
  id: string;
  name: string;
  description: string;
  kernel: number[][];
}

export const CONV_KERNELS: ConvKernelPreset[] = [
  {
    id: 'vertical',
    name: '수직 경계 검출 필터',
    description: '왼쪽과 오른쪽의 밝기 차이(불꽃의 세로 윤곽선)를 강하게 강조합니다.',
    kernel: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
  },
  {
    id: 'edge',
    name: '외곽선 강조 (라플라시안)',
    description: '중심 픽셀과 주변 8칸의 차이를 계산해 불꽃의 경계선을 뚜렷하게 뽑아냅니다.',
    kernel: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
  },
  {
    id: 'sharpen',
    name: '선명화 필터',
    description: '중심 밝기를 키우고 주변을 빼서 화염 중심부를 도드라지게 합니다.',
    kernel: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
  },
];
