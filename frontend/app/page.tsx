'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { checkBackendHealth, startResearchStream, ResearchUpdate } from '@/lib/api';
import SearchBar from '@/components/SearchBar';
import AgentProgress, { AgentStep } from '@/components/AgentProgress';
import ReportViewer from '@/components/ReportViewer';
import { History, LogIn, LogOut, ShieldAlert, Cpu } from 'lucide-react';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean | null>(null);

  // Agent Steps States
  const [searchStep, setSearchStep] = useState<AgentStep>('idle');
  const [analystStep, setAnalystStep] = useState<AgentStep>('idle');
  const [writerStep, setWriterStep] = useState<AgentStep>('idle');
  
  // Pipeline status variables
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [currentTopic, setCurrentTopic] = useState('');
  
  // Final outputs
  const [reportMarkdown, setReportMarkdown] = useState('');
  const [citations, setCitations] = useState<any[]>([]);
  const [savedReportId, setSavedReportId] = useState<string | undefined>(undefined);

  // Authenticate user
  useEffect(() => {
    supabase.auth.getUser().then((res: any) => {
      setUser(res?.data?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      setUser(session?.user ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Check FastAPI status
  useEffect(() => {
    checkBackendHealth().then((healthy) => {
      setIsBackendHealthy(healthy);
    });
  }, []);

  const handleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}`,
        },
      });
      if (error) throw error;
    } catch (err) {
      console.error('Google OAuth sign-in failed:', err);
      alert('Failed to connect to Google OAuth. Please configure redirect URIs in Supabase.');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const resetPipelineStates = () => {
    setSearchStep('idle');
    setAnalystStep('idle');
    setWriterStep('idle');
    setReportMarkdown('');
    setCitations([]);
    setStatusMessage('');
    setSavedReportId(undefined);
  };

  const handleRunResearch = async (topic: string) => {
    resetPipelineStates();
    setCurrentTopic(topic);
    setIsLoading(true);

    try {
      await startResearchStream(topic, (update: ResearchUpdate) => {
        setStatusMessage(update.message);

        switch (update.event) {
          case 'start':
            break;
          
          case 'search_start':
            setSearchStep('running');
            break;
          
          case 'search_complete':
            setSearchStep('completed');
            break;
          
          case 'analyze_start':
            setAnalystStep('running');
            break;
          
          case 'analyze_complete':
            setAnalystStep('completed');
            break;
          
          case 'write_start':
            setWriterStep('running');
            break;
          
          case 'write_complete':
            setWriterStep('completed');
            if (update.data) {
              setReportMarkdown(update.data.report || '');
              setCitations(update.data.citations || []);
            }
            break;
          
          case 'complete':
            setIsLoading(false);
            break;
          
          case 'error':
            setIsLoading(false);
            if (searchStep === 'running') setSearchStep('error');
            if (analystStep === 'running') setAnalystStep('error');
            if (writerStep === 'running') setWriterStep('error');
            alert(`Research Error: ${update.message}`);
            break;
          
          default:
            break;
        }
      });
    } catch (err: any) {
      console.error('Research process crashed:', err);
      setIsLoading(false);
      setStatusMessage('Workflow crashed.');
    }
  };

  return (
    <div className="min-h-screen relative bg-zinc-50/40 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans overflow-x-hidden">
      {/* Background radial glows for premium AI aesthetic */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden opacity-60 dark:opacity-20 -z-10">
        <div className="absolute top-[-15%] left-[5%] w-[650px] h-[650px] rounded-full bg-gradient-to-br from-blue-300 via-indigo-200 to-transparent blur-[140px] dark:from-blue-600/10 dark:to-transparent"></div>
        <div className="absolute top-[-10%] right-[5%] w-[550px] h-[550px] rounded-full bg-gradient-to-bl from-purple-300 via-pink-200 to-transparent blur-[130px] dark:from-purple-600/10 dark:to-transparent"></div>
      </div>

      {/* Top Header Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-zinc-900/70 border-b border-zinc-150 dark:border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 dark:from-zinc-100 dark:to-zinc-200 text-white dark:text-zinc-950 rounded-xl group-hover:scale-105 transition duration-150 shadow-md">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-500 dark:from-white dark:via-zinc-300 dark:to-zinc-500 bg-clip-text text-transparent">
              ResearchMind
            </span>
          </Link>

          <nav className="flex items-center gap-4">
            {user && (
              <Link
                href="/history"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition"
              >
                <History className="w-4 h-4" />
                <span>History</span>
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden md:inline text-xs text-zinc-400 font-medium">
                  {user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-750 dark:text-zinc-300 rounded-lg text-sm font-semibold transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 dark:bg-zinc-50 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-lg text-sm font-semibold transition cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign in with Google</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main body content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 space-y-12">
        {/* Backend health warning banner */}
        {isBackendHealthy === false && (
          <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-2xl text-amber-800 dark:text-amber-400">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <div className="text-sm">
              <span className="font-bold">FastAPI Server Offline:</span> Ensure you run{' '}
              <code className="bg-amber-100/50 dark:bg-amber-950/60 px-1 rounded">uvicorn main:app</code> inside the{' '}
              <code className="bg-amber-100/50 dark:bg-amber-950/60 px-1 rounded">/backend</code> folder (Port 8000).
            </div>
          </div>
        )}

        {/* Hero title block */}
        <section className="text-center space-y-4 py-8">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-zinc-900 dark:text-white leading-[1.1]">
            Your Multi-Agent <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-500 bg-clip-text text-transparent">
              AI Research Partner
            </span>
          </h1>
          <p className="text-base md:text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Type any research topic. We will deploy 3 agents in sequence to search the web, extract key findings, and
            compile a shareable report with citations.
          </p>
        </section>

        {/* Search Input bar */}
        <section>
          <SearchBar onSearch={handleRunResearch} isLoading={isLoading} />
        </section>

        {/* Progress Display */}
        {(isLoading || searchStep !== 'idle') && (
          <section className="animate-fade-in">
            <AgentProgress
              searchStep={searchStep}
              analystStep={analystStep}
              writerStep={writerStep}
              statusMessage={statusMessage}
            />
          </section>
        )}

        {/* Report Output viewer */}
        {reportMarkdown && (
          <section className="animate-fade-in">
            <ReportViewer
              topic={currentTopic}
              markdown={reportMarkdown}
              citations={citations}
              savedId={savedReportId}
              onSaveSuccess={(id) => setSavedReportId(id)}
            />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-900 py-6 mt-16">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-zinc-400 dark:text-zinc-500 gap-4">
          <p>© {new Date().getFullYear()} ResearchMind. Created with Next.js, FastAPI, and LangGraph.</p>
          <div className="flex gap-4">
            <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="hover:underline">
              Supabase Postgres
            </a>
            <a href="https://tavily.com" target="_blank" rel="noopener noreferrer" className="hover:underline">
              Tavily Search
            </a>
            <a href="https://ai.google.dev" target="_blank" rel="noopener noreferrer" className="hover:underline">
              Gemini Pro
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
