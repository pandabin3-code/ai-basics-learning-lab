import React, { useState, useMemo, useEffect } from 'react';
import {
  ClipboardCheck,
  BarChart3,
  CheckCircle2,
  XCircle,
  Send,
  RotateCcw,
  Copy,
  Check,
  CloudUpload,
  GraduationCap,
} from 'lucide-react';
import {
  QuizCategory,
  getQuestionsByCategory,
  getShortPromptsByCategory,
} from '../data/unitQuizData';
import {
  QuizSubmission,
  loadSubmissions,
  addSubmission,
  deleteSubmission,
  clearSubmissions,
  saveSubmissions,
  createDemoSubmissions,
  getSheetWebhookUrl,
  postSubmissionToSheet,
} from '../utils/submissionStore';
import { TeacherDashboard } from './TeacherDashboard';

interface UnitQuizPageProps {
  teacherMode: boolean;
  defaultStudentId?: string;
  defaultStudentName?: string;
}

export const UnitQuizPage: React.FC<UnitQuizPageProps> = ({
  teacherMode,
  defaultStudentId = '',
  defaultStudentName = '',
}) => {
  const [viewMode, setViewMode] = useState<'quiz' | 'dashboard'>('quiz');
  const [category, setCategory] = useState<QuizCategory>('all');

  // Student info
  const [className, setClassName] = useState('2학년 3반');
  const [studentId, setStudentId] = useState(defaultStudentId);
  const [studentName, setStudentName] = useState(defaultStudentName);

  // Answers
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [shortAnswers, setShortAnswers] = useState<Record<string, string>>({});
  const [submittedRecord, setSubmittedRecord] = useState<QuizSubmission | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Aggregated submissions & Google Sheet URL
  const [submissions, setSubmissions] = useState<QuizSubmission[]>(() => loadSubmissions());
  const [sheetUrl, setSheetUrl] = useState<string>(() => getSheetWebhookUrl());
  const [sheetSyncStatus, setSheetSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'failed'>('idle');

  useEffect(() => {
    if (defaultStudentId && !studentId) setStudentId(defaultStudentId);
    if (defaultStudentName && !studentName) setStudentName(defaultStudentName);
  }, [defaultStudentId, defaultStudentName, studentId, studentName]);

  const questions = useMemo(() => getQuestionsByCategory(category), [category]);
  const shortPrompts = useMemo(() => getShortPromptsByCategory(category), [category]);

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;

  const handleCategoryChange = (next: QuizCategory) => {
    setCategory(next);
    setSubmittedRecord(null);
    setValidationError(null);
    setSheetSyncStatus('idle');
  };

  const handleSubmit = async () => {
    if (!studentId.trim() || !studentName.trim()) {
      setValidationError('학번과 이름을 먼저 입력해 주세요. (교사 데이터 취합에 필요합니다)');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (answeredCount < questions.length) {
      setValidationError(
        `아직 풀지 않은 객관식 문항이 ${questions.length - answeredCount}개 있습니다. 모든 문항을 선택해 주세요.`
      );
      return;
    }

    setValidationError(null);

    const correctMap: Record<string, boolean> = {};
    let score = 0;
    questions.forEach((q) => {
      const ok = answers[q.id] === q.correctIndex;
      correctMap[q.id] = ok;
      if (ok) score++;
    });

    const record: QuizSubmission = {
      id: `sub-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      className: className.trim() || '미지정',
      studentId: studentId.trim(),
      studentName: studentName.trim(),
      category,
      score,
      total: questions.length,
      accuracy: Math.round((score / questions.length) * 100),
      answers: { ...answers },
      correctMap,
      shortAnswers: { ...shortAnswers },
      syncedToSheet: false,
    };

    // Save locally immediately for Teacher Dashboard
    let updated = addSubmission(record);
    setSubmissions(updated);
    setSubmittedRecord(record);

    // Optional remote sync to Teacher's Google Sheet
    if (sheetUrl) {
      setSheetSyncStatus('syncing');
      const res = await postSubmissionToSheet(sheetUrl, record);
      if (res.ok) {
        record.syncedToSheet = true;
        updated = updated.map((item) => (item.id === record.id ? { ...item, syncedToSheet: true } : item));
        saveSubmissions(updated);
        setSubmissions(updated);
        setSubmittedRecord({ ...record, syncedToSheet: true });
        setSheetSyncStatus('synced');
      } else {
        setSheetSyncStatus('failed');
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setShortAnswers({});
    setSubmittedRecord(null);
    setValidationError(null);
    setSheetSyncStatus('idle');
  };

  const handleCopySubmissionJson = async () => {
    if (!submittedRecord) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(submittedRecord));
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleLoadDemo = () => {
    const demos = createDemoSubmissions();
    const existingIds = new Set(submissions.map((s) => `${s.studentId}-${s.studentName}`));
    const fresh = demos.filter((d) => !existingIds.has(`${d.studentId}-${d.studentName}`));
    const merged = [...fresh, ...submissions];
    saveSubmissions(merged);
    setSubmissions(merged);
  };

  const handleImportMerge = (items: QuizSubmission[]) => {
    const existingIds = new Set(submissions.map((s) => s.id));
    const uniqueNew = items.filter((item) => !existingIds.has(item.id));
    const merged = [...uniqueNew, ...submissions];
    saveSubmissions(merged);
    setSubmissions(merged);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Page Header & Mode Switcher */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-1.5">
            수업 이해도 확인 & 결과 자동 취합
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            단원 정리 평가 및 교사 데이터 취합
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            학생이 단원 정리 문제를 풀고 제출하면 즉시 채점·해설이 제공되며, 교사 대시보드에서 전체 결과를 한 번에 취합·엑셀 다운로드할 수 있습니다.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('quiz')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'quiz'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            단원 정리 문제 풀기
          </button>
          <button
            type="button"
            onClick={() => setViewMode('dashboard')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'dashboard'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            교사 데이터 취합 ({submissions.length}명)
          </button>
        </div>
      </div>

      {/* VIEW 1: STUDENT UNIT QUIZ */}
      {viewMode === 'quiz' && (
        <div className="space-y-6">
          {/* Submitted Score Banner */}
          {submittedRecord && (
            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    채점 및 취합 제출 완료!
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-2">
                    {submittedRecord.studentId} {submittedRecord.studentName} 학생의 결과:{' '}
                    <span className="text-emerald-700 font-mono">
                      {submittedRecord.score} / {submittedRecord.total}문항 ({submittedRecord.accuracy}점)
                    </span>
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    {sheetSyncStatus === 'synced'
                      ? '✅ 교사 구글 스프레드시트와 로컬 대시보드에 모두 자동 저장되었습니다.'
                      : '✅ 이 브라우저의 교사 취합 대시보드에 저장되었습니다. (다른 기기에서 제출 시 아래 결과 코드를 복사해 전달하세요)'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySubmissionJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-bold cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? '결과 코드 복사됨' : '제출용 결과 코드 복사'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('dashboard')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    취합 대시보드 확인
                  </button>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    다시 풀기
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Student Info + Scope Selector */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { id: 'all', label: '통합 평가 (12+2문항)' },
                    { id: 'iv-2', label: 'IV-2 기대 수명 (6+1문항)' },
                    { id: 'iv-3', label: 'IV-3 산불 분류 (6+1문항)' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      category === tab.id
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {sheetUrl && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  <CloudUpload className="w-3.5 h-3.5" />
                  교사 구글 시트 자동 제출 연결됨
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">학급</label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="예: 2학년 3반"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  학번 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="예: 20315"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  이름 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="예: 김인공"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            {validationError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
                ⚠️ {validationError}
              </div>
            )}
          </div>

          {/* Multiple Choice Questions */}
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const picked = answers[q.id];
              const isSubmitted = Boolean(submittedRecord);
              const isCorrect = isSubmitted && picked === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border bg-white p-5 shadow-xs transition-all ${
                    isSubmitted
                      ? isCorrect
                        ? 'border-emerald-300'
                        : 'border-rose-300'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-xs font-extrabold ${
                          q.unit === 'IV-2'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {q.unit} · {q.id}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">{q.topic}</span>
                    </div>

                    {isSubmitted && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                          isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> 정답
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> 오답 (정답: {q.correctIndex + 1}번)
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug mb-3.5">
                    {idx + 1}. {q.question}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = picked === optIdx;
                      const right = optIdx === q.correctIndex;
                      let cls =
                        'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100';

                      if (!isSubmitted && selected) {
                        cls = 'border-indigo-500 bg-indigo-50 text-indigo-950 font-bold ring-1 ring-indigo-500';
                      } else if (isSubmitted) {
                        if (selected && right) {
                          cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                        } else if (selected && !right) {
                          cls = 'border-rose-400 bg-rose-50 text-rose-900 font-bold';
                        } else if (right) {
                          cls = 'border-emerald-300 bg-emerald-50/60 text-emerald-900 font-semibold';
                        } else {
                          cls = 'border-slate-100 bg-white text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border transition-all ${
                            isSubmitted ? 'cursor-default' : 'cursor-pointer'
                          } ${cls}`}
                        >
                          <span className="font-mono text-xs opacity-60 mr-2">{optIdx + 1})</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {(isSubmitted || teacherMode) && (
                    <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                      <strong className="text-slate-900 mr-1.5">
                        {teacherMode && !isSubmitted ? `[교사 정답: ${q.correctIndex + 1}번]` : '핵심 해설:'}
                      </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Short-Answer Reflection Questions */}
          <div className="space-y-4">
            {shortPrompts.map((sp) => (
              <div key={sp.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                      sp.unit === 'IV-2'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    서술형 · {sp.unit}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">{sp.prompt}</p>
                <textarea
                  rows={3}
                  disabled={Boolean(submittedRecord)}
                  value={shortAnswers[sp.id] || ''}
                  onChange={(e) =>
                    setShortAnswers((prev) => ({ ...prev, [sp.id]: e.target.value }))
                  }
                  placeholder={sp.placeholder}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:border-indigo-400 disabled:bg-slate-50"
                />
                {teacherMode && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                    <strong>채점 포인트:</strong> {sp.rubricHint}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Sticky Bottom Submit Bar */}
          {!submittedRecord && (
            <div className="sticky bottom-4 z-30 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm font-semibold text-slate-700">
                객관식 응답 진행:{' '}
                <span className="font-mono font-extrabold text-indigo-700">
                  {answeredCount} / {questions.length}문항
                </span>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold shadow-xs transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                채점 및 결과 제출하기
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: TEACHER AGGREGATION DASHBOARD */}
      {viewMode === 'dashboard' && (
        <TeacherDashboard
          submissions={submissions}
          sheetUrl={sheetUrl}
          onUpdateSheetUrl={(u) => setSheetUrl(u)}
          onLoadDemo={handleLoadDemo}
          onImportSubmissions={handleImportMerge}
          onDeleteOne={(id) => setSubmissions(deleteSubmission(id))}
          onClearAll={() => setSubmissions(clearSubmissions())}
        />
      )}
    </div>
  );
};
