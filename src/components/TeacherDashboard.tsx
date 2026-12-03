import React, { useState, useMemo } from 'react';
import {
  Download,
  CloudUpload,
  Copy,
  Check,
  Trash2,
  Users,
  BarChart3,
  AlertTriangle,
  Sparkles,
  Search,
  Link2,
  PlusCircle,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  X,
} from 'lucide-react';
import { UNIT_QUIZ_QUESTIONS } from '../data/unitQuizData';
import {
  QuizSubmission,
  buildSubmissionsCsv,
  downloadCsvFile,
  fetchSubmissionsFromSheet,
  DEFAULT_SPREADSHEET_URL,
  GOOGLE_APPS_SCRIPT_TEMPLATE,
  setSheetWebhookUrl,
} from '../utils/submissionStore';

interface TeacherDashboardProps {
  submissions: QuizSubmission[];
  sheetUrl: string;
  onUpdateSheetUrl: (url: string) => void;
  onLoadDemo: () => void;
  onImportSubmissions: (items: QuizSubmission[]) => void;
  onDeleteOne: (id: string) => void;
  onClearAll: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  submissions,
  sheetUrl,
  onUpdateSheetUrl,
  onLoadDemo,
  onImportSubmissions,
  onDeleteOne,
  onClearAll,
}) => {
  const [classFilter, setClassFilter] = useState<string>('전체');
  const [catFilter, setCatFilter] = useState<'전체' | 'iv-2' | 'iv-3' | 'all'>('전체');
  const [searchQuery, setSearchQuery] = useState('');

  const [showSheetSetup, setShowSheetSetup] = useState(false);
  const [sheetInput, setSheetInput] = useState(sheetUrl);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSyncFromSheet = async () => {
    if (!sheetUrl) return;
    setSyncLoading(true);
    setSyncMessage(null);
    const res = await fetchSubmissionsFromSheet(sheetUrl);
    setSyncLoading(false);
    if (res.ok) {
      onImportSubmissions(res.items);
      setSyncMessage(`구글 시트에서 총 ${res.items.length}건의 제출 기록을 동기화했습니다.`);
    } else {
      setSyncMessage(`동기화 실패: ${res.error || '웹 앱 배포 설정(모든 사용자)을 확인하세요.'}`);
    }
  };

  const classList = useMemo(() => {
    const set = new Set(submissions.map((s) => s.className || '미지정'));
    return ['전체', ...Array.from(set)];
  }, [submissions]);

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      const matchClass = classFilter === '전체' || (s.className || '미지정') === classFilter;
      const matchCat = catFilter === '전체' || s.category === catFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.studentName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        (s.className || '').toLowerCase().includes(q);
      return matchClass && matchCat && matchSearch;
    });
  }, [submissions, classFilter, catFilter, searchQuery]);

  // Item-level analysis across filtered submissions
  const itemStats = useMemo(() => {
    return UNIT_QUIZ_QUESTIONS.map((q) => {
      let attempts = 0;
      let correct = 0;
      filtered.forEach((sub) => {
        if (sub.correctMap[q.id] !== undefined) {
          attempts++;
          if (sub.correctMap[q.id]) correct++;
        }
      });
      const rate = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
      return { ...q, attempts, correct, rate };
    });
  }, [filtered]);

  const weakestItem = useMemo(() => {
    const attempted = itemStats.filter((i) => i.attempts > 0 && i.rate !== null);
    if (attempted.length === 0) return null;
    return attempted.reduce((min, cur) => ((cur.rate ?? 100) < (min.rate ?? 100) ? cur : min));
  }, [itemStats]);

  const avgAccuracy = useMemo(() => {
    if (filtered.length === 0) return 0;
    return Math.round(filtered.reduce((acc, s) => acc + s.accuracy, 0) / filtered.length);
  }, [filtered]);

  const handleExportCsv = () => {
    const csv = buildSubmissionsCsv(filtered);
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`인공지능기초_단원평가_취합_${dateStamp}.csv`, csv);
  };

  const handleSaveSheetUrl = () => {
    setSheetWebhookUrl(sheetInput);
    onUpdateSheetUrl(sheetInput.trim());
  };

  const studentShareUrl = useMemo(() => {
    if (!sheetUrl) return '';
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?tab=quiz&sheet=${encodeURIComponent(sheetUrl)}`;
  }, [sheetUrl]);

  const handleCopyShareLink = async () => {
    if (!studentShareUrl) return;
    try {
      await navigator.clipboard.writeText(studentShareUrl);
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleMergeImport = () => {
    try {
      const parsed = JSON.parse(importText.trim());
      const items: QuizSubmission[] = Array.isArray(parsed) ? parsed : [parsed];
      const valid = items.filter((item) => item && item.id && item.studentName && item.correctMap);
      if (valid.length === 0) {
        setImportFeedback('유효한 제출 데이터(JSON) 형식이 아닙니다.');
        return;
      }
      onImportSubmissions(valid);
      setImportFeedback(`${valid.length}건의 학생 제출 결과를 성공적으로 합쳤습니다!`);
      setImportText('');
    } catch {
      setImportFeedback('JSON 형식을 확인해 주세요. (학생이 복사한 제출 코드를 그대로 붙여넣으세요)');
    }
  };

  const selectedQuestion = itemStats.find((i) => i.id === selectedQuestionId);

  return (
    <div className="space-y-6">
      {/* Top Action Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              교사 데이터 취합 대시보드
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              학생들의 단원 정리 문제 결과를 한곳에 취합해 문항별 오답률을 분석하고 엑셀(CSV)로 내려받을 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-800 text-xs font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              데모 학급(6명) 불러오기
            </button>
            <button
              type="button"
              onClick={() => setShowImportModal((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              제출 코드 합치기
            </button>
            <button
              type="button"
              onClick={() => setShowSheetSetup((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                sheetUrl
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <CloudUpload className="w-3.5 h-3.5" />
              {sheetUrl ? '구글 시트 연동됨' : '구글 시트 원격 자동 취합 설정'}
            </button>
            {sheetUrl && (
              <button
                type="button"
                disabled={syncLoading}
                onClick={handleSyncFromSheet}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`} />
                시트에서 불러오기
              </button>
            )}
            {DEFAULT_SPREADSHEET_URL && (
              <a
                href={DEFAULT_SPREADSHEET_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
              >
                구글 시트 열기
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              엑셀(CSV) 일괄 다운로드 ({filtered.length}명)
            </button>
          </div>
        </div>

        {syncMessage && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-900">
            {syncMessage}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-600" />
              취합된 제출 수
            </div>
            <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {filtered.length}명
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">전체 저장 {submissions.length}건</div>
          </div>

          <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-4">
            <div className="text-xs font-semibold text-indigo-700">학급 평균 정답률</div>
            <div className="text-2xl font-extrabold font-mono text-indigo-800 mt-1">
              {filtered.length > 0 ? `${avgAccuracy}%` : '—'}
            </div>
            <div className="text-[11px] text-indigo-600/80 mt-0.5">객관식 자동 채점 기준</div>
          </div>

          <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-4">
            <div className="text-xs font-semibold text-rose-700 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              최다 오답 취약 문항
            </div>
            <div className="text-lg font-extrabold text-rose-800 mt-1 truncate">
              {weakestItem ? `${weakestItem.id} (${weakestItem.rate}%)` : '—'}
            </div>
            <div className="text-[11px] text-rose-700/80 truncate mt-0.5">
              {weakestItem ? weakestItem.topic : '제출 데이터 없음'}
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
            <div className="text-xs font-semibold text-emerald-800">원격 시트 자동 취합</div>
            <div className="text-base font-extrabold text-emerald-900 mt-1.5">
              {sheetUrl ? '🟢 연결 완료' : '⚪ 로컬 모드'}
            </div>
            <div className="text-[11px] text-emerald-700/80 mt-0.5">
              {sheetUrl ? '학생 제출 시 시트에 즉시 기록' : 'CSV 다운로드·코드 합치기 가능'}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Google Sheets Remote Aggregation Wizard */}
      {showSheetSetup && (
        <div className="rounded-2xl border-2 border-emerald-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <CloudUpload className="w-4 h-4 text-emerald-600" />
                실제 교실 원격 자동 취합 — Google Sheets 3단계 연결
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                학생 30명이 각자 크롬북·태블릿에서 제출하면 선생님 구글 스프레드시트에 실시간으로 한 줄씩 쌓입니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSheetSetup(false)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 space-y-2.5 text-xs text-slate-700">
              <div className="font-bold text-slate-900">1단계: 구글 스프레드시트 Apps Script 코드 복사</div>
              <p className="text-slate-600">
                새 Google Sheets → 상단 <strong>확장 프로그램 &gt; Apps Script</strong> → 아래 코드를 붙여넣고{' '}
                <strong>배포 &gt; 새 배포 &gt; 웹 앱 (액세스: 모든 사용자)</strong>으로 배포하세요.
              </p>
              <div className="relative rounded-xl bg-slate-950 text-slate-100 p-3 font-mono text-[11px] max-h-48 overflow-auto">
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="sticky top-0 float-right inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                >
                  {copiedScript ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedScript ? '복사됨' : '스크립트 복사'}
                </button>
                <pre className="whitespace-pre">{GOOGLE_APPS_SCRIPT_TEMPLATE}</pre>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="text-xs font-bold text-slate-900">
                2단계: 배포된 웹 앱 URL 입력 및 저장
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={sheetInput}
                  onChange={(e) => setSheetInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleSaveSheetUrl}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  연결 저장
                </button>
              </div>

              {sheetUrl && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-2">
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5" />
                    3단계: 학생 배포용 전용 링크 (구글 클래스룸에 공유!)
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    학생이 이 링크로 접속하면 시트 주소가 자동 설정되어 별도 입력 없이 제출 즉시 선생님 시트로 전송됩니다.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={studentShareUrl}
                      className="flex-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-mono text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {copiedShareLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedShareLink ? '복사됨' : '링크 복사'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Collapsible JSON/Submission Code Merge Box */}
      {showImportModal && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              다른 기기 학생 제출 코드(JSON) 합치기
            </h3>
            <button
              type="button"
              onClick={() => setShowImportModal(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              닫기
            </button>
          </div>
          <p className="text-xs text-slate-600">
            구글 시트 없이 패들릿·클래스룸 댓글로 학생들의 [결과 코드]를 받았다면 아래에 붙여넣어 한 번에 취합할 수 있습니다.
          </p>
          <textarea
            rows={3}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='{"id":"sub-...","studentId":"20315","studentName":"김인공",...}'
            className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs focus:outline-none focus:border-indigo-400"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-indigo-800">{importFeedback || ''}</span>
            <button
              type="button"
              onClick={handleMergeImport}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              데이터 합치기
            </button>
          </div>
        </div>
      )}

      {/* Item-Level Correctness Analysis Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">문항별 정답률 분석 (수업 보충 진단)</h3>
            <p className="text-xs text-slate-500">
              정답률이 낮은 문항(빨강·주황)을 클릭하면 해당 문항과 해설을 바로 띄워 수업 피드백에 활용할 수 있습니다.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="text-emerald-700">● 80% 이상 (우수)</span>
            <span className="text-amber-600">● 60~79% (보통)</span>
            <span className="text-rose-600">● 60% 미만 (재설명 권장)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {itemStats.map((item) => {
            const barColor =
              item.rate === null
                ? 'bg-slate-200'
                : item.rate >= 80
                ? 'bg-emerald-500'
                : item.rate >= 60
                ? 'bg-amber-500'
                : 'bg-rose-500';
            const isSelected = selectedQuestionId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedQuestionId(isSelected ? null : item.id)}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono font-bold text-[10px] shrink-0 ${
                        item.unit === 'IV-2'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.id}
                    </span>
                    <span className="font-bold text-slate-800 truncate">{item.topic}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-700 shrink-0">
                    {item.rate !== null ? `${item.rate}% (${item.correct}/${item.attempts})` : '미응시'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${item.rate ?? 0}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {selectedQuestion && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-xs sm:text-sm space-y-1.5">
            <div className="font-extrabold text-indigo-900">
              [{selectedQuestion.id} · {selectedQuestion.topic}] {selectedQuestion.question}
            </div>
            <div className="text-emerald-800 font-semibold">
              정답: {selectedQuestion.correctIndex + 1}번 — {selectedQuestion.options[selectedQuestion.correctIndex]}
            </div>
            <div className="text-slate-700">해설: {selectedQuestion.explanation}</div>
          </div>
        )}
      </div>

      {/* Aggregated Student Submissions Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="p-4 sm:px-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">학생별 제출 현황 및 서술형 답안</h3>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white"
            >
              {classList.map((c) => (
                <option key={c} value={c}>
                  학급: {c}
                </option>
              ))}
            </select>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as '전체' | 'iv-2' | 'iv-3' | 'all')}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white"
            >
              <option value="전체">평가: 전체</option>
              <option value="iv-2">IV-2 정형</option>
              <option value="iv-3">IV-3 비정형</option>
              <option value="all">통합 평가</option>
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="학번·이름 검색"
                className="pl-7 pr-2.5 py-1.5 rounded-lg border border-slate-200 text-xs w-36 focus:outline-none focus:border-indigo-400"
              />
            </div>
            {submissions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('취합된 모든 제출 기록을 삭제할까요?')) onClearAll();
                }}
                className="text-xs text-slate-400 hover:text-rose-600 font-semibold px-2 py-1 cursor-pointer"
              >
                전체 삭제
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-500">아직 취합된 제출 데이터가 없습니다.</p>
            <p className="text-xs text-slate-400">
              상단 <strong>단원 정리 문제 풀기</strong> 탭에서 직접 제출해 보거나,{' '}
              <strong>데모 학급(6명) 불러오기</strong>로 취합 화면을 바로 체험해 보세요.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5">학급 / 학번 / 이름</th>
                  <th className="px-3.5 py-2.5">범위</th>
                  <th className="px-3.5 py-2.5">점수 (정답률)</th>
                  <th className="px-3.5 py-2.5">오답 문항</th>
                  <th className="px-3.5 py-2.5 min-w-[260px]">서술형 핵심 답안</th>
                  <th className="px-3.5 py-2.5 w-12 text-center">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => {
                  const wrongIds = Object.entries(s.correctMap)
                    .filter(([, ok]) => !ok)
                    .map(([id]) => id);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-3.5 py-3">
                        <div className="font-bold text-slate-900">
                          {s.studentId} {s.studentName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {s.className || '미지정'} · {new Date(s.submittedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="px-3.5 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {s.category === 'iv-2' ? 'IV-2' : s.category === 'iv-3' ? 'IV-3' : '통합'}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 font-mono">
                        <span
                          className={`font-extrabold ${
                            s.accuracy >= 80
                              ? 'text-emerald-700'
                              : s.accuracy >= 60
                              ? 'text-amber-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {s.score}/{s.total} ({s.accuracy}%)
                        </span>
                      </td>
                      <td className="px-3.5 py-3">
                        {wrongIds.length === 0 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 만점
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {wrongIds.map((id) => (
                              <span
                                key={id}
                                className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-mono text-[10px] font-bold"
                              >
                                {id}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-slate-700 space-y-1">
                        {s.shortAnswers['SA-IV2'] && (
                          <p className="leading-snug">
                            <strong className="text-indigo-700">[IV-2]</strong> {s.shortAnswers['SA-IV2']}
                          </p>
                        )}
                        {s.shortAnswers['SA-IV3'] && (
                          <p className="leading-snug">
                            <strong className="text-emerald-700">[IV-3]</strong> {s.shortAnswers['SA-IV3']}
                          </p>
                        )}
                        {!s.shortAnswers['SA-IV2'] && !s.shortAnswers['SA-IV3'] && (
                          <span className="text-slate-400">(미작성)</span>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => onDeleteOne(s.id)}
                          title="이 기록 삭제"
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
