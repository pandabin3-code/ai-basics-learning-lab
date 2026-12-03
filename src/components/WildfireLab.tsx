import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  FolderOpen,
  Eye,
  Grid3X3,
  Layers,
  ShieldAlert,
  Upload,
  Flame,
  Trees,
  Users,
  CheckCircle2,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { LabShell, LabStepMeta } from './common/LabShell';
import { CoreConceptBoard } from './common/CoreConceptBoard';
import { CodePanel } from './common/CodePanel';
import { QuickCheck } from './common/QuickCheck';
import { TeacherTip } from './common/TeacherTip';
import { ProjectRubricReport, RubricStageItem } from './common/ProjectRubricReport';
import { UnitMotionSummary } from './common/UnitMotionSummary';
import { IV3_SUMMARY_CONFIG } from '../data/unitSummaryData';
import { useProjectProgress } from '../hooks/useLabState';
import {
  WILDFIRE_SAMPLES,
  TEXTBOOK_CNN_LAYERS,
  TRAINING_EPOCHS,
  CONV_INPUT_GRID,
  CONV_KERNELS,
} from '../data/wildfireData';

const IV3_STEPS: LabStepMeta[] = [
  {
    id: 'define-dataset',
    number: '01',
    title: '문제 정의 & 산불 이미지 데이터셋 구조',
    shortTitle: '문제 정의·데이터',
    pages: 'p.203–204',
    ebookPrintPage: 203,
    coreQuestion: 'SDGs 13번(기후 변화 대응)과 연계해 비정형 이미지 데이터 324장을 어떻게 구성할까?',
  },
  {
    id: 'channel-pixel',
    number: '02',
    title: '색상 채널 변환(BGR·RGB·GRAY) & 픽셀 정규화',
    shortTitle: '채널·픽셀 실험',
    pages: 'p.205–207',
    ebookPrintPage: 205,
    coreQuestion: 'OpenCV로 읽은 이미지를 왜 BGR→RGB로 바꾸고, 픽셀값을 255로 나누어 정규화할까?',
  },
  {
    id: 'cnn-sim',
    number: '03',
    title: 'CNN 원리 시뮬레이터 (합성곱 & 풀링)',
    shortTitle: 'CNN 원리 체험',
    pages: 'p.208',
    ebookPrintPage: 208,
    coreQuestion: '합성곱(Convolution) 필터와 풀링(Pooling)은 이미지에서 어떤 핵심 특징을 뽑아낼까?',
  },
  {
    id: 'model-train',
    number: '04',
    title: 'CNN 모델 구조 설계 & 학습 곡선 탐색',
    shortTitle: '모델 설계·학습',
    pages: 'p.209–211',
    ebookPrintPage: 209,
    coreQuestion: '9층 CNN 파이프라인을 거쳐 Epoch가 증가할수록 손실(loss)과 정확도(accuracy)는 어떻게 변할까?',
  },
  {
    id: 'bias-lab',
    number: '05',
    title: '새 이미지 테스트 & 심화: 데이터 편향성 해결',
    shortTitle: '테스트·편향성 Lab',
    pages: 'p.212–216',
    ebookPrintPage: 212,
    coreQuestion: '빨간색 건물을 산불로 오분류하는 이유와 BGR2GRAY 회색조 변환이 이를 해결하는 원리는?',
  },
  {
    id: 'summary-video',
    number: '06',
    title: '단원 핵심 정리 & 모션그래픽 요약 영상',
    shortTitle: '핵심 정리·영상',
    pages: 'p.202–217 종합',
    ebookPrintPage: 217,
    coreQuestion: '모션그래픽 영상, 핵심 흐름 맵, 플립카드, 빈칸 채우기로 IV-3 핵심을 완벽 정리하자.',
  },
  {
    id: 'rubric',
    number: '07',
    title: '프로젝트 정리 & 수행평가 리포트',
    shortTitle: '평가 리포트',
    pages: 'p.217',
    ebookPrintPage: 217,
    coreQuestion: '비정형 이미지 분류 프로젝트의 전 과정을 점검하고 수행평가 리포트를 출력하자.',
  },
];

const IV3_RUBRIC_STAGES: RubricStageItem[] = [
  {
    key: 'define',
    stage: '1. 문제 정의',
    highCriteria: 'SDGs 13번과 산불 예방 이미지 분류 목표를 연결하고 모둠 역할을 구체적으로 분담함',
    modules: 'SDGs 13번, 역할 분담표',
  },
  {
    key: 'preprocess',
    stage: '2. 데이터 수집 및 전처리',
    highCriteria: 'fire/non 폴더 구조로 이미지를 수집하고 BGR→RGB 변환과 1/255 정규화 원리를 정확히 이해함',
    modules: 'drive.mount, os.listdir, glob, cv2.cvtColor, rescale=1/255',
  },
  {
    key: 'algorithm',
    stage: '3. 알고리즘 선정 (CNN)',
    highCriteria: '이미지 비정형 데이터에 적합한 CNN의 합성곱(특징 추출)과 풀링(크기 축소) 원리를 설명할 수 있음',
    modules: 'Conv2D, MaxPool2D, Flatten, Dense(ReLU / Sigmoid)',
  },
  {
    key: 'train',
    stage: '4. 모델 학습',
    highCriteria: 'binary_crossentropy와 Adam으로 CNN을 컴파일하고 배치·에포크 설정에 따라 학습 곡선을 해석함',
    modules: 'model.compile, flow_from_directory, model.fit',
  },
  {
    key: 'evaluate',
    stage: '5. 성능 평가 및 편향성 수정',
    highCriteria: '새 이미지 테스트로 빨간 건물 오분류(데이터 편향성)를 발견하고 BGR2GRAY + epochs=15로 개선함',
    modules: 'model.predict, cv2.COLOR_BGR2GRAY, gray_model',
  },
];

interface CustomUploadAnalysis {
  url: string;
  name: string;
  redRatio: number; // % of strong red/orange pixels
  contrastScore: number; // 0~100 texture contrast
  rgbFireProb: number;
  grayFireProb: number;
}

interface WildfireLabProps {
  teacherMode: boolean;
  presentationMode: boolean;
  progressHook: ReturnType<typeof useProjectProgress>;
}

export const WildfireLab: React.FC<WildfireLabProps> = ({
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

  // Step 1 folder state
  const [selectedFolder, setSelectedFolder] = useState<'fire' | 'non'>('fire');

  // Step 2 Canvas Color Channel & Pixel Magnifier state
  const [channelSampleId, setChannelSampleId] = useState<string>('fire-1');
  const [colorMode, setColorMode] = useState<'bgr' | 'rgb' | 'gray'>('rgb');
  const [pixelInfo, setPixelInfo] = useState<{
    x: number;
    y: number;
    r: number;
    g: number;
    b: number;
  } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Step 3 CNN Convolution + Pooling Simulator state
  const [kernelId, setKernelId] = useState<string>('vertical');
  const [convPos, setConvPos] = useState<{ r: number; c: number }>({ r: 1, c: 1 });
  const [poolMode, setPoolMode] = useState<'max' | 'avg'>('max');

  // Step 4 CNN Layer Inspector + Epoch Explorer state
  const [selectedLayerId, setSelectedLayerId] = useState<string>('conv1');
  const [epochCursor, setEpochCursor] = useState<number>(8);

  // Step 5 Test & Bias Lab state
  const [modelType, setModelType] = useState<'rgb' | 'gray'>('rgb');
  const [testSampleId, setTestSampleId] = useState<string>('red-building');
  const [customUpload, setCustomUpload] = useState<CustomUploadAnalysis | null>(null);
  const [testedBiasFix, setTestedBiasFix] = useState(false);

  // Draw real image to canvas with real pixel-level BGR/RGB/GRAY conversion (Step 2)
  useEffect(() => {
    if (activeStepIdx !== 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const sample = WILDFIRE_SAMPLES.find((s) => s.id === channelSampleId) || WILDFIRE_SAMPLES[0];
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      ctx.drawImage(img, 0, 0, 400, 400);
      if (colorMode !== 'rgb') {
        const imgData = ctx.getImageData(0, 0, 400, 400);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          if (colorMode === 'bgr') {
            // Simulate raw OpenCV BGR displayed directly as RGB without cvtColor!
            d[i] = b;
            d[i + 1] = g;
            d[i + 2] = r;
          } else if (colorMode === 'gray') {
            const y = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
            d[i] = y;
            d[i + 1] = y;
            d[i + 2] = y;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
      // Sample center pixel initially
      const cPix = ctx.getImageData(200, 200, 1, 1).data;
      setPixelInfo({ x: 200, y: 200, r: cPix[0], g: cPix[1], b: cPix[2] });
    };
    img.src = sample.src;
  }, [activeStepIdx, channelSampleId, colorMode]);

  const handleCanvasInspect = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(399, Math.floor(((e.clientX - rect.left) / rect.width) * 400)));
    const y = Math.max(0, Math.min(399, Math.floor(((e.clientY - rect.top) / rect.height) * 400)));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const p = ctx.getImageData(x, y, 1, 1).data;
    setPixelInfo({ x, y, r: p[0], g: p[1], b: p[2] });
  };

  // Step 3 Convolution + Pooling Calculations
  const activeKernel = useMemo(
    () => CONV_KERNELS.find((k) => k.id === kernelId) || CONV_KERNELS[0],
    [kernelId]
  );

  const featureMap = useMemo(() => {
    const out: number[][] = [];
    for (let r = 0; r < 4; r++) {
      const row: number[] = [];
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += CONV_INPUT_GRID[r + kr][c + kc] * activeKernel.kernel[kr][kc];
          }
        }
        row.push(Math.max(0, sum)); // ReLU activation
      }
      out.push(row);
    }
    return out;
  }, [activeKernel]);

  const pooledMap = useMemo(() => {
    const out: number[][] = [];
    for (let r = 0; r < 2; r++) {
      const row: number[] = [];
      for (let c = 0; c < 2; c++) {
        const vals = [
          featureMap[r * 2][c * 2],
          featureMap[r * 2][c * 2 + 1],
          featureMap[r * 2 + 1][c * 2],
          featureMap[r * 2 + 1][c * 2 + 1],
        ];
        if (poolMode === 'max') {
          row.push(Math.max(...vals));
        } else {
          row.push(Number((vals.reduce((a, b) => a + b, 0) / 4).toFixed(1)));
        }
      }
      out.push(row);
    }
    return out;
  }, [featureMap, poolMode]);

  const stepConvPos = () => {
    setConvPos((prev) => {
      const nextIdx = (prev.r * 4 + prev.c + 1) % 16;
      return { r: Math.floor(nextIdx / 4), c: nextIdx % 4 };
    });
  };

  // Step 5 Custom Image Upload Analyzer
  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 100;
      c.height = 100;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 100, 100);
      const data = ctx.getImageData(0, 0, 100, 100).data;
      let redPixels = 0;
      let diffSum = 0;
      let prevLum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r > 145 && r > g * 1.3 && r > b * 1.45) redPixels++;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (i > 0) diffSum += Math.abs(lum - prevLum);
        prevLum = lum;
      }
      const redRatio = Math.round((redPixels / 10000) * 100);
      const contrastScore = Math.min(100, Math.round((diffSum / 10000) * 2.5));
      const rgbFireProb = Math.min(98, Math.max(4, Math.round(redRatio * 2.4 + 10)));
      const grayFireProb = Math.min(92, Math.max(8, Math.round(contrastScore * 0.75 + redRatio * 0.25)));
      setCustomUpload({
        url,
        name: file.name,
        redRatio,
        contrastScore,
        rgbFireProb,
        grayFireProb,
      });
      setTestSampleId('custom');
    };
    img.src = url;
  };

  const selectedSample = WILDFIRE_SAMPLES.find((s) => s.id === testSampleId);
  const selectedLayer =
    TEXTBOOK_CNN_LAYERS.find((l) => l.id === selectedLayerId) || TEXTBOOK_CNN_LAYERS[0];
  const activeEpochLog = TRAINING_EPOCHS[epochCursor - 1] || TRAINING_EPOCHS[7];

  const experimentSummary = `CNN 9층(18,898,209 파라미터) 학습 분석(Epoch ${epochCursor}: RGB 정확도 ${(
    activeEpochLog.rgbAcc * 100
  ).toFixed(1)}%, Gray 정확도 ${(activeEpochLog.grayAcc * 100).toFixed(1)}%) | 빨간 건물 편향성 실험(${
    testedBiasFix ? 'BGR2GRAY 해결 검증 완료' : '탐색 진행 중'
  })`;

  return (
    <LabShell
      unitBadge="IV-3 · 비정형 이미지 분류"
      unitTitle="산불 이미지 분류하기"
      sdgLabel="SDGs 13번 기후 변화 대응"
      accent="emerald"
      steps={IV3_STEPS}
      activeStepIdx={activeStepIdx}
      completedSteps={progress.completedSteps}
      presentationMode={presentationMode}
      onSelectStep={setActiveStepIdx}
      onToggleComplete={toggleStepComplete}
    >
      {/* STEP 1: Problem Definition & Dataset Folder Viewer */}
      {activeStepIdx === 0 && (
        <>
          <CoreConceptBoard
            accent="emerald"
            heading="비정형 이미지 데이터와 산불 이진 분류 이해하기"
            subtitle="교과서 p.203–204 핵심 개념을 먼저 확인하고 아래 구글 드라이브 폴더 구조를 살펴보세요."
            cards={[
              {
                tag: '1. 문제 정의 (SDGs 13번)',
                title: '기후 변화 대응 — 산불 조기 감지',
                summary:
                  '드론·CCTV 등에서 촬영된 사진이 산불인지 아닌지 자동으로 판별하여 대형 화재 피해를 예방하는 이진 분류 모델을 만듭니다.',
                highlight: 'Class 0: fire / Class 1: non',
              },
              {
                tag: '2. 비정형 데이터란?',
                title: '표가 아닌 픽셀 숫자 행렬',
                summary:
                  '이미지는 행·열 표로 정리되지 않은 비정형 데이터입니다. 컴퓨터는 400×400 컬러 사진을 480,000개 숫자(높이×너비×3색)로 읽습니다.',
                highlight: 'shape = (400, 400, 3)',
              },
              {
                tag: '3. 균형 잡힌 폴더 구성',
                title: 'fire 162장 · non 162장 (총 324장)',
                summary:
                  '두 클래스 개수를 동일하게 맞춰 편향을 줄이고, 구글 드라이브에 폴더별로 저장하면 Keras가 알파벳 순서로 라벨을 자동 지정합니다.',
                highlight: 'fire/ → 0 · non/ → 1',
              },
            ]}
            terms={[
              {
                term: '비정형 데이터',
                meaning: '정해진 표(행·열) 규칙 없이 저장되는 이미지, 영상, 음성, 자연어 텍스트 데이터를 말합니다.',
              },
              {
                term: '이진 분류',
                meaning: '입력 데이터를 두 가지 범주(예: 산불 0 vs 비산불 1) 중 하나로 판별하는 지도학습 과제입니다.',
              },
              {
                term: '구글 드라이브 마운트',
                meaning: '구글 코랩에서 내 구글 드라이브 폴더에 저장된 대량 이미지 파일을 직접 불러오도록 연결(drive.mount)하는 과정입니다.',
              },
            ]}
            callout="아래 폴더 탐색기에서 fire/와 non/ 탭을 번갈아 눌러 이미지 데이터 구성과 자동 라벨 규칙을 확인하세요."
          />

          {/* Team Role Board (p.203) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">모둠원 역할 분담 보드 (p.203)</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { key: 'planner', label: '프로젝트 기획자', hint: 'SDGs 13 문제 정의' },
                { key: 'collector', label: '데이터 수집가', hint: '산불/비산불 수집' },
                { key: 'analyst', label: '데이터 분석가', hint: 'RGB·크기 전처리' },
                { key: 'developer', label: '모델 개발자', hint: 'CNN 학습·편향 개선' },
                { key: 'presenter', label: '프로젝트 발표자', hint: '테스트·결과 공유' },
              ].map((role) => (
                <div key={role.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-xs font-bold text-slate-800">{role.label}</div>
                  <div className="text-[11px] text-slate-400 mb-2">{role.hint}</div>
                  <input
                    type="text"
                    value={progress.roles[role.key] || ''}
                    onChange={(e) => updateRole(role.key, e.target.value)}
                    placeholder="이름 입력"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-400"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Google Drive Dataset Folder Explorer */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900">
                  구글 드라이브 데이터셋 폴더 구조 (fire/)
                </h2>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setSelectedFolder('fire')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    selectedFolder === 'fire'
                      ? 'bg-white text-rose-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  fire/ (산불 162장 · 라벨 0)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFolder('non')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    selectedFolder === 'non'
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Trees className="w-3.5 h-3.5" />
                  non/ (비산불 162장 · 라벨 1)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WILDFIRE_SAMPLES.filter((s) => s.folder === selectedFolder).map((sample) => (
                <div
                  key={sample.id}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/50 flex flex-col sm:flex-row"
                >
                  <img
                    src={sample.src}
                    alt={sample.title}
                    className="w-full sm:w-40 h-40 object-cover shrink-0"
                  />
                  <div className="p-3.5 flex flex-col justify-between">
                    <div>
                      <div className="font-mono text-[11px] text-slate-400">{sample.filename}</div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">{sample.title}</div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{sample.description}</p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500">shape: (400, 400, 3)</span>
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          sample.trueLabel === 'Fire'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {sample.trueLabel === 'Fire' ? 'Class 0 (Fire)' : 'Class 1 (Non Fire)'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {selectedFolder === 'non' && (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 flex flex-col justify-center bg-slate-50/70 text-xs text-slate-600 space-y-2">
                  <div className="font-bold text-slate-800">💡 폴더 이름이 곧 정답 라벨(Label)이 됩니다!</div>
                  <p className="leading-relaxed">
                    Keras의 <code className="bg-white px-1 py-0.5 rounded border">flow_from_directory()</code>는
                    알파벳 순서로 폴더에 번호를 자동 부여합니다.
                  </p>
                  <div className="font-mono bg-white rounded-lg p-2.5 border border-slate-200 text-[11px]">
                    • <strong>fire/</strong> → 클래스 <strong>0</strong> (알파벳 f)<br />
                    • <strong>non/</strong> → 클래스 <strong>1</strong> (알파벳 n)
                  </div>
                </div>
              )}
            </div>
          </div>

          <CodePanel
            title="구글 드라이브 마운트 및 이미지 개수 확인 (p.204–205)"
            accent="emerald"
            lines={[
              { code: "from google.colab import drive", tip: '코랩에서 내 구글 드라이브의 이미지 폴더에 접근하기 위해 불러옵니다.' },
              { code: "drive.mount('/gdrive', force_remount=True)", tip: '구글 드라이브를 /gdrive 경로에 연결(마운트)합니다.' },
              { code: "len(os.listdir('/gdrive/My Drive/fire/fire'))  # 162", tip: 'fire 폴더 안의 산불 이미지 파일 개수(162장)를 확인합니다.' },
              { code: "train_fire = glob.glob('/gdrive/My Drive/fire/fire/*.jpg')", tip: '폴더 내 모든 이미지 파일 경로를 리스트로 수집합니다.' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="왜 fire 폴더와 non 폴더의 이미지 개수를 162장씩 똑같이 맞추는 것이 중요할까요?"
            answerGuide="두 클래스의 데이터 수가 크게 불균형하면 모델이 데이터가 많은 쪽으로만 편향 예측(클래스 불균형 문제)하게 됩니다. 162:162 균형 데이터셋으로 공정한 학습을 유도합니다."
          />

          <QuickCheck
            accent="emerald"
            question="Keras의 flow_from_directory()가 fire/와 non/ 폴더를 읽을 때 클래스 번호를 부여하는 규칙은?"
            options={[
              '파일 용량이 큰 폴더가 0번이 된다.',
              '폴더 이름의 알파벳 순서대로 fire=0, non=1이 자동 부여된다.',
              '항상 랜덤하게 매번 바뀐다.',
              '이미지 해상도가 높은 폴더가 1번이 된다.',
            ]}
            correctIndex={1}
            explanation="flow_from_directory()는 하위 폴더 이름을 알파벳 순으로 정렬하므로 fire(f)가 0, non(n)이 1로 자동 매핑됩니다."
            selectedIndex={progress.quizAnswers['iv3-q1']}
            onSelect={(i) => updateQuiz('iv3-q1', i)}
          />
        </>
      )}

      {/* STEP 2: Real Canvas Color Channel (BGR/RGB/GRAY) & Pixel Normalizer */}
      {activeStepIdx === 1 && (
        <>
          <CoreConceptBoard
            accent="emerald"
            heading="이미지 전처리 핵심: 색상 채널 변환과 픽셀 정규화"
            subtitle="교과서 p.205–207 — 이미지를 딥러닝 모델에 넣기 전 반드시 거쳐야 하는 3가지 전처리 개념입니다."
            cards={[
              {
                tag: '1. BGR → RGB 변환',
                title: 'OpenCV의 특이한 색상 순서 교정',
                summary:
                  'OpenCV(cv2.imread)는 역사적 이유로 빨강-초록-파랑(RGB)이 아닌 파랑-초록-빨강(BGR) 순으로 읽습니다. 변환하지 않으면 주황 불꽃이 파란색으로 깨집니다.',
                highlight: 'cv2.COLOR_BGR2RGB',
              },
              {
                tag: '2. 픽셀 정규화 (1/255)',
                title: '0~255 정수를 0.0~1.0 소수로 축소',
                summary:
                  '픽셀 숫자가 너무 크면 신경망 가중치 계산이 불안정해집니다. 최댓값 255로 나누어 0~1 범위로 맞추면 학습이 빠르고 안정적으로 수렴합니다.',
                highlight: 'rescale = 1 / 255',
              },
              {
                tag: '3. 3채널(RGB) vs 1채널(GRAY)',
                title: '색상 정보 유지 vs 명암·형태 집중',
                summary:
                  'RGB는 R·G·B 3장의 행렬로 색상을 담고, 회색조(Grayscale)는 밝기 1장으로 줄어 연산이 빨라지며 특정 색상에 치우치는 편향을 줄일 수 있습니다.',
                highlight: '(400,400,3) vs (400,400,1)',
              },
            ]}
            callout="아래 캔버스에서 'BGR 깨짐 / RGB 정상 / GRAY 회색조'를 직접 전환하고, 이미지 위에 마우스를 올려 픽셀값을 확인해 보세요!"
          />
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  실시간 색상 채널 변환기 & 픽셀 돋보기 (p.205–207)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  BGR·RGB·GRAY 모드를 전환하고, 이미지 위에 마우스를 움직여 실제 픽셀값과 0~1 정규화 값을 확인하세요.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'fire-1', label: '산불 1' },
                  { id: 'non-1', label: '숲(비산불)' },
                  { id: 'red-building', label: '빨간 건물' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setChannelSampleId(s.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      channelSampleId === s.id
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Real Interactive Pixel Canvas */}
              <div className="lg:col-span-6 space-y-3">
                <div className="inline-flex w-full rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      { id: 'bgr', label: 'OpenCV 기본 (BGR 깨짐)' },
                      { id: 'rgb', label: 'COLOR_BGR2RGB (정상)' },
                      { id: 'gray', label: 'COLOR_BGR2GRAY (회색조)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setColorMode(m.id)}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        colorMode === m.id
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                  <canvas
                    ref={canvasRef}
                    onMouseMove={handleCanvasInspect}
                    onClick={handleCanvasInspect}
                    className="w-full h-auto block cursor-crosshair"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-slate-950/80 text-white text-[11px] font-mono">
                    {colorMode === 'bgr'
                      ? '⚠️ BGR 그대로 출력 → 불꽃(주황)이 파란색으로 반전됨!'
                      : colorMode === 'rgb'
                      ? '✅ RGB 변환 완료 (400 × 400 × 3)'
                      : '🌗 회색조 1채널 변환 (색상 편향 제거용)'}
                  </div>
                </div>
              </div>

              {/* Pixel Inspector & Normalization Math */}
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      실시간 픽셀 텐서 돋보기 (이미지 위 마우스 이동)
                    </span>
                    {pixelInfo && (
                      <span className="font-mono text-xs text-slate-500">
                        좌표 ({pixelInfo.x}, {pixelInfo.y})
                      </span>
                    )}
                  </div>

                  {pixelInfo && (
                    <>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl border border-slate-300 shadow-inner shrink-0"
                          style={{
                            backgroundColor: `rgb(${pixelInfo.r}, ${pixelInfo.g}, ${pixelInfo.b})`,
                          }}
                        />
                        <div className="text-xs text-slate-600 leading-relaxed">
                          컴퓨터는 이미지를 사진이 아니라 <strong>0~255 사이 숫자의 3차원 배열</strong>로
                          인식합니다. 학습 전 <code className="font-mono font-bold text-emerald-700">rescale=1/255</code>로
                          0~1 사이 소수로 정규화합니다.
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'R (빨강)', val: pixelInfo.r, bar: 'bg-rose-500' },
                          { label: 'G (초록)', val: pixelInfo.g, bar: 'bg-emerald-500' },
                          { label: 'B (파랑)', val: pixelInfo.b, bar: 'bg-sky-500' },
                        ].map((ch) => (
                          <div key={ch.label} className="rounded-lg bg-white border border-slate-200 p-2.5">
                            <div className="text-[11px] font-semibold text-slate-500">{ch.label}</div>
                            <div className="text-lg font-extrabold font-mono text-slate-900 mt-0.5">
                              {ch.val}
                            </div>
                            <div className="text-[11px] font-mono text-emerald-700 font-semibold">
                              ÷255 → {(ch.val / 255).toFixed(2)}
                            </div>
                            <div className="h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                              <div
                                className={`h-full ${ch.bar}`}
                                style={{ width: `${(ch.val / 255) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs sm:text-sm text-emerald-950 space-y-1.5">
                  <div className="font-bold">📌 핵심 정리 2가지</div>
                  <p>
                    1. <strong>왜 BGR→RGB 변환을 할까?</strong> OpenCV(cv2.imread)는 파랑-초록-빨강(BGR) 순으로 읽지만,
                    시각화 도구(matplotlib)는 RGB 순을 기대해 색이 뒤바뀌기 때문입니다.
                  </p>
                  <p>
                    2. <strong>왜 255로 나눌까(정규화)?</strong> 0~255의 큰 정수 대신 0~1 범위로 맞추면 신경망 가중치
                    학습이 훨씬 안정적이고 빠르게 수렴합니다.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <CodePanel
            title="OpenCV 색상 변환 및 정규화 전처리 (p.205, p.210)"
            accent="emerald"
            lines={[
              { code: 'def read_img(img_path):', tip: '이미지 경로를 받아 RGB 배열로 반환하는 전처리 함수를 정의합니다.' },
              { code: '    img_arr = cv2.imread(img_path)', tip: 'OpenCV로 이미지를 읽어옵니다 (기본 색상 순서: BGR).' },
              { code: '    return cv2.cvtColor(img_arr, cv2.COLOR_BGR2RGB)', tip: 'BGR 순서를 우리가 보는 정상 색상(RGB)으로 변환합니다.' },
              { code: 'train_datagen = ImageDataGenerator(rescale=1/255)', tip: '모든 픽셀값(0~255)을 255로 나누어 0~1 범위로 정규화합니다.' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="BGR 모드 버튼을 눌렀을 때 주황색 산불 불꽃이 왜 파란색으로 보일까요?"
            answerGuide="주황색은 R(빨강) 값이 높고 B(파랑) 값이 낮습니다. R과 B 채널 위치가 서로 뒤바뀌어 출력되면 파랑 채널이 최대가 되어 푸른 불꽃처럼 보이게 됩니다."
          />

          <QuickCheck
            accent="emerald"
            question="ImageDataGenerator(rescale=1/255)를 적용했을 때 이미지 픽셀값(원래 0~255)은 어떤 범위로 변환되는가?"
            options={['-1 ~ +1', '0 ~ 1', '0 ~ 100', '0 ~ 400']}
            correctIndex={1}
            explanation="8비트 이미지 픽셀의 최댓값인 255로 나누면 최솟값 0은 0.0, 최댓값 255는 1.0으로 정규화됩니다."
            selectedIndex={progress.quizAnswers['iv3-q2']}
            onSelect={(i) => updateQuiz('iv3-q2', i)}
          />
        </>
      )}

      {/* STEP 3: Interactive CNN Convolution & Pooling Simulator (p.208) */}
      {activeStepIdx === 2 && (
        <>
          <CoreConceptBoard
            accent="emerald"
            heading="합성곱 신경망(CNN)이 이미지를 인식하는 핵심 원리"
            subtitle="교과서 p.208 'AI와 함께 지식 키우기' — CNN을 이루는 두 핵심 연산인 합성곱과 풀링을 정리합니다."
            cards={[
              {
                tag: '왜 CNN을 쓸까?',
                title: '이미지의 공간적 형태를 그대로 유지',
                summary:
                  '일반 신경망은 이미지를 처음부터 1줄로 펼쳐 위치 관계가 깨지지만, CNN은 2차원 격자 그대로 이웃 픽셀을 훑어 불꽃 윤곽선·연기 패턴을 포착합니다.',
                highlight: '이미지·영상 분류의 표준 모델',
              },
              {
                tag: '연산 ① 합성곱 (Convolution)',
                title: '3×3 필터로 핵심 특징 추출',
                summary:
                  '작은 필터(커널)가 이미지 위를 한 칸씩 이동하며 대응 칸끼리 곱해 더해 특징맵(Feature Map)을 만듭니다. 음수는 ReLU로 0 처리합니다.',
                highlight: '입력(6×6) * 필터(3×3) → 특징맵(4×4)',
              },
              {
                tag: '연산 ② 풀링 (Pooling)',
                title: '2×2 요약으로 크기 축소·강건성 확보',
                summary:
                  '특징맵을 2×2 구역으로 나누어 최댓값(Max Pooling)이나 평균값(Average Pooling)만 남깁니다. 연산량을 1/4로 줄이고 위치 변화에 강해집니다.',
                highlight: '특징맵(4×4) → 압축(2×2)',
              },
            ]}
            compareTable={{
              title: '최대 풀링(Max Pooling) vs 평균 풀링(Average Pooling)',
              leftHeader: '최대 풀링 (MaxPool2D — 교과서 사용)',
              rightHeader: '평균 풀링 (Average Pooling)',
              rows: [
                { label: '계산 방식', left: '2×2 영역 중 가장 큰 값 1개 선택', right: '2×2 영역 4개 값의 평균 계산' },
                { label: '특징', left: '불꽃 경계 같은 가장 강한 특징 신호를 선명하게 보존', right: '전체 배경의 부드러운 평균 밝기를 요약' },
              ],
            }}
            callout="아래 시뮬레이터에서 필터 종류를 바꾸고 특징맵 칸을 클릭하며 실제 곱셈·합산과 2×2 풀링 결과를 체험하세요."
          />
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4 text-emerald-600" />
                  CNN 핵심 원리 시뮬레이터 — 합성곱(Convolution) & 풀링(Pooling) (p.208)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  특징맵의 칸을 클릭하거나 <strong>다음 칸 이동</strong>을 눌러 3×3 필터가 불꽃 윤곽선을 추출하는 과정을 체험하세요.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {CONV_KERNELS.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setKernelId(k.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      kernelId === k.id
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {k.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={stepConvPos}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  다음 칸 이동
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
              🔍 <strong>선택 필터:</strong> {activeKernel.description}
            </p>

            {/* 3-Column Visual Pipeline: 6x6 Input -> 3x3 Kernel -> 4x4 Feature Map -> 2x2 Pooled */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* 6x6 Input Image Patch */}
              <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-xs font-bold text-slate-700 mb-2 text-center">
                  1) 입력 이미지 (6×6 밝기)
                </div>
                <div className="grid grid-cols-6 gap-1 max-w-[216px] mx-auto">
                  {CONV_INPUT_GRID.map((row, r) =>
                    row.map((val, c) => {
                      const inWindow =
                        r >= convPos.r && r < convPos.r + 3 && c >= convPos.c && c < convPos.c + 3;
                      return (
                        <div
                          key={`${r}-${c}`}
                          className={`aspect-square rounded flex items-center justify-center font-mono text-xs font-bold transition-all ${
                            inWindow
                              ? 'ring-2 ring-amber-500 bg-amber-100 text-amber-950 scale-105 z-10'
                              : val >= 7
                              ? 'bg-orange-500/80 text-white'
                              : val >= 4
                              ? 'bg-orange-200 text-orange-950'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {val}
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="text-[11px] text-center text-slate-400 mt-2">
                  주황색: 밝은 불꽃 영역 · 노란 테두리: 현재 3×3 영역
                </div>
              </div>

              {/* 3x3 Kernel */}
              <div className="lg:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="text-xs font-bold text-emerald-800 mb-2 text-center">
                  × 3×3 필터
                </div>
                <div className="grid grid-cols-3 gap-1 max-w-[110px] mx-auto">
                  {activeKernel.kernel.map((row, r) =>
                    row.map((w, c) => (
                      <div
                        key={`${r}-${c}`}
                        className="aspect-square rounded bg-white border border-emerald-300 flex items-center justify-center font-mono text-xs font-extrabold text-emerald-800"
                      >
                        {w}
                      </div>
                    ))
                  )}
                </div>
                <div className="text-[11px] text-center text-emerald-700 font-semibold mt-2">
                  합성곱 + ReLU
                </div>
              </div>

              {/* 4x4 Feature Map (clickable) */}
              <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="text-xs font-bold text-slate-700 mb-2 text-center">
                  2) 특징맵 (4×4) — 클릭!
                </div>
                <div className="grid grid-cols-4 gap-1 max-w-[160px] mx-auto">
                  {featureMap.map((row, r) =>
                    row.map((val, c) => {
                      const active = r === convPos.r && c === convPos.c;
                      const quadColor =
                        r < 2 && c < 2
                          ? 'border-sky-300'
                          : r < 2 && c >= 2
                          ? 'border-emerald-300'
                          : r >= 2 && c < 2
                          ? 'border-amber-300'
                          : 'border-rose-300';
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => setConvPos({ r, c })}
                          className={`aspect-square rounded border-2 flex items-center justify-center font-mono text-xs font-bold cursor-pointer transition-all ${quadColor} ${
                            active
                              ? 'bg-slate-900 text-white scale-105'
                              : val > 10
                              ? 'bg-emerald-500 text-white'
                              : val > 0
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })
                  )}
                </div>
                <div className="text-[11px] text-center text-slate-400 mt-2">
                  선택 칸 ({convPos.r},{convPos.c}) 값 ={' '}
                  <strong className="text-slate-800">{featureMap[convPos.r][convPos.c]}</strong>
                </div>
              </div>

              {/* 2x2 Pooled Map */}
              <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-slate-700 text-center">
                  3) 풀링 후 (2×2 압축)
                </div>
                <div className="flex justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPoolMode('max')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      poolMode === 'max' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-500 border'
                    }`}
                  >
                    최대 풀링(Max)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPoolMode('avg')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      poolMode === 'avg' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-500 border'
                    }`}
                  >
                    평균 풀링(Avg)
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 max-w-[116px] mx-auto">
                  {pooledMap.map((row, r) =>
                    row.map((val, c) => {
                      const bg =
                        r === 0 && c === 0
                          ? 'bg-sky-100 border-sky-400 text-sky-900'
                          : r === 0 && c === 1
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                          : r === 1 && c === 0
                          ? 'bg-amber-100 border-amber-400 text-amber-900'
                          : 'bg-rose-100 border-rose-400 text-rose-900';
                      return (
                        <div
                          key={`${r}-${c}`}
                          className={`aspect-square rounded-lg border-2 flex items-center justify-center font-mono text-sm font-extrabold ${bg}`}
                        >
                          {val}
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="text-[11px] text-center text-slate-500">
                  크기 1/4 축소 · 핵심 특징 보존
                </div>
              </div>
            </div>
          </div>

          <TeacherTip
            visible={teacherMode}
            questionPrompt="최대 풀링(Max Pooling)과 평균 풀링(Average Pooling)을 번갈아 눌렀을 때 숫자가 어떻게 달라지며, 왜 CNN에서 최대 풀링을 많이 쓸까요?"
            answerGuide="최대 풀링은 2×2 영역 중 가장 강한 특징 신호(예: 불꽃 경계)만 살려두므로 노이즈를 줄이고 이미지 위치가 살짝 이동해도 특징을 안정적으로 인식할 수 있습니다."
          />

          <QuickCheck
            accent="emerald"
            question="CNN에서 합성곱(Convolution) 층과 풀링(Pooling) 층의 역할을 바르게 짝지은 것은?"
            options={[
              '합성곱: 데이터 삭제 / 풀링: 파일 이름 변경',
              '합성곱: 필터로 이미지의 특징 추출 / 풀링: 특징맵 크기 축소 및 중요 정보 보존',
              '합성곱: 결과 출력 / 풀링: 결측치 채우기',
              '합성곱: 회색조 변환 / 풀링: 선형 회귀 계산',
            ]}
            correctIndex={1}
            explanation="합성곱 층은 3×3 등의 필터(커널)로 윤곽선·질감 같은 특징을 추출하고, 풀링 층은 공간 크기를 줄여 연산량을 감소시키면서 핵심 특징을 유지합니다."
            selectedIndex={progress.quizAnswers['iv3-q3']}
            onSelect={(i) => updateQuiz('iv3-q3', i)}
          />
        </>
      )}

      {/* STEP 4: CNN 9-Layer Pipeline & Epoch Training Curve (p.209–211) */}
      {activeStepIdx === 3 && (
        <>
          <CoreConceptBoard
            accent="emerald"
            heading="CNN 전체 계층 구조 & 핵심 학습 설정(하이퍼파라미터)"
            subtitle="교과서 p.209–211 — CNN 모델이 특징을 뽑아 최종 산불 확률을 내기까지의 구조와 학습 용어입니다."
            cards={[
              {
                tag: 'CNN 3단 파이프라인',
                title: '특징 추출 → 펼치기 → 분류 판단',
                summary:
                  '① (Conv2D + MaxPool2D) 3회 반복으로 특징 추출 → ② Flatten으로 1차원 벡터 변환 → ③ Dense(128, ReLU)와 출력층 Dense(1, Sigmoid)로 최종 판별합니다.',
                highlight: '총 18,898,209개 가중치 학습',
              },
              {
                tag: '배치 & 스텝 (Batch · Steps)',
                title: '324장 = 9장(배치) × 36스텝',
                summary:
                  '324장을 한꺼번에 넣지 않고 batch_size=9장씩 나누어 가중치를 36번(steps_per_epoch) 갱신하면 전체 데이터를 1회(1 Epoch) 학습한 것입니다.',
                highlight: 'batch_size=9 · steps_per_epoch=36',
              },
              {
                tag: '손실 함수 & 에포크 (Loss · Epoch)',
                title: '오차를 줄여가는 반복 학습 과정',
                summary:
                  '이진 분류 오차(binary_crossentropy)를 Adam 최적화기가 줄여갑니다. 에포크가 진행되며 Loss는 내려가고 Accuracy는 올라갑니다.',
                highlight: 'RGB: 8 Epochs / GRAY: 15 Epochs',
              },
            ]}
            terms={[
              {
                term: 'Flatten',
                meaning: '2D/3D 특징맵을 완전연결층(Dense)에 입력할 수 있도록 1차원 긴 숫자 배열로 일렬로 펴주는 층입니다.',
              },
              {
                term: 'Sigmoid 출력층',
                meaning: '최종 결과를 0과 1 사이의 확률값으로 변환합니다. 0.5 미만이면 0(Fire), 0.5 이상이면 1(Non Fire)로 분류합니다.',
              },
              {
                term: 'Epoch (에포크)',
                meaning: '전체 훈련 데이터(324장)를 처음부터 끝까지 1회 모두 학습하는 주기입니다. 너무 적으면 학습 부족, 너무 많으면 과적합이 생길 수 있습니다.',
              },
            ]}
            callout="아래 9층 블록을 하나씩 클릭해 크기 변화를 확인하고, Epoch 슬라이더로 RGB와 Grayscale 수렴 차이를 비교하세요."
          />
          {/* Interactive 9-Layer Architecture Explorer */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  교과서 CNN 모델 구조 탐색 (model.summary(), p.209)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  각 층 블록을 클릭하면 출력 텐서 크기와 역할을 바로 확인할 수 있습니다. (총 파라미터 18,898,209개)
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-xs font-bold text-slate-700">
                loss: binary_crossentropy · Adam
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
              {TEXTBOOK_CNN_LAYERS.map((layer) => {
                const active = layer.id === selectedLayerId;
                const typeBg =
                  layer.type === 'Conv2D'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : layer.type === 'MaxPool2D'
                    ? 'bg-sky-50 border-sky-300 text-sky-900'
                    : layer.type === 'Flatten'
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-indigo-50 border-indigo-300 text-indigo-900';

                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setSelectedLayerId(layer.id)}
                    className={`px-3 py-2.5 rounded-xl border text-left shrink-0 min-w-[116px] transition-all cursor-pointer ${typeBg} ${
                      active ? 'ring-2 ring-slate-900 scale-[1.02]' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{layer.name}</div>
                    <div className="text-[10px] font-mono opacity-80 mt-0.5">{layer.outputShape}</div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900">{selectedLayer.name}</span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-semibold text-slate-600">
                    {selectedLayer.role}
                  </span>
                  {selectedLayer.activation && (
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-mono font-bold">
                      {selectedLayer.activation}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5">{selectedLayer.detail}</p>
              </div>
              <div className="text-right shrink-0 font-mono text-xs bg-white rounded-lg border border-slate-200 px-3 py-2">
                <div className="text-slate-400">파라미터 수</div>
                <div className="text-sm font-extrabold text-slate-900">{selectedLayer.params}</div>
              </div>
            </div>
          </div>

          {/* Interactive Epoch Learning Curve */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  학습 곡선(Loss · Accuracy) & Epoch 탐색기 (p.211, p.216)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  슬라이더를 움직여 RGB 모델(8 Epoch)과 Grayscale 모델(15 Epoch)의 학습 속도 차이를 비교하세요.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold">
                  Epoch {epochCursor} / 15
                </span>
                <span className="text-slate-600">
                  batch_size=9 · steps_per_epoch=36 (324장)
                </span>
              </div>
            </div>

            <div className="px-1">
              <input
                type="range"
                min={1}
                max={15}
                value={epochCursor}
                onChange={(e) => setEpochCursor(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <svg viewBox="0 0 520 220" className="w-full h-auto">
                  {[0, 0.25, 0.5, 0.75, 1.0].map((v) => {
                    const y = 185 - v * 155;
                    return (
                      <g key={v}>
                        <line x1={42} y1={y} x2={500} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <text x={36} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                          {v.toFixed(2)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical cursor line */}
                  {(() => {
                    const cx = 42 + ((epochCursor - 1) / 14) * 458;
                    return (
                      <line x1={cx} y1={22} x2={cx} y2={185} stroke="#0f172a" strokeDasharray="4 3" />
                    );
                  })()}

                  {/* RGB Accuracy line */}
                  <polyline
                    fill="none"
                    stroke="#059669"
                    strokeWidth={2.5}
                    points={TRAINING_EPOCHS.map(
                      (e, i) => `${42 + (i / 14) * 458},${185 - e.rgbAcc * 155}`
                    ).join(' ')}
                  />
                  {/* Gray Accuracy line */}
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth={2.2}
                    strokeDasharray="5 3"
                    points={TRAINING_EPOCHS.map(
                      (e, i) => `${42 + (i / 14) * 458},${185 - e.grayAcc * 155}`
                    ).join(' ')}
                  />
                  {/* RGB Loss line */}
                  <polyline
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth={2}
                    points={TRAINING_EPOCHS.map(
                      (e, i) => `${42 + (i / 14) * 458},${185 - Math.min(1, e.rgbLoss) * 155}`
                    ).join(' ')}
                  />

                  {[1, 4, 8, 12, 15].map((ep) => {
                    const x = 42 + ((ep - 1) / 14) * 458;
                    return (
                      <text key={ep} x={x} y={204} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                        Ep {ep}
                      </text>
                    );
                  })}
                </svg>

                <div className="flex flex-wrap gap-4 justify-center text-[11px] font-semibold mt-1">
                  <span className="text-emerald-700">━ RGB 정확도 (Accuracy)</span>
                  <span className="text-indigo-700">┅ Grayscale 정확도</span>
                  <span className="text-rose-600">━ RGB 손실 (Loss)</span>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-2.5">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                  <div className="text-[11px] font-bold text-emerald-800">
                    RGB 모델 (Epoch {epochCursor})
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-sm font-bold text-slate-900">
                    <span>Acc: {(activeEpochLog.rgbAcc * 100).toFixed(1)}%</span>
                    <span className="text-rose-600">Loss: {activeEpochLog.rgbLoss.toFixed(4)}</span>
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
                  <div className="text-[11px] font-bold text-indigo-800">
                    Grayscale 모델 (Epoch {epochCursor})
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-sm font-bold text-slate-900">
                    <span>Acc: {(activeEpochLog.grayAcc * 100).toFixed(1)}%</span>
                    <span className="text-rose-600">Loss: {activeEpochLog.grayLoss.toFixed(3)}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-200">
                  💡 Grayscale은 색상 정보가 줄어 8 Epoch에서는 RGB보다 정확도가 낮지만,{' '}
                  <strong>epochs=15</strong>까지 늘리면 98.8%까지 충분히 수렴합니다!
                </p>
              </div>
            </div>
          </div>

          <CodePanel
            title="CNN 컴파일 및 학습 실행 (p.209–210)"
            accent="emerald"
            lines={[
              { code: "model.compile(loss='binary_crossentropy', optimizer='adam', metrics=['accuracy'])", tip: '산불/비산불 2개 클래스 이진 분류이므로 손실 함수로 binary_crossentropy를 사용합니다.' },
              { code: "train_generator = train_datagen.flow_from_directory(path, target_size=(400,400), batch_size=9, class_mode='binary', seed=3)", tip: '324장을 9장씩 묶어(총 36스텝) 이진 분류용 배치로 공급합니다.' },
              { code: 'history = model.fit(train_generator, steps_per_epoch=36, epochs=8, verbose=1)', tip: '전체 데이터셋을 8회 반복(Epoch) 학습하며 손실과 정확도를 기록합니다.' },
            ]}
          />

          <QuickCheck
            accent="emerald"
            question="산불(0) vs 비산불(1) 2가지로 분류하는 이진 분류 CNN의 출력층 활성화 함수와 손실 함수 조합은?"
            options={[
              'ReLU + Mean Squared Error',
              'Sigmoid + binary_crossentropy',
              'Softmax + R2 Score',
              'Linear + dropna',
            ]}
            correctIndex={1}
            explanation="이진 분류에서는 출력값을 0~1 사이 확률로 만드는 Sigmoid 활성화 함수와 binary_crossentropy 손실 함수를 사용합니다."
            selectedIndex={progress.quizAnswers['iv3-q4']}
            onSelect={(i) => updateQuiz('iv3-q4', i)}
          />
        </>
      )}

      {/* STEP 5: New Image Test & Data Bias Resolution Lab (p.212–216) */}
      {activeStepIdx === 4 && (
        <>
          <CoreConceptBoard
            accent="emerald"
            heading="심화 학습: 데이터 편향성(Data Bias)은 왜 생기고 어떻게 해결할까?"
            subtitle="교과서 p.212–216 — 높은 훈련 정확도(99%)를 기록한 모델도 실전에서 치명적 오분류를 낼 수 있습니다."
            cards={[
              {
                tag: '교과서 사례 (p.214)',
                title: '2016년 자율주행 차량 사망 사고',
                summary:
                  '자율주행 AI가 밝은 하늘을 배경으로 한 흰색 대형 트럭 측면을 하늘로 착각해 제동하지 못한 사고입니다. 특정 색상·배경에 치우친 데이터 편향의 대표 사례입니다.',
                highlight: '높은 학습 정확도 ≠ 실전 안전성',
              },
              {
                tag: '문제 발견 (test3.jpg)',
                title: '빨간 건물을 산불로 오분류!',
                summary:
                  '산불 학습 이미지에 붉은·주황색 불꽃이 압도적으로 많아, RGB 모델이 형태보다 "붉은색 픽셀"에 과도하게 의존해 빨간 외벽 건물까지 산불([0.])로 착각합니다.',
                highlight: '원인: RGB 색상 채널 편향',
              },
              {
                tag: '해결 전략 (p.215–216)',
                title: 'BGR2GRAY 회색조 + epochs=15',
                summary:
                  '이미지를 회색조(1채널)로 바꿔 색상 의존도를 제거하고, 에포크를 15로 늘려 불꽃의 일렁이는 질감·연기 형태를 학습시키면 빨간 건물을 비산불([1.])로 정상 판별합니다.',
                highlight: '근본 보완: 빨간 건물·노을 등 반례 데이터 추가',
              },
            ]}
            callout="아래 실험실에서 빨간 건물을 선택한 뒤 RGB 모델 → Grayscale 모델로 전환해 오분류가 해결되는 순간을 확인해 보세요!"
          />
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  심화 실험실: 빨간 건물 오분류와 데이터 편향성(Bias) 해결 (p.212–216)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  <strong>빨간색 건물(test3.jpg)</strong>을 선택한 상태에서 아래 모델 스위치를{' '}
                  <strong>RGB → Grayscale</strong>로 전환해 보세요!
                </p>
              </div>

              {/* Model Switcher */}
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setModelType('rgb')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    modelType === 'rgb'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  RGB 모델 (epochs=8)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModelType('gray');
                    if (testSampleId === 'red-building') setTestedBiasFix(true);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    modelType === 'gray'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Grayscale 모델 (BGR2GRAY, epochs=15)
                </button>
              </div>
            </div>

            {/* Test Image Picker + Custom Upload */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {WILDFIRE_SAMPLES.filter((s) => s.id !== 'fire-2').map((s) => {
                const picked = testSampleId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setTestSampleId(s.id);
                      if (s.id === 'red-building' && modelType === 'gray') setTestedBiasFix(true);
                    }}
                    className={`rounded-xl border p-2 text-left transition-all cursor-pointer ${
                      picked
                        ? 'border-slate-900 ring-2 ring-slate-900/20 bg-slate-50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <img
                      src={s.src}
                      alt={s.title}
                      className="w-full h-24 object-cover rounded-lg mb-1.5"
                    />
                    <div className="text-xs font-bold text-slate-900 truncate">{s.title}</div>
                    <div className="text-[11px] text-slate-500">
                      실제 정답:{' '}
                      <strong className={s.trueLabel === 'Fire' ? 'text-rose-600' : 'text-emerald-700'}>
                        {s.trueLabel}
                      </strong>
                    </div>
                  </button>
                );
              })}

              {/* Upload Own Image Card */}
              <label className="rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-400 hover:bg-emerald-50/30 p-2 flex flex-col items-center justify-center text-center cursor-pointer transition-colors min-h-[140px]">
                <Upload className="w-5 h-5 text-emerald-600 mb-1.5" />
                <span className="text-xs font-bold text-slate-800">내 이미지 테스트</span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  붉은 사물·풍경 사진 업로드
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Prediction Result Panel */}
            {testSampleId !== 'custom' && selectedSample && (() => {
              const pred =
                modelType === 'rgb' ? selectedSample.rgbModelPred : selectedSample.grayModelPred;
              const isCorrect = pred.label === selectedSample.trueLabel;

              return (
                <div
                  className={`rounded-2xl border-2 p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-rose-300 bg-rose-50/50'
                  }`}
                >
                  <div className="md:col-span-4">
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                      <img
                        src={selectedSample.src}
                        alt={selectedSample.title}
                        className={`w-full h-48 object-cover transition-all duration-300 ${
                          modelType === 'gray' ? 'grayscale' : ''
                        }`}
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 text-white text-[11px] font-mono">
                        모델 입력: {modelType === 'rgb' ? 'RGB 3채널' : 'GRAY 1채널'}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                          isCorrect
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        {isCorrect ? '정상 분류 성공' : '편향성으로 인한 오분류!'}
                      </span>
                      <span className="font-mono text-xs text-slate-600">
                        출력값: <strong>[{pred.label === 'Fire' ? '0.' : '1.'}] {pred.label} Image</strong> (sigmoid={pred.rawScore})
                      </span>
                    </div>

                    {/* Fire vs Non-Fire Probability Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-rose-700">산불(Fire) 확률: {pred.fireProb}%</span>
                        <span className="text-emerald-700">
                          비산불(Non Fire) 확률: {100 - pred.fireProb}%
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-emerald-200 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 transition-all duration-300"
                          style={{ width: `${pred.fireProb}%` }}
                        />
                      </div>
                    </div>

                    <p className="text-sm text-slate-800 leading-relaxed bg-white/80 rounded-xl p-3.5 border border-slate-200/80">
                      {pred.reason}
                    </p>

                    {!isCorrect && (
                      <button
                        type="button"
                        onClick={() => {
                          setModelType('gray');
                          setTestedBiasFix(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Grayscale 모델(BGR2GRAY)로 전환해 편향성 해결 확인하기 →
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Custom Uploaded Image Live Analysis */}
            {testSampleId === 'custom' && customUpload && (
              <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/30 p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-4">
                  <img
                    src={customUpload.url}
                    alt={customUpload.name}
                    className={`w-full h-48 object-cover rounded-xl border border-slate-200 ${
                      modelType === 'gray' ? 'grayscale' : ''
                    }`}
                  />
                </div>
                <div className="md:col-span-8 space-y-3">
                  <div className="text-sm font-bold text-slate-900">
                    업로드 이미지 분석: <span className="font-mono text-indigo-700">{customUpload.name}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-slate-500">붉은·주황 픽셀 비율</div>
                      <div className="text-xl font-extrabold font-mono text-rose-600 mt-0.5">
                        {customUpload.redRatio}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-slate-500">밝기·질감 대비 지수</div>
                      <div className="text-xl font-extrabold font-mono text-slate-900 mt-0.5">
                        {customUpload.contrastScore} / 100
                      </div>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 bg-white rounded-xl p-3 border border-slate-200">
                    현재 선택된 <strong>{modelType === 'rgb' ? 'RGB 모델' : 'Grayscale 모델'}</strong>의 시뮬레이션 산불
                    판정 확률은{' '}
                    <strong className="font-mono text-rose-600">
                      {modelType === 'rgb' ? customUpload.rgbFireProb : customUpload.grayFireProb}%
                    </strong>
                    입니다. 붉은 색상이 많은 비화재 사진일수록 RGB 모델에서 오분류 위험이 커집니다!
                  </p>
                </div>
              </div>
            )}
          </div>

          <CodePanel
            title="데이터 편향성 해결: BGR2GRAY 변환 & epochs=15 재학습 (p.215–216)"
            accent="emerald"
            lines={[
              { code: 'def read_img(img_path):', tip: '색상 편향을 줄이기 위해 전처리 함수를 회색조 버전으로 수정합니다.' },
              { code: '    img_arr = cv2.imread(img_path)', tip: '이미지를 읽어옵니다.' },
              { code: '    return cv2.cvtColor(img_arr, cv2.COLOR_BGR2GRAY)', tip: '핵심 수정! RGB 대신 회색조(1채널)로 변환해 붉은색 픽셀 편향을 제거합니다.' },
              { code: 'gray_history = gray_model.fit(train_generator, steps_per_epoch=36, epochs=15)', tip: '색상 정보가 줄어든 대신 에포크를 8 → 15로 늘려 형태·질감 특징을 충분히 학습시킵니다.' },
              { code: "classes = gray_model.predict(images3, batch_size=10)  # [1.] Non Fire Image", tip: '빨간색 건물(test3.jpg)을 이제 정상적으로 비산불([1.])로 분류합니다!' },
            ]}
          />

          <TeacherTip
            visible={teacherMode}
            questionPrompt="교과서 p.214 자율주행 사고 사례와 빨간 건물 산불 오분류의 공통점은 무엇이며, 실생활 AI에서 데이터 편향성을 줄이려면 어떻게 해야 할까요?"
            answerGuide="두 사례 모두 특정 시각적 특징(하얀 트럭과 하늘, 붉은 벽과 불꽃)에 모델이 과도하게 의존한 데이터 편향성 문제입니다. 전처리(회색조 변환)뿐 아니라 '빨간 건물·노을·단풍' 같은 다양한 비산불 이미지를 데이터셋에 보강하는 방법도 함께 토의해 보세요."
          />

          <QuickCheck
            accent="emerald"
            question="산불 분류 모델이 빨간색 건물을 산불로 오분류한 원인과 교과서에서 제시한 해결 방법으로 옳은 것은?"
            options={[
              '원인: 이미지 크기가 너무 작음 / 해결: 해상도를 4000×4000으로 키움',
              '원인: 붉은색 픽셀에 대한 데이터 편향성 / 해결: BGR2GRAY 회색조 변환 및 epochs=15 재학습',
              '원인: 결측치 존재 / 해결: df.dropna() 실행',
              '원인: 학습률 과다 / 해결: 선형 회귀로 알고리즘 교체',
            ]}
            correctIndex={1}
            explanation="붉은색 중심의 학습 편향 때문에 빨간 건물을 산불로 착각했으며, BGR2GRAY 회색조 변환으로 색상 의존을 낮추고 에포크를 15로 늘려 형태·질감 특징을 학습시켜 해결했습니다."
            selectedIndex={progress.quizAnswers['iv3-q5']}
            onSelect={(i) => updateQuiz('iv3-q5', i)}
          />
        </>
      )}

      {/* STEP 6: Interactive Unit Core Summary & Motion-Graphics Video */}
      {activeStepIdx === 5 && <UnitMotionSummary config={IV3_SUMMARY_CONFIG} />}

      {/* STEP 7: Project Summary & Rubric Report (p.217) */}
      {activeStepIdx === 6 && (
        <ProjectRubricReport
          projectTitle="IV-3. 비정형 데이터 인공지능 프로젝트 실제 2 ([분류] 산불 이미지 분류하기)"
          textbookPage="p.202–217"
          sdgLabel="SDGs 13번 기후 변화 대응"
          stages={IV3_RUBRIC_STAGES}
          progress={progress}
          experimentSummary={experimentSummary}
          onUpdateMeta={updateMeta}
          onUpdateRubric={updateRubric}
          onReset={resetProgress}
          accent="emerald"
        />
      )}
    </LabShell>
  );
};
