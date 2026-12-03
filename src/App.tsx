import React, { useState } from 'react';
import {
  Sparkles,
  Home,
  BarChart3,
  Flame,
  GraduationCap,
  Presentation,
  BookOpen,
  BookMarked,
  ClipboardCheck,
  ExternalLink,
} from 'lucide-react';
import { HomeHub } from './components/HomeHub';
import { LifeExpectancyLab } from './components/LifeExpectancyLab';
import { WildfireLab } from './components/WildfireLab';
import { UnitQuizPage } from './components/UnitQuizPage';
import { GlossaryModal } from './components/common/GlossaryModal';
import { useProjectProgress } from './hooks/useLabState';
import { getEbookUrl } from './data/curriculum';

type Route = 'home' | 'iv-2' | 'iv-3' | 'quiz';

export function App() {
  const [route, setRoute] = useState<Route>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'quiz') return 'quiz';
    } catch {
      // ignore
    }
    return 'home';
  });
  const [teacherMode, setTeacherMode] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const iv2Progress = useProjectProgress('ai-lab-iv2-v1');
  const iv3Progress = useProjectProgress('ai-lab-iv3-v1');

  const handleNavigate = (next: Route) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen flex flex-col bg-slate-50 ${presentationMode ? 'presentation-mode' : ''}`}>
      {/* Clean Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
          >
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs group-hover:bg-indigo-600 transition-colors">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-extrabold text-slate-900">인공지능 기초 학습실</div>
              <div className="text-[10px] font-medium text-slate-400 hidden sm:block">
                씨마스 2022 개정 · 인터랙티브 프로젝트 랩
              </div>
            </div>
          </button>

          {/* Center Route Switcher */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                route === 'home'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              전체 목차
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('iv-2')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                route === 'iv-2'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-indigo-700'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              IV-2 기대 수명 예측
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('iv-3')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                route === 'iv-3'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              IV-3 산불 이미지 분류
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('quiz')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                route === 'quiz'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              단원 평가·취합
            </button>
          </nav>

          {/* Right Teacher, Glossary & Projector Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              title="핵심 개념 및 교과서 용어 사전 열기"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              <BookMarked className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">핵심 용어</span>
            </button>
            <button
              type="button"
              onClick={() => setPresentationMode((v) => !v)}
              title="교실 대형 화면용 발표 모드 전환"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                presentationMode
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">발표 모드</span>
            </button>
            <button
              type="button"
              onClick={() => setTeacherMode((v) => !v)}
              title="교사용 핵심 발문 및 예시 답안 가이드 표시"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                teacherMode
                  ? 'bg-amber-400 border-amber-500 text-amber-950'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">교사 가이드</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Route Bar */}
        <div className="md:hidden border-t border-slate-100 px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
              route === 'home' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            전체 목차
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('iv-2')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
              route === 'iv-2' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            IV-2 기대 수명 예측
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('iv-3')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
              route === 'iv-3' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            IV-3 산불 이미지 분류
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('quiz')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
              route === 'quiz' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            단원 평가·취합
          </button>
        </div>
      </header>

      {/* Main Page Content */}
      <div className="flex-1">
        {route === 'home' && (
          <HomeHub
            onNavigate={(r) => handleNavigate(r)}
            onOpenQuiz={() => handleNavigate('quiz')}
            onOpenGlossary={() => setGlossaryOpen(true)}
            iv2CompletedCount={iv2Progress.progress.completedSteps.length}
            iv2TotalSteps={7}
            iv3CompletedCount={iv3Progress.progress.completedSteps.length}
            iv3TotalSteps={7}
            teacherMode={teacherMode}
          />
        )}
        {route === 'iv-2' && (
          <LifeExpectancyLab
            teacherMode={teacherMode}
            presentationMode={presentationMode}
            progressHook={iv2Progress}
          />
        )}
        {route === 'iv-3' && (
          <WildfireLab
            teacherMode={teacherMode}
            presentationMode={presentationMode}
            progressHook={iv3Progress}
          />
        )}
        {route === 'quiz' && (
          <UnitQuizPage
            teacherMode={teacherMode}
            defaultStudentId={iv2Progress.progress.studentId || iv3Progress.progress.studentId}
            defaultStudentName={iv2Progress.progress.studentName || iv3Progress.progress.studentName}
          />
        )}
      </div>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <strong>인공지능 기초 학습실</strong> · 씨마스(CMASS) 2022 개정 교육과정 고등학교 『인공지능 기초』 연계
          </div>
          <a
            href={getEbookUrl(1)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-slate-900 font-medium"
          >
            <BookOpen className="w-3.5 h-3.5" />
            씨마스 전자교과서 바로가기
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </footer>
      <GlossaryModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}

export default App;
