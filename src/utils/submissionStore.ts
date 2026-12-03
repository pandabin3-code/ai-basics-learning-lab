import { QuizCategory, UNIT_QUIZ_QUESTIONS } from '../data/unitQuizData';

export interface QuizSubmission {
  id: string;
  submittedAt: string; // ISO string
  className: string; // 예: 2학년 3반
  studentId: string; // 예: 20315
  studentName: string; // 예: 김인공
  category: QuizCategory;
  score: number; // 맞힌 객관식 개수
  total: number; // 전체 객관식 개수
  accuracy: number; // 0~100
  answers: Record<string, number>; // Q1 -> chosen option index
  correctMap: Record<string, boolean>; // Q1 -> true/false
  shortAnswers: Record<string, string>; // SA-IV2 -> text
  syncedToSheet?: boolean;
}

const SUBMISSIONS_KEY = 'ai-lab-submissions-v1';
const SHEET_URL_KEY = 'ai-lab-sheet-webhook-v1';

// Built-in default Google Sheet & Apps Script Web App URLs
export const DEFAULT_SPREADSHEET_URL =
  'https://docs.google.com/spreadsheets/d/1HSqg5lJq6CUy_fdOpAxVN9ee4IJ4QyUNKkdy4j3u2kM/edit';
export const DEFAULT_SHEET_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbzKByB0MwYWiW7tS-0yHITlLphpZdF6lmpXEt9q9GC7JdVGysDThcKQDC9B0QCuaGQM5Q/exec';

export function loadSubmissions(): QuizSubmission[] {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSubmissions(list: QuizSubmission[]): void {
  try {
    localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function addSubmission(sub: QuizSubmission): QuizSubmission[] {
  const existing = loadSubmissions();
  const next = [sub, ...existing];
  saveSubmissions(next);
  return next;
}

export function deleteSubmission(id: string): QuizSubmission[] {
  const next = loadSubmissions().filter((s) => s.id !== id);
  saveSubmissions(next);
  return next;
}

export function clearSubmissions(): QuizSubmission[] {
  saveSubmissions([]);
  return [];
}

/**
 * Supports teacher sharing a URL like `https://site/?sheet=https://script.google.com/...`
 * so student Chromebooks automatically configure the teacher's Google Sheet webhook!
 */
export function getSheetWebhookUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('sheet');
    if (fromQuery && fromQuery.startsWith('https://')) {
      localStorage.setItem(SHEET_URL_KEY, fromQuery);
      return fromQuery;
    }
    return localStorage.getItem(SHEET_URL_KEY) || DEFAULT_SHEET_WEBHOOK_URL;
  } catch {
    return DEFAULT_SHEET_WEBHOOK_URL;
  }
}

export function setSheetWebhookUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (!trimmed) {
      localStorage.removeItem(SHEET_URL_KEY);
    } else {
      localStorage.setItem(SHEET_URL_KEY, trimmed);
    }
  } catch {
    // ignore
  }
}

export async function postSubmissionToSheet(
  webhookUrl: string,
  sub: QuizSubmission
): Promise<{ ok: boolean; error?: string }> {
  if (!webhookUrl) return { ok: false, error: '연동 URL 없음' };
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(sub),
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export async function fetchSubmissionsFromSheet(
  webhookUrl: string
): Promise<{ ok: boolean; items: QuizSubmission[]; error?: string }> {
  if (!webhookUrl) return { ok: false, items: [], error: '웹 앱 URL이 설정되지 않았습니다.' };
  try {
    const res = await fetch(webhookUrl, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('응답 형식이 배열이 아닙니다.');
    return { ok: true, items: data as QuizSubmission[] };
  } catch (err) {
    return { ok: false, items: [], error: String(err) };
  }
}

function escapeCsvCell(val: string | number | undefined): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates an Excel-friendly UTF-8 BOM CSV with student metadata, scores,
 * every question's O/X status, and short-answer responses.
 */
export function buildSubmissionsCsv(submissions: QuizSubmission[]): string {
  const qIds = UNIT_QUIZ_QUESTIONS.map((q) => q.id);
  const headers = [
    '제출시각',
    '학급',
    '학번',
    '이름',
    '평가범위',
    '맞힌수',
    '총문항',
    '정답률(%)',
    ...qIds,
    '서술형(IV-2)',
    '서술형(IV-3)',
  ];

  const rows = submissions.map((s) => {
    const catLabel = s.category === 'iv-2' ? 'IV-2 정형' : s.category === 'iv-3' ? 'IV-3 비정형' : '통합평가';
    const timeStr = new Date(s.submittedAt).toLocaleString('ko-KR');
    const qCells = qIds.map((qid) => {
      if (s.correctMap[qid] === undefined) return '-';
      return s.correctMap[qid] ? 'O' : 'X';
    });
    return [
      timeStr,
      s.className || '-',
      s.studentId || '-',
      s.studentName || '-',
      catLabel,
      s.score,
      s.total,
      s.accuracy,
      ...qCells,
      s.shortAnswers['SA-IV2'] || '',
      s.shortAnswers['SA-IV3'] || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // UTF-8 BOM so Microsoft Excel on Windows displays Korean cleanly
  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `var HEADERS = [
  '제출시각','학급','학번','이름','평가범위','점수','총문항','정답률(%)',
  'Q1','Q2','Q3','Q4','Q5','Q6','Q7','Q8','Q9','Q10','Q11','Q12',
  '서술형(IV-2)','서술형(IV-3)','제출ID'
];
var Q_IDS = ['Q1','Q2','Q3','Q4','Q5','Q6','Q7','Q8','Q9','Q10','Q11','Q12'];

function getResultSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName('제출결과') || ss.getActiveSheet();
}

function doPost(e) {
  var sheet = getResultSheet();
  var data = JSON.parse(e.postData.contents);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
  var qRow = Q_IDS.map(function(id) {
    return data.correctMap && data.correctMap[id] !== undefined
      ? (data.correctMap[id] ? 'O' : 'X') : '-';
  });
  sheet.appendRow([
    new Date(), data.className || '', data.studentId || '', data.studentName || '',
    data.category || 'all', data.score || 0, data.total || 0, data.accuracy || 0
  ].concat(qRow).concat([
    (data.shortAnswers && data.shortAnswers['SA-IV2']) || '',
    (data.shortAnswers && data.shortAnswers['SA-IV3']) || '',
    data.id || ('sheet-' + Date.now())
  ]));
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  var sheet = getResultSheet();
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return ContentService.createTextOutput('[]').setMimeType(ContentService.MimeType.JSON);
  }
  var rows = [];
  for (var i = values.length - 1; i >= 1; i--) {
    var r = values[i];
    if (!r[2] && !r[3]) continue;
    var correctMap = {};
    Q_IDS.forEach(function(id, idx) {
      var cell = String(r[8 + idx] || '');
      if (cell === 'O') correctMap[id] = true;
      else if (cell === 'X') correctMap[id] = false;
    });
    rows.push({
      id: String(r[22] || ('row-' + i)),
      submittedAt: r[0] ? new Date(r[0]).toISOString() : new Date().toISOString(),
      className: String(r[1] || ''),
      studentId: String(r[2] || ''),
      studentName: String(r[3] || ''),
      category: String(r[4] || 'all'),
      score: Number(r[5] || 0),
      total: Number(r[6] || 0),
      accuracy: Number(r[7] || 0),
      answers: {},
      correctMap: correctMap,
      shortAnswers: {
        'SA-IV2': String(r[20] || ''),
        'SA-IV3': String(r[21] || '')
      },
      syncedToSheet: true
    });
  }
  return ContentService.createTextOutput(JSON.stringify(rows))
    .setMimeType(ContentService.MimeType.JSON);
}`;

/**
 * Generates realistic classroom sample submissions so teachers can preview
 * item-level analytics, weak-question alerts, and Excel CSV export immediately.
 */
export function createDemoSubmissions(): QuizSubmission[] {
  const now = Date.now();
  const templates = [
    {
      className: '2학년 3반',
      studentId: '20301',
      studentName: '김민준',
      category: 'all' as QuizCategory,
      wrongIds: ['Q6', 'Q12'],
      sa2: '상관관계가 낮은 인구수(Population) 열을 빼고, Schooling=0 이상치를 제거해 다시 학습합니다.',
      sa3: '회색조(BGR2GRAY)로 바꾸고 빨간 건물 같은 비산불 사진을 데이터셋에 추가합니다.',
    },
    {
      className: '2학년 3반',
      studentId: '20304',
      studentName: '이서연',
      category: 'all' as QuizCategory,
      wrongIds: ['Q11'],
      sa2: '결측치와 이상치를 정밀하게 제거하고 교육·소득 등 핵심 변수만 선별합니다.',
      sa3: '색상 편향을 줄이기 위해 BGR2GRAY를 적용하고 에포크를 15로 늘려 질감을 학습시킵니다.',
    },
    {
      className: '2학년 3반',
      studentId: '20309',
      studentName: '박지훈',
      category: 'all' as QuizCategory,
      wrongIds: ['Q4', 'Q6', 'Q11', 'Q12'],
      sa2: '훈련 데이터 비율을 조절하고 이상치를 확인합니다.',
      sa3: '빨간색 사진을 더 많이 모아서 학습시킵니다.',
    },
    {
      className: '2학년 3반',
      studentId: '20312',
      studentName: '최유진',
      category: 'all' as QuizCategory,
      wrongIds: [],
      sa2: '히트맵에서 상관관계가 높은 변수(Schooling, Income, Adult Mortality)를 중심으로 선별하고 이상치를 제거합니다.',
      sa3: '전처리 단계에서 BGR2GRAY 변환을 쓰거나 노을·단풍·붉은 건물 등 다양한 반례 데이터를 균형 있게 수집합니다.',
    },
    {
      className: '2학년 3반',
      studentId: '20318',
      studentName: '정하늘',
      category: 'all' as QuizCategory,
      wrongIds: ['Q3', 'Q6', 'Q9'],
      sa2: '결측치를 제거하고 선진국/개발도상국 구분을 숫자로 정확히 인코딩합니다.',
      sa3: '색상만 보지 않도록 회색조 변환으로 불꽃과 연기 형태를 학습하게 합니다.',
    },
    {
      className: '2학년 3반',
      studentId: '20322',
      studentName: '한도윤',
      category: 'all' as QuizCategory,
      wrongIds: ['Q6', 'Q11'],
      sa2: 'Schooling=0 같은 잘못된 이상치 행을 빼서 회귀선 기울기 왜곡을 막습니다.',
      sa3: '특정 색상에 치우치지 않게 다양한 배경의 비산불 이미지와 회색조 전처리를 병행합니다.',
    },
  ];

  return templates.map((t, idx) => {
    const correctMap: Record<string, boolean> = {};
    const answers: Record<string, number> = {};
    let score = 0;
    UNIT_QUIZ_QUESTIONS.forEach((q) => {
      const isWrong = t.wrongIds.includes(q.id);
      correctMap[q.id] = !isWrong;
      answers[q.id] = isWrong ? (q.correctIndex + 1) % 4 : q.correctIndex;
      if (!isWrong) score++;
    });
    return {
      id: `demo-${now}-${idx}`,
      submittedAt: new Date(now - (idx + 1) * 180000).toISOString(),
      className: t.className,
      studentId: t.studentId,
      studentName: t.studentName,
      category: t.category,
      score,
      total: UNIT_QUIZ_QUESTIONS.length,
      accuracy: Math.round((score / UNIT_QUIZ_QUESTIONS.length) * 100),
      answers,
      correctMap,
      shortAnswers: {
        'SA-IV2': t.sa2,
        'SA-IV3': t.sa3,
      },
      syncedToSheet: false,
    };
  });
}
