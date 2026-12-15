import {
  SKPDAccount,
  Question,
  QuestionAnswer,
  AnalysisTool,
  TimelineEvent,
  MacroIndicator,
  PerformanceIndicator,
  NewsItem,
  ProofFile,
  ToolFile,
  ToolFileCategory,
  SubmissionStatus,
} from '../types';

const AUTH_TOKEN_KEY = 'sipug_auth_token';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError(
        res.ok
          ? 'Respons server bukan format JSON yang valid.'
          : `Server mengembalikan error (${res.status}). Pastikan backend PHP & database sudah terkonfigurasi.`,
        res.status
      );
    }
  }

  if (!res.ok) {
    if (res.status === 401) {
      setAuthToken(null);
    }
    throw new ApiError(data?.error || `Permintaan gagal (HTTP ${res.status}).`, res.status);
  }

  return data as T;
}

export interface BootstrapPayload {
  user: SKPDAccount;
  accounts: SKPDAccount[];
  questions: Question[];
  answers: QuestionAnswer[];
  analysisTools: AnalysisTool[];
  timelineEvents: TimelineEvent[];
  macroIndicators: MacroIndicator[];
  performanceIndicators: PerformanceIndicator[];
  news: NewsItem[];
}

export async function apiLogin(username: string, password: string): Promise<{ token: string; user: SKPDAccount }> {
  const result = await apiRequest<{ token: string; user: SKPDAccount }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setAuthToken(result.token);
  return result;
}

export async function apiLogout(): Promise<void> {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } finally {
    setAuthToken(null);
  }
}

export async function apiFetchBootstrap(): Promise<BootstrapPayload> {
  return apiRequest<BootstrapPayload>('/bootstrap', { method: 'GET' });
}

export async function apiSaveAnswer(answer: QuestionAnswer): Promise<QuestionAnswer> {
  const res = await apiRequest<{ answer: QuestionAnswer }>('/answers/save', {
    method: 'POST',
    body: JSON.stringify(answer),
  });
  return res.answer;
}

export async function apiVerifyAnswer(
  questionId: string,
  skpdId: string,
  year: number,
  status: SubmissionStatus,
  adminNote?: string
): Promise<QuestionAnswer> {
  const res = await apiRequest<{ answer: QuestionAnswer }>('/answers/verify', {
    method: 'POST',
    body: JSON.stringify({ questionId, skpdId, year, status, adminNote }),
  });
  return res.answer;
}

export async function apiUploadProofFile(file: File, proofFieldId: string): Promise<ProofFile> {
  const form = new FormData();
  form.append('file', file);
  form.append('proofFieldId', proofFieldId);

  const res = await apiRequest<{ file: ProofFile }>('/uploads/proof', {
    method: 'POST',
    body: form,
  });
  return res.file;
}

export async function apiDeleteProofFile(fileId: string, fileUrl?: string): Promise<void> {
  await apiRequest(`/uploads/proof/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    body: JSON.stringify({ fileUrl }),
  });
}

export async function apiUploadToolFile(file: File, category: ToolFileCategory): Promise<ToolFile> {
  const form = new FormData();
  form.append('file', file);
  form.append('category', category);

  const res = await apiRequest<{ file: ToolFile }>('/uploads/tool', {
    method: 'POST',
    body: form,
  });
  return res.file;
}

export interface UploadedNewsFile {
  id: string;
  fileName: string;
  fileType: string;
  mimeType: string;
  fileSize: string;
  size: number;
  fileUrl: string;
}

export async function apiUploadNewsFile(file: File): Promise<UploadedNewsFile> {
  const form = new FormData();
  form.append('file', file);

  const res = await apiRequest<{ file: UploadedNewsFile }>('/uploads/news', {
    method: 'POST',
    body: form,
  });
  return res.file;
}

export async function apiUpdateAccountContact(
  skpdId: string,
  contactPerson: string,
  phone: string
): Promise<SKPDAccount[]> {
  const res = await apiRequest<{ accounts: SKPDAccount[] }>(`/accounts/${encodeURIComponent(skpdId)}/contact`, {
    method: 'PATCH',
    body: JSON.stringify({ contactPerson, phone }),
  });
  return res.accounts;
}

export async function apiSaveAccounts(accounts: SKPDAccount[]): Promise<SKPDAccount[]> {
  const res = await apiRequest<{ accounts: SKPDAccount[] }>('/accounts', {
    method: 'PUT',
    body: JSON.stringify({ accounts }),
  });
  return res.accounts;
}

export async function apiSaveQuestions(questions: Question[]): Promise<Question[]> {
  const res = await apiRequest<{ questions: Question[] }>('/questions', {
    method: 'PUT',
    body: JSON.stringify({ questions }),
  });
  return res.questions;
}

export async function apiSaveAnalysisTools(tools: AnalysisTool[]): Promise<AnalysisTool[]> {
  const res = await apiRequest<{ analysisTools: AnalysisTool[] }>('/analysis-tools', {
    method: 'PUT',
    body: JSON.stringify({ tools }),
  });
  return res.analysisTools;
}

export async function apiSaveTimelineEvents(events: TimelineEvent[]): Promise<TimelineEvent[]> {
  const res = await apiRequest<{ timelineEvents: TimelineEvent[] }>('/timeline-events', {
    method: 'PUT',
    body: JSON.stringify({ events }),
  });
  return res.timelineEvents;
}

export async function apiSaveMacroIndicators(indicators: MacroIndicator[]): Promise<MacroIndicator[]> {
  const res = await apiRequest<{ macroIndicators: MacroIndicator[] }>('/macro-indicators', {
    method: 'PUT',
    body: JSON.stringify({ indicators }),
  });
  return res.macroIndicators;
}

export async function apiSavePerformanceIndicators(indicators: PerformanceIndicator[]): Promise<PerformanceIndicator[]> {
  const res = await apiRequest<{ performanceIndicators: PerformanceIndicator[] }>('/performance-indicators', {
    method: 'PUT',
    body: JSON.stringify({ indicators }),
  });
  return res.performanceIndicators;
}

export async function apiSaveNews(news: NewsItem[]): Promise<NewsItem[]> {
  const res = await apiRequest<{ news: NewsItem[] }>('/news', {
    method: 'PUT',
    body: JSON.stringify({ news }),
  });
  return res.news;
}

export function triggerFileDownload(url: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
