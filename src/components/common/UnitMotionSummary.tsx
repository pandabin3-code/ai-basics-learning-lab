import React, { useState, useRef } from 'react';
import {
  Film,
  Download,
  Play,
  Pause,
  RotateCcw,
  Layers,
  CheckCircle2,
  Sparkles,
  Brain,
  HelpCircle,
  Volume2,
} from 'lucide-react';

export interface VideoChapter {
  id: string;
  title: string;
  caption: string;
  startSec: number;
  endSec: number;
}

export interface MindmapNode {
  step: string;
  title: string;
  keyword: string;
  summary: string;
  codeSnippet: string;
  pitfall: string;
  page: string;
}

export interface FlashcardItem {
  id: string;
  tag: string;
  front: string;
  back: string;
}

export interface FillBlankItem {
  id: string;
  before: string;
  answer: string;
  after: string;
}

export interface UnitSummaryConfig {
  accent: 'indigo' | 'emerald';
  unitTitle: string;
  videoFile: string;
  videoDownloadName: string;
  durationLabel: string;
  chapters: VideoChapter[];
  mindmap: MindmapNode[];
  flashcards: FlashcardItem[];
  blanks: FillBlankItem[];
  distractorChips: string[];
}

export const UnitMotionSummary: React.FC<{ config: UnitSummaryConfig }> = ({ config }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Interactive Mindmap state
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);

  // Interactive Flashcards state
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // Interactive Fill-in-the-blank state
  const [selectedBlankId, setSelectedBlankId] = useState<string | null>(config.blanks[0]?.id ?? null);
  const [filledMap, setFilledMap] = useState<Record<string, string>>({});
  const [checkedBlanks, setCheckedBlanks] = useState(false);

  const isIndigo = config.accent === 'indigo';
  const videoSrc = `${import.meta.env.BASE_URL}videos/${config.videoFile}`;

  const activeChapter =
    config.chapters.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ||
    config.chapters[0];

  const handleTogglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
    } else {
      v.pause();
    }
  };

  const handleSeekChapter = (startSec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = startSec + 0.05;
    v.play();
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleMastered = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMasteredIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Build deterministic chip bank (answers + distractors sorted)
  const chipBank = React.useMemo(() => {
    const all = [...config.blanks.map((b) => b.answer), ...config.distractorChips];
    return Array.from(new Set(all)).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [config.blanks, config.distractorChips]);

  const handleChipPick = (chip: string) => {
    const targetId =
      selectedBlankId ||
      config.blanks.find((b) => !filledMap[b.id])?.id ||
      config.blanks[0]?.id;
    if (!targetId) return;
    const nextFilled = { ...filledMap, [targetId]: chip };
    setFilledMap(nextFilled);
    setCheckedBlanks(false);
    // Advance to next empty blank
    const nextEmpty = config.blanks.find((b) => !nextFilled[b.id]);
    setSelectedBlankId(nextEmpty ? nextEmpty.id : null);
  };

  const correctBlankCount = config.blanks.filter((b) => filledMap[b.id] === b.answer).length;
  const allBlanksFilled = config.blanks.every((b) => Boolean(filledMap[b.id]));

  const accentBadge = isIndigo
    ? 'bg-indigo-100 text-indigo-800'
    : 'bg-emerald-100 text-emerald-800';
  const accentBg = isIndigo ? 'bg-indigo-600' : 'bg-emerald-600';
  const accentBorder = isIndigo ? 'border-indigo-200' : 'border-emerald-200';
  const accentText = isIndigo ? 'text-indigo-700' : 'text-emerald-700';

  const activeNode = config.mindmap[activeNodeIdx] || config.mindmap[0];

  return (
    <div className="space-y-6">
      {/* 1. HD MOTION-GRAPHICS VIDEO CINEMA PLAYER */}
      <section className={`rounded-2xl border ${accentBorder} bg-white overflow-hidden shadow-xs`}>
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${accentBadge}`}>
                <Film className="w-3.5 h-3.5" />
                HD 모션그래픽 핵심 정리 영상 ({config.durationLabel})
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                <Volume2 className="w-3.5 h-3.5" />
                한국어 음성 해설 포함
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              {config.unitTitle} — 한눈에 보는 핵심 모션그래픽
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
              {[0.75, 1, 1.25, 1.5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSpeedChange(r)}
                  className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                    playbackRate === r
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {r}×
                </button>
              ))}
            </div>
            <a
              href={videoSrc}
              download={config.videoDownloadName}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              MP4 저장 (수업용)
            </a>
          </div>
        </div>

        {/* 16:9 Video Stage */}
        <div className="bg-slate-950 relative">
          <video
            ref={videoRef}
            src={videoSrc}
            controls
            playsInline
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            className="w-full aspect-video block max-h-[540px] mx-auto bg-slate-950"
          />
        </div>

        {/* Synced Caption Strip + Chapter Jump Buttons */}
        <div className="p-4 sm:p-5 bg-slate-50/70 space-y-3.5 border-t border-slate-200">
          <div className="rounded-xl bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <button
                type="button"
                onClick={handleTogglePlay}
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white cursor-pointer ${accentBg}`}
                aria-label={isPlaying ? '일시정지' : '재생'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-400">
                  현재 챕터 · {activeChapter.title}
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-100 leading-snug mt-0.5">
                  {activeChapter.caption}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {config.chapters.map((ch) => {
              const isCur = activeChapter.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSeekChapter(ch.startSec)}
                  className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    isCur
                      ? `${accentBg} border-transparent text-white shadow-xs`
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className={`text-[10px] font-mono font-bold ${isCur ? 'text-white/80' : 'text-slate-400'}`}>
                    {Math.floor(ch.startSec)}초 ~ {Math.floor(ch.endSec)}초
                  </div>
                  <div className="text-xs font-extrabold mt-0.5 line-clamp-2 leading-snug">
                    {ch.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE 5-STAGE PROCESS MINDMAP */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className={`w-4 h-4 ${accentText}`} />
              인터랙티브 핵심 흐름 맵 (단계 클릭 확인)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              각 단계 노드를 클릭하면 시험·실습에서 꼭 기억해야 할 핵심 코드와 주의점을 바로 확인할 수 있습니다.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {config.mindmap.map((node, idx) => {
            const active = idx === activeNodeIdx;
            return (
              <button
                key={node.step}
                type="button"
                onClick={() => setActiveNodeIdx(idx)}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  active
                    ? `${accentBg} border-transparent text-white shadow-xs scale-[1.02]`
                    : 'bg-slate-50/70 border-slate-200 hover:bg-white text-slate-800'
                }`}
              >
                <div className={`text-[11px] font-mono font-bold ${active ? 'text-white/80' : accentText}`}>
                  STEP {node.step} · {node.page}
                </div>
                <div className="text-xs sm:text-sm font-extrabold mt-1">{node.title}</div>
                <div className={`text-[11px] mt-1 truncate ${active ? 'text-white/90' : 'text-slate-500'}`}>
                  #{node.keyword}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${accentBadge}`}>
                STEP {activeNode.step} · {activeNode.page}
              </span>
              <span className="text-sm font-extrabold text-slate-900">{activeNode.title}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{activeNode.summary}</p>
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
              <strong>⚠️ 자주 헷갈리는 포인트:</strong> {activeNode.pitfall}
            </div>
          </div>
          <div className="lg:col-span-5 rounded-xl bg-slate-950 text-slate-100 p-3.5 font-mono text-xs flex flex-col justify-between">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-2">
              핵심 필수 코드
            </div>
            <pre className="whitespace-pre-wrap text-emerald-300 leading-relaxed">
              {activeNode.codeSnippet}
            </pre>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE FLASHCARDS (CLICK TO FLIP + MASTERY CHECK) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Brain className={`w-4 h-4 ${accentText}`} />
              핵심 개념 플립카드 (카드를 클릭해 정답 확인)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              스스로 답을 떠올려 본 뒤 카드를 뒤집어 확인하고, 완벽히 이해한 카드는 체크하세요.
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${accentBadge}`}>
            이해 완료: {masteredIds.length} / {config.flashcards.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {config.flashcards.map((card) => {
            const flipped = flippedIds.includes(card.id);
            const mastered = masteredIds.includes(card.id);
            return (
              <div
                key={card.id}
                onClick={() => toggleFlip(card.id)}
                className={`rounded-2xl border p-4 min-h-[156px] flex flex-col justify-between transition-all cursor-pointer select-none ${
                  flipped
                    ? isIndigo
                      ? 'bg-indigo-950 border-indigo-800 text-white'
                      : 'bg-emerald-950 border-emerald-800 text-white'
                    : mastered
                    ? 'bg-emerald-50/40 border-emerald-300 hover:border-emerald-400'
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      flipped
                        ? 'bg-white/15 text-white'
                        : accentBadge
                    }`}
                  >
                    {flipped ? '핵심 정답 · 원리' : card.tag}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => toggleMastered(card.id, e)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                      mastered
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : flipped
                        ? 'border-white/30 text-white/80 hover:bg-white/10'
                        : 'border-slate-300 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {mastered ? '완료' : '체크'}
                  </button>
                </div>

                <p
                  className={`text-xs sm:text-sm leading-relaxed my-2 ${
                    flipped ? 'font-medium text-slate-100' : 'font-extrabold text-slate-900'
                  }`}
                >
                  {flipped ? card.back : card.front}
                </p>

                <div className={`text-[11px] flex items-center gap-1 ${flipped ? 'text-white/60' : 'text-slate-400'}`}>
                  <HelpCircle className="w-3 h-3" />
                  {flipped ? '다시 클릭하면 질문으로 돌아갑니다' : '클릭해서 핵심 정답 확인'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 60-SECOND INTERACTIVE FILL-IN-THE-BLANK CORE SUMMARY */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${accentText}`} />
              핵심 키워드 빈칸 완성 (60초 셀프 정리)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              빈칸을 선택한 뒤 아래 키워드 칩을 눌러 단원의 핵심 요약 문장을 완성해 보세요.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFilledMap({});
                setCheckedBlanks(false);
                setSelectedBlankId(config.blanks[0]?.id ?? null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              초기화
            </button>
            <button
              type="button"
              disabled={!allBlanksFilled}
              onClick={() => setCheckedBlanks(true)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer ${accentBg}`}
            >
              정답 확인
            </button>
          </div>
        </div>

        {/* Sentences with Interactive Blanks */}
        <div className="space-y-2.5 bg-slate-50/70 rounded-xl border border-slate-200 p-4 text-xs sm:text-sm leading-loose">
          {config.blanks.map((b, idx) => {
            const val = filledMap[b.id];
            const isSelected = selectedBlankId === b.id;
            const isRight = checkedBlanks && val === b.answer;
            const isWrong = checkedBlanks && val && val !== b.answer;

            return (
              <div key={b.id} className="text-slate-800">
                <span className="font-mono text-xs font-bold text-slate-400 mr-1.5">{idx + 1}.</span>
                {b.before}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBlankId(b.id);
                    if (val) {
                      setFilledMap((prev) => {
                        const copy = { ...prev };
                        delete copy[b.id];
                        return copy;
                      });
                      setCheckedBlanks(false);
                    }
                  }}
                  className={`mx-1.5 inline-flex items-center px-2.5 py-0.5 rounded-lg font-mono text-xs font-extrabold border-2 transition-all cursor-pointer align-baseline ${
                    isRight
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : isWrong
                      ? 'bg-rose-100 border-rose-500 text-rose-900'
                      : isSelected
                      ? isIndigo
                        ? 'bg-indigo-100 border-indigo-600 text-indigo-900'
                        : 'bg-emerald-100 border-emerald-600 text-emerald-900'
                      : val
                      ? 'bg-white border-slate-400 text-slate-900'
                      : 'bg-white border-dashed border-slate-300 text-slate-400'
                  }`}
                >
                  {val || '   ?   '}
                </button>
                {b.after}
                {isWrong && (
                  <span className="ml-1.5 text-xs font-bold text-emerald-700">
                    (정답: {b.answer})
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Keyword Chip Bank */}
        <div className="flex flex-wrap gap-2">
          {chipBank.map((chip) => {
            const used = Object.values(filledMap).includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => handleChipPick(chip)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                  used
                    ? 'bg-slate-100 border-slate-200 text-slate-400'
                    : 'bg-white border-slate-300 hover:border-slate-900 text-slate-800 shadow-2xs'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {checkedBlanks && (
          <div
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-bold border ${
              correctBlankCount === config.blanks.length
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            {correctBlankCount === config.blanks.length
              ? `🎉 완벽합니다! ${config.blanks.length}개 핵심 키워드를 모두 정확히 채웠습니다!`
              : `결과: ${correctBlankCount} / ${config.blanks.length}개 정답! 틀린 빈칸의 정답을 확인하고 다시 도전해 보세요.`}
          </div>
        )}
      </section>
    </div>
  );
};
