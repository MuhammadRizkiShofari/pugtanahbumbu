import { SKPDAccount, Question, QuestionAnswer, AnalysisTool, TimelineEvent, MacroIndicator, PerformanceIndicator, NewsItem } from '../types';
import { INITIAL_SKPD_ACCOUNTS, INITIAL_QUESTIONS, INITIAL_ANALYSIS_TOOLS, INITIAL_TIMELINE_EVENTS, INITIAL_MACRO_INDICATORS } from '../data/initialData';
import { INITIAL_NEWS } from '../data/initialNews';

const KEYS = {
  CURRENT_USER: 'sipug_current_user',
  IS_AUTHENTICATED: 'sipug_is_authenticated',
  SELECTED_YEAR: 'sipug_selected_year',
  SKPD_ACCOUNTS: 'sipug_skpd_accounts',
  QUESTIONS: 'sipug_questions',
  ANSWERS: 'sipug_answers',
  ANALYSIS_TOOLS: 'sipug_analysis_tools',
  TIMELINE_EVENTS: 'sipug_timeline_events',
  MACRO_INDICATOR: 'sipug_macro_indicator',
  PERFORMANCE_INDICATORS: 'sipug_performance_indicators',
  NEWS: 'sipug_news'
};

export const DEFAULT_PERFORMANCE_INDICATORS: PerformanceIndicator[] = [
  {
    id: 'ipg',
    code: 'IPG',
    name: 'Indeks Pembangunan Gender',
    unit: 'Skor (0 - 100)',
    higherIsBetter: true,
    color: '#0ea5e9',
    isBuiltIn: true,
    yearlyData: [
      { year: 2024, actual: 89.50, target: 90.00 },
      { year: 2025, actual: 90.25, target: 91.50 },
      { year: 2026, actual: 91.45, target: 93.00 }
    ]
  },
  {
    id: 'ikg',
    code: 'IKG',
    name: 'Indeks Ketimpangan Gender',
    unit: 'Indeks (Makin rendah makin baik)',
    higherIsBetter: false,
    color: '#6366f1',
    isBuiltIn: true,
    yearlyData: [
      { year: 2024, actual: 0.450, target: 0.430 },
      { year: 2025, actual: 0.435, target: 0.410 },
      { year: 2026, actual: 0.421, target: 0.380 }
    ]
  }
];

export const getStoredIsAuthenticated = (): boolean => {
  try {
    const raw = localStorage.getItem(KEYS.IS_AUTHENTICATED);
    if (raw !== null) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading authentication state', e);
  }
  return false; // Default to unauthenticated so users must log in
};

export const setStoredIsAuthenticated = (isAuth: boolean) => {
  localStorage.setItem(KEYS.IS_AUTHENTICATED, JSON.stringify(isAuth));
};

export const getStoredCurrentUser = (): SKPDAccount => {

  try {
    const raw = localStorage.getItem(KEYS.CURRENT_USER);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading current user from localStorage', e);
  }
  return INITIAL_SKPD_ACCOUNTS[0]; // Default to Super Admin
};

export const setStoredCurrentUser = (user: SKPDAccount) => {
  localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
};

export const getStoredSelectedYear = (): number => {
  try {
    const raw = localStorage.getItem(KEYS.SELECTED_YEAR);
    if (raw) return parseInt(raw, 10);
  } catch (e) {
    console.error('Error reading selected year', e);
  }
  return 2026;
};

export const setStoredSelectedYear = (year: number) => {
  localStorage.setItem(KEYS.SELECTED_YEAR, year.toString());
};

export const getStoredSkpdAccounts = (): SKPDAccount[] => {
  try {
    const raw = localStorage.getItem(KEYS.SKPD_ACCOUNTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading SKPD accounts', e);
  }
  return INITIAL_SKPD_ACCOUNTS;
};

export const saveStoredSkpdAccounts = (accounts: SKPDAccount[]) => {
  localStorage.setItem(KEYS.SKPD_ACCOUNTS, JSON.stringify(accounts));
};

export const getStoredQuestions = (): Question[] => {
  try {
    const raw = localStorage.getItem(KEYS.QUESTIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading questions', e);
  }
  return INITIAL_QUESTIONS;
};

export const saveStoredQuestions = (questions: Question[]) => {
  localStorage.setItem(KEYS.QUESTIONS, JSON.stringify(questions));
};

export const getStoredAnswers = (): QuestionAnswer[] => {
  try {
    const raw = localStorage.getItem(KEYS.ANSWERS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading answers', e);
  }
  return [];
};

export const saveStoredAnswers = (answers: QuestionAnswer[]) => {
  localStorage.setItem(KEYS.ANSWERS, JSON.stringify(answers));
};

export const getStoredAnalysisTools = (): AnalysisTool[] => {
  try {
    const raw = localStorage.getItem(KEYS.ANALYSIS_TOOLS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading analysis tools', e);
  }
  return INITIAL_ANALYSIS_TOOLS;
};

export const saveStoredAnalysisTools = (tools: AnalysisTool[]) => {
  localStorage.setItem(KEYS.ANALYSIS_TOOLS, JSON.stringify(tools));
};

export const getStoredTimelineEvents = (): TimelineEvent[] => {
  try {
    const raw = localStorage.getItem(KEYS.TIMELINE_EVENTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading timeline events', e);
  }
  return INITIAL_TIMELINE_EVENTS;
};

export const saveStoredTimelineEvents = (events: TimelineEvent[]) => {
  localStorage.setItem(KEYS.TIMELINE_EVENTS, JSON.stringify(events));
};

export const getStoredMacroIndicators = (): MacroIndicator[] => {
  try {
    const raw = localStorage.getItem(KEYS.MACRO_INDICATOR);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading macro indicator', e);
  }
  return INITIAL_MACRO_INDICATORS;
};

export const saveStoredMacroIndicators = (macros: MacroIndicator[]) => {
  localStorage.setItem(KEYS.MACRO_INDICATOR, JSON.stringify(macros));
};

export const getStoredPerformanceIndicators = (): PerformanceIndicator[] => {
  try {
    const raw = localStorage.getItem(KEYS.PERFORMANCE_INDICATORS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading performance indicators', e);
  }
  return DEFAULT_PERFORMANCE_INDICATORS;
};

export const saveStoredPerformanceIndicators = (indicators: PerformanceIndicator[]) => {
  localStorage.setItem(KEYS.PERFORMANCE_INDICATORS, JSON.stringify(indicators));
};

export const getStoredNews = (): NewsItem[] => {
  try {
    const raw = localStorage.getItem(KEYS.NEWS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading news', e);
  }
  return INITIAL_NEWS;
};

export const saveStoredNews = (news: NewsItem[]) => {
  try {
    localStorage.setItem(KEYS.NEWS, JSON.stringify(news));
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      alert('Gagal menyimpan: Ukuran file yang diunggah terlalu besar atau penyimpanan lokal telah penuh. Silakan kurangi ukuran/jumlah file gambar yang Anda unggah.');
    } else {
      console.error('Error saving news', error);
    }
  }
};

