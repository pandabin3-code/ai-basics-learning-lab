export type UnitStatus = 'active' | 'coming-soon';

export interface SubUnit {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  pages: string;
  ebookPage: number; // viewer page = print page + 2
  status: UnitStatus;
  route?: 'iv-2' | 'iv-3';
  badge?: string;
  sdg?: string;
  tools?: string[];
  keywords?: string[];
  summary?: string;
  estimatedHours?: string;
  accent?: 'indigo' | 'emerald';
}

export interface MajorUnit {
  id: string;
  roman: string;
  title: string;
  pages: string;
  description: string;
  subUnits: SubUnit[];
}

export const EBOOK_BASE_URL =
  'https://viewer.cmass.kr/html/ebook/25exh/high/info_tech/H22_AI/H22_AI_text/H22_AI_text.html';

export function getEbookUrl(printPage: number): string {
  return `${EBOOK_BASE_URL}#p=${printPage + 2}`;
}

export const CURRICULUM: MajorUnit[] = [
  {
    id: 'unit-1',
    roman: 'I',
    title: '인공지능의 이해',
    pages: 'p.14–53',
    description: '인공지능의 개념·특성과 지능적 에이전트, 탐색과 지식 표현·추론의 원리를 이해합니다.',
    subUnits: [
      {
        id: 'i-1',
        code: '1',
        title: '인공지능의 개념과 원리',
        subtitle: '1-1 인공지능의 개념과 특성 · 1-2 인공지능의 원리',
        pages: 'p.17–26',
        ebookPage: 19,
        status: 'coming-soon',
      },
      {
        id: 'i-2',
        code: '2',
        title: '탐색과 추론',
        subtitle: '2-1 탐색을 활용한 문제 해결 · 2-2 지식의 표현과 추론',
        pages: 'p.29–48',
        ebookPage: 31,
        status: 'coming-soon',
      },
    ],
  },
  {
    id: 'unit-2',
    roman: 'II',
    title: '인공지능과 학습',
    pages: 'p.56–127',
    description: '기계학습의 문제 해결 과정과 데이터 전처리, 딥러닝(비전·음성·자연어)의 핵심 원리를 배웁니다.',
    subUnits: [
      {
        id: 'ii-1',
        code: '1',
        title: '기계학습',
        subtitle: '문제 해결 과정 · 데이터 수집·전처리 · 알고리즘 · 모델 학습과 성능 평가',
        pages: 'p.59–88',
        ebookPage: 61,
        status: 'coming-soon',
      },
      {
        id: 'ii-2',
        code: '2',
        title: '딥러닝',
        subtitle: '인공신경망 · 컴퓨터 비전 · 음성 인식 · 자연어 처리',
        pages: 'p.91–120',
        ebookPage: 93,
        status: 'coming-soon',
      },
    ],
  },
  {
    id: 'unit-3',
    roman: 'III',
    title: '인공지능의 사회적 영향',
    pages: 'p.130–165',
    description: '인공지능이 가져올 사회·진로 변화와 편향성·딜레마·사회적 책임을 탐구합니다.',
    subUnits: [
      {
        id: 'iii-1',
        code: '1',
        title: '인공지능과 사회',
        subtitle: '1-1 인공지능의 발전과 사회 변화 · 1-2 인공지능과 진로',
        pages: 'p.133–144',
        ebookPage: 135,
        status: 'coming-soon',
      },
      {
        id: 'iii-2',
        code: '2',
        title: '인공지능과 윤리',
        subtitle: '2-1 공존 · 2-2 인공지능의 편향과 딜레마 · 2-3 사회적 책임',
        pages: 'p.147–160',
        ebookPage: 149,
        status: 'coming-soon',
      },
    ],
  },
  {
    id: 'unit-4',
    roman: 'IV',
    title: '인공지능 프로젝트',
    pages: 'p.168–219',
    description: '지속가능발전목표(SDGs)와 연계하여 정형·비정형 데이터 기반 인공지능 프로젝트를 직접 수행합니다.',
    subUnits: [
      {
        id: 'iv-1',
        code: '1',
        title: '지속 가능 발전 문제 해결',
        subtitle: '1-1 인공지능과 지속가능발전목표 · 1-2 인공지능 프로젝트 수행 과정 (펭귄 분류)',
        pages: 'p.171–189',
        ebookPage: 173,
        status: 'coming-soon',
      },
      {
        id: 'iv-2',
        code: '2',
        title: '정형 데이터 인공지능 프로젝트 실제 1',
        subtitle: '[예측] 기대 수명 예측하기',
        pages: 'p.190–201',
        ebookPage: 192,
        status: 'active',
        route: 'iv-2',
        badge: '정형 데이터 · 회귀 예측',
        sdg: 'SDGs 3번 건강하고 행복한 삶 보장',
        tools: ['Google Colab', 'Pandas', 'Seaborn', 'Scikit-learn'],
        keywords: ['결측치 제거(dropna)', '범주형 인코딩', '상관관계 히트맵', '선형 회귀', '결정 계수(R²)'],
        summary:
          'WHO 세계 기대 수명 정형 데이터를 전처리·시각화하고, 선형 회귀 모델 예측과 HD 모션그래픽 핵심 정리까지 포함된 7단계 인터랙티브 실습입니다.',
        estimatedHours: '3~4차시',
        accent: 'indigo',
      },
      {
        id: 'iv-3',
        code: '3',
        title: '비정형 데이터 인공지능 프로젝트 실제 2',
        subtitle: '[분류] 산불 이미지 분류하기',
        pages: 'p.202–217',
        ebookPage: 204,
        status: 'active',
        route: 'iv-3',
        badge: '비정형 데이터 · 이미지 분류',
        sdg: 'SDGs 13번 기후 변화 대응',
        tools: ['Google Drive/Colab', 'OpenCV', 'TensorFlow Keras', 'CNN'],
        keywords: ['BGR→RGB 변환', '합성곱·풀링(CNN)', '이진 분류', '학습 곡선', '데이터 편향성 해결(BGR2GRAY)'],
        summary:
          '산불/비산불 이미지 CNN 분류와 데이터 편향성(BGR2GRAY) 해결, HD 모션그래픽 핵심 정리까지 포함된 7단계 인터랙티브 실습입니다.',
        estimatedHours: '4~5차시',
        accent: 'emerald',
      },
    ],
  },
];
