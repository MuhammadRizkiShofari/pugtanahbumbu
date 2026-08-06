import React, { useState, useEffect } from 'react';
import { 
  SKPDAccount, 
  Question, 
  QuestionAnswer, 
  AnalysisTool, 
  TimelineEvent, 
  MacroIndicator,
  PerformanceIndicator,
  SubmissionStatus,
  NewsItem
} from './types';
import { 
  getStoredCurrentUser, 
  setStoredCurrentUser, 
  getStoredIsAuthenticated,
  setStoredIsAuthenticated,
  getStoredSelectedYear, 
  setStoredSelectedYear, 
  getStoredSkpdAccounts, 
  saveStoredSkpdAccounts, 
  getStoredQuestions, 
  saveStoredQuestions, 
  getStoredAnswers, 
  saveStoredAnswers, 
  getStoredAnalysisTools, 
  saveStoredAnalysisTools,
  getStoredTimelineEvents, 
  saveStoredTimelineEvents,
  getStoredMacroIndicators,
  saveStoredMacroIndicators,
  getStoredPerformanceIndicators,
  saveStoredPerformanceIndicators,
  getStoredNews,
  saveStoredNews
} from './utils/storage';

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
  // Global State
  const [currentUser, setCurrentUser] = useState<SKPDAccount>(getStoredCurrentUser());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(getStoredIsAuthenticated());
  const [selectedYear, setSelectedYear] = useState<number>(getStoredSelectedYear());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [questionnaireComponentFilter, setQuestionnaireComponentFilter] = useState<string>('ALL');

  // Stored Data State
  const [skpdAccounts, setSkpdAccounts] = useState<SKPDAccount[]>(getStoredSkpdAccounts());
  const [questions, setQuestions] = useState<Question[]>(getStoredQuestions());
  const [answers, setAnswers] = useState<QuestionAnswer[]>(getStoredAnswers());
  const [analysisTools, setAnalysisTools] = useState<AnalysisTool[]>(getStoredAnalysisTools());
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(getStoredTimelineEvents());
  const [macroIndicators, setMacroIndicators] = useState<MacroIndicator[]>(getStoredMacroIndicators());
  const [performanceIndicators, setPerformanceIndicators] = useState<PerformanceIndicator[]>(getStoredPerformanceIndicators());
  const [newsList, setNewsList] = useState<NewsItem[]>(getStoredNews());

  // Sync state changes to storage
  const handleUserSwitch = (user: SKPDAccount) => {
    setCurrentUser(user);
    setStoredCurrentUser(user);
  };

  const handleLoginSuccess = (user: SKPDAccount) => {
    setCurrentUser(user);
    setStoredCurrentUser(user);
    setIsAuthenticated(true);
    setStoredIsAuthenticated(true);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setStoredIsAuthenticated(false);
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    setStoredSelectedYear(year);
  };

  const handleSaveAnswer = (newOrUpdatedAnswer: QuestionAnswer) => {
    const updated = [...answers];
    const index = updated.findIndex(
      a => a.questionId === newOrUpdatedAnswer.questionId && a.year === newOrUpdatedAnswer.year
    );

    if (index >= 0) {
      updated[index] = newOrUpdatedAnswer;
    } else {
      updated.push(newOrUpdatedAnswer);
    }

    setAnswers(updated);
    saveStoredAnswers(updated);
  };

  const handleVerifyAnswer = (questionId: string, status: SubmissionStatus, adminNote?: string) => {
    const updated = [...answers];
    const index = updated.findIndex(
      a => a.questionId === questionId && a.year === selectedYear
    );

    if (index >= 0) {
      updated[index] = {
        ...updated[index],
        status,
        adminNote,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.name
      };
    } else {
      updated.push({
        questionId,
        skpdId: currentUser.id,
        year: selectedYear,
        files: [],
        status,
        adminNote,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.name
      });
    }

    setAnswers(updated);
    saveStoredAnswers(updated);
  };

  const handleSaveQuestions = (updatedQuestions: Question[]) => {
    setQuestions(updatedQuestions);
    saveStoredQuestions(updatedQuestions);
  };

  const handleSaveAccounts = (updatedAccounts: SKPDAccount[]) => {
    setSkpdAccounts(updatedAccounts);
    saveStoredSkpdAccounts(updatedAccounts);
  };

  const handleSaveTimelineEvents = (events: TimelineEvent[]) => {
    setTimelineEvents(events);
    saveStoredTimelineEvents(events);
  };

  const handleSaveMacroIndicators = (indicators: MacroIndicator[]) => {
    setMacroIndicators(indicators);
    saveStoredMacroIndicators(indicators);
  };

  const handleSavePerformanceIndicators = (indicators: PerformanceIndicator[]) => {
    setPerformanceIndicators(indicators);
    saveStoredPerformanceIndicators(indicators);
  };

  const handleSaveAnalysisTools = (updatedTools: AnalysisTool[]) => {
    setAnalysisTools(updatedTools);
    saveStoredAnalysisTools(updatedTools);
  };

  const handleSaveNews = (updatedNews: NewsItem[]) => {
    setNewsList(updatedNews);
    saveStoredNews(updatedNews);
  };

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

  if (!isAuthenticated) {
    return (
      <LoginPage 
        accounts={skpdAccounts} 
        onLoginSuccess={handleLoginSuccess} 
      />
    );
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
        onUserSwitch={handleUserSwitch}
        onLogout={handleLogout}
      />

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
            onSaveAccounts={handleSaveAccounts}
          />
        )}


        {activeTab === 'questionnaire' && (
          <QuestionnaireList
            currentUser={currentUser}
            selectedYear={selectedYear}
            questions={questions}
            answers={answers}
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
