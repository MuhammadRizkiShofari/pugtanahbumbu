import React, { useState, useEffect, useCallback } from 'react';
import {
  SKPDAccount,
  Question,
  QuestionAnswer,
  AnalysisTool,
  TimelineEvent,
  MacroIndicator,
  PerformanceIndicator,
  SubmissionStatus,
  NewsItem,
} from './types';
import {
  getStoredSelectedYear,
  setStoredSelectedYear,
  DEFAULT_PERFORMANCE_INDICATORS,
} from './utils/storage';
import {
  ApiError,
  apiFetchBootstrap,
  apiLogout,
  apiSaveAnswer,
  apiVerifyAnswer,
  apiSaveQuestions,
  apiSaveAccounts,
  apiUpdateAccountContact,
  apiSaveTimelineEvents,
  apiSaveMacroIndicators,
  apiSavePerformanceIndicators,
  apiSaveAnalysisTools,
  apiSaveNews,
} from './utils/api';

import { Navbar } from './components/Navbar';
import { LoginPage } from './components/LoginPage';
import { DashboardOverview } from './components/DashboardOverview';
import { QuestionnaireList } from './components/QuestionnaireList';
import { AnalysisToolsCenter } from './components/AnalysisToolsCenter';
import { MasterQuestionsManager } from './components/MasterQuestionsManager';
import { MasterAnalysisTools } from './components/MasterAnalysisTools';
import { SkpdAccountManager } from './components/SkpdAccountManager';
import { RekapitulasiExport } from './components/RekapitulasiExport';
import { NewsCenter } from './components/NewsCenter';

export default function App() {
  // Global Auth & UI State
  const [currentUser, setCurrentUser] = useState<SKPDAccount | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(getStoredSelectedYear());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [questionnaireComponentFilter, setQuestionnaireComponentFilter] = useState<string>('ALL');

  // Server-Backed Data State
  const [skpdAccounts, setSkpdAccounts] = useState<SKPDAccount[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  const [analysisTools, setAnalysisTools] = useState<AnalysisTool[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [macroIndicators, setMacroIndicators] = useState<MacroIndicator[]>([]);
  const [performanceIndicators, setPerformanceIndicators] = useState<PerformanceIndicator[]>(
    DEFAULT_PERFORMANCE_INDICATORS
  );
  const [newsList, setNewsList] = useState<NewsItem[]>([]);

  const handleApiError = useCallback((err: unknown, fallbackMsg: string) => {
    console.error(fallbackMsg, err);
    if (err instanceof ApiError && err.status === 401) {
      setCurrentUser(null);
      setSyncError('Sesi login telah berakhir. Silakan masuk kembali.');
      return;
    }
    const msg = err instanceof Error ? err.message : fallbackMsg;
    setSyncError(msg);
    setTimeout(() => setSyncError((prev) => (prev === msg ? null : prev)), 5000);
  }, []);

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await apiFetchBootstrap();
      setCurrentUser(data.user);
      setSkpdAccounts(data.accounts);
      setQuestions(data.questions);
      setAnswers(data.answers);
      setAnalysisTools(data.analysisTools);
      setTimelineEvents(data.timelineEvents);
      setMacroIndicators(data.macroIndicators);
      setPerformanceIndicators(
        data.performanceIndicators.length > 0
          ? data.performanceIndicators
          : DEFAULT_PERFORMANCE_INDICATORS
      );
      setNewsList(data.news);
      setSyncError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setCurrentUser(null);
      } else {
        handleApiError(err, 'Gagal memuat data dari server.');
      }
    } finally {
      setIsCheckingAuth(false);
    }
  }, [handleApiError]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const handleLoginSuccess = async (user: SKPDAccount) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
    setIsCheckingAuth(true);
    await loadBootstrap();
  };

  const handleLogout = async () => {
    try {
      await apiLogout();
    } catch {
      // Tetap kosongkan state sesi lokal
    }
    setCurrentUser(null);
    setAnswers([]);
    setActiveTab('dashboard');
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    setStoredSelectedYear(year);
  };

  const upsertLocalAnswer = (saved: QuestionAnswer) => {
    setAnswers((prev) => {
      const updated = [...prev];
      const index = updated.findIndex(
        (a) =>
          a.questionId === saved.questionId &&
          a.skpdId === saved.skpdId &&
          a.year === saved.year
      );
      if (index >= 0) {
        updated[index] = saved;
      } else {
        updated.push(saved);
      }
      return updated;
    });
  };

  const handleSaveAnswer = async (newOrUpdatedAnswer: QuestionAnswer): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const payload: QuestionAnswer = {
        ...newOrUpdatedAnswer,
        skpdId: currentUser.isSuperAdmin
          ? newOrUpdatedAnswer.skpdId || currentUser.id
          : currentUser.id,
      };
      const saved = await apiSaveAnswer(payload);
      upsertLocalAnswer(saved);
      return true;
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan jawaban ke server.');
      return false;
    }
  };

  const handleVerifyAnswer = async (
    questionId: string,
    skpdId: string,
    status: SubmissionStatus,
    adminNote?: string
  ): Promise<boolean> => {
    if (!currentUser?.isSuperAdmin) return false;
    try {
      const saved = await apiVerifyAnswer(questionId, skpdId, selectedYear, status, adminNote);
      upsertLocalAnswer(saved);
      return true;
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan status verifikasi ke server.');
      return false;
    }
  };

  const handleSaveQuestions = async (updatedQuestions: Question[]) => {
    try {
      const saved = await apiSaveQuestions(updatedQuestions);
      setQuestions(saved);
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan master pertanyaan.');
    }
  };

  const handleSaveAccounts = async (updatedAccounts: SKPDAccount[]) => {
    try {
      const saved = await apiSaveAccounts(updatedAccounts);
      setSkpdAccounts(saved);
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan akun SKPD.');
    }
  };

  const handleUpdateAccountContact = async (
    skpdId: string,
    contactPerson: string,
    phone: string
  ) => {
    try {
      const saved = await apiUpdateAccountContact(skpdId, contactPerson, phone);
      setSkpdAccounts(saved);
    } catch (err) {
      handleApiError(err, 'Gagal memperbarui kontak person SKPD.');
    }
  };

  const handleSaveTimelineEvents = async (events: TimelineEvent[]) => {
    try {
      const saved = await apiSaveTimelineEvents(events);
      setTimelineEvents(saved);
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan jadwal timeline.');
    }
  };

  const handleSaveMacroIndicators = async (indicators: MacroIndicator[]) => {
    try {
      const saved = await apiSaveMacroIndicators(indicators);
      setMacroIndicators(saved);
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan indikator makro.');
    }
  };

  const handleSavePerformanceIndicators = async (indicators: PerformanceIndicator[]) => {
    try {
      const saved = await apiSavePerformanceIndicators(indicators);
      setPerformanceIndicators(saved);
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan indikator kinerja.');
    }
  };

  const handleSaveAnalysisTools = async (updatedTools: AnalysisTool[]) => {
    try {
      const saved = await apiSaveAnalysisTools(updatedTools);
      setAnalysisTools(saved);
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan master alat analisis.');
    }
  };

  const handleSaveNews = async (updatedNews: NewsItem[]) => {
    try {
      const saved = await apiSaveNews(updatedNews);
      setNewsList(saved);
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan berita & informasi.');
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  const handleTabChange = (tab: string) => {
    if (tab === 'questionnaire') {
      setQuestionnaireComponentFilter('ALL');
    }
    setActiveTab(tab);
  };

  const handleNavigateToQuestionnaire = (componentCode?: string) => {
    if (componentCode) {
      setQuestionnaireComponentFilter(componentCode);
    } else {
      setQuestionnaireComponentFilter('ALL');
    }
    setActiveTab('questionnaire');
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4 p-6">
        <div className="w-10 h-10 border-4 border-sky-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-sky-200">
          Menghubungkan ke server SI-PUG Tanah Bumbu...
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-sky-50/30 font-sans text-slate-800 flex flex-col selection:bg-sky-500 selection:text-white">
      {/* Sticky Top Header Navigation */}
      <Navbar
        currentUser={currentUser}
        allSkpds={skpdAccounts}
        selectedYear={selectedYear}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onYearChange={handleYearChange}
        onUserSwitch={() => {}}
        onLogout={handleLogout}
      />

      {/* Server Error Banner */}
      {syncError && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm">
            <span>{syncError}</span>
            <button
              type="button"
              onClick={() => setSyncError(null)}
              className="text-rose-600 hover:text-rose-800 font-bold ml-4"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardOverview
            currentUser={currentUser}
            selectedYear={selectedYear}
            questions={questions}
            answers={answers}
            skpds={skpdAccounts}
            timelineEvents={timelineEvents}
            macroIndicators={macroIndicators}
            performanceIndicators={performanceIndicators}
            onNavigateToQuestionnaire={handleNavigateToQuestionnaire}
            onNavigateToTools={() => setActiveTab('tools')}
            onSaveTimelineEvents={handleSaveTimelineEvents}
            onSaveMacroIndicators={handleSaveMacroIndicators}
            onSavePerformanceIndicators={handleSavePerformanceIndicators}
            onUpdateAccountContact={handleUpdateAccountContact}
          />
        )}

        {activeTab === 'questionnaire' && (
          <QuestionnaireList
            currentUser={currentUser}
            selectedYear={selectedYear}
            questions={questions}
            answers={answers}
            skpds={skpdAccounts}
            initialComponentFilter={questionnaireComponentFilter}
            onSaveAnswer={handleSaveAnswer}
            onVerifyAnswer={handleVerifyAnswer}
          />
        )}

        {activeTab === 'tools' && (
          <AnalysisToolsCenter
            currentUser={currentUser}
            tools={analysisTools}
            onNavigateToMasterTools={() => setActiveTab('master-tools')}
          />
        )}

        {activeTab === 'master-tools' && currentUser.isSuperAdmin && (
          <MasterAnalysisTools
            tools={analysisTools}
            onSaveTools={handleSaveAnalysisTools}
          />
        )}

        {activeTab === 'master' && currentUser.isSuperAdmin && (
          <MasterQuestionsManager
            questions={questions}
            onSaveQuestions={handleSaveQuestions}
          />
        )}

        {activeTab === 'accounts' && currentUser.isSuperAdmin && (
          <SkpdAccountManager
            accounts={skpdAccounts}
            onSaveAccounts={handleSaveAccounts}
          />
        )}

        {activeTab === 'rekapitulasi' && (
          <RekapitulasiExport
            currentUser={currentUser}
            questions={questions}
            answers={answers}
            skpds={skpdAccounts}
            selectedYear={selectedYear}
          />
        )}

        {activeTab === 'news' && (
          <NewsCenter
            currentUser={currentUser}
            newsList={newsList}
            onSaveNews={handleSaveNews}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-sky-950 text-slate-400 text-xs py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <p className="font-bold text-slate-100">
              Sistem Informasi Pengarusutamaan Gender (SI-PUG) Kabupaten Tanah Bumbu
            </p>
            <p className="text-[11px] text-sky-200/60 mt-0.5">
              Dikelola oleh Tim Pokja PUG Bappedalitbang & DP3AP2KB Kab. Tanah Bumbu • Versi Pelaporan APE {selectedYear}
            </p>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            <span className="text-slate-400">Kemen PPPA RI Instrument</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
