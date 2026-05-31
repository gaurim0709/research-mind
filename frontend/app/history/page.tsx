'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import ReportCard from '@/components/ReportCard';
import { ArrowLeft, Cpu, Database, Loader2, BookOpen, Search } from 'lucide-react';

export default function HistoryPage() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Monitor Auth State
  useEffect(() => {
    supabase.auth.getUser().then((res: any) => {
      const data = res?.data;
      if (!data || !data.user) {
        // Not logged in, redirect to home page
        router.push('/');
      } else {
        setUser(data.user);
        fetchUserReports(data.user.id);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      if (!session?.user) {
        router.push('/');
      } else {
        setUser(session.user);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  async function fetchUserReports(userId: string) {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (err) {
      console.error('Error fetching reports from Supabase:', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50/50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans">
      {/* Header bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-zinc-900/70 border-b border-zinc-150 dark:border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-950 rounded-xl group-hover:scale-105 transition duration-150">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
              ResearchMind
            </span>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-1 text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>New Research</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-zinc-200 dark:border-zinc-900 pb-5 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Research History
            </h1>
            <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-1">
              Browse and review your saved reports. Reports are stored in Supabase Cloud.
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg">
            <Database className="w-3.5 h-3.5" />
            <span>Connected to Supabase</span>
          </div>
        </div>

        {/* List of Reports */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-500">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm font-medium">Loading reports...</p>
          </div>
        ) : reports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report) => (
              <ReportCard
                key={report.id}
                id={report.id}
                topic={report.topic}
                createdAt={report.created_at}
                citationsCount={Array.isArray(report.citations) ? report.citations.length : 0}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-zinc-250 dark:border-zinc-800/80 rounded-3xl max-w-lg mx-auto space-y-4">
            <div className="flex justify-center text-zinc-300 dark:text-zinc-700">
              <BookOpen className="w-12 h-12" />
            </div>
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">
              No Saved Reports Yet
            </h3>
            <p className="text-sm text-zinc-400 dark:text-zinc-500 max-w-sm mx-auto px-4">
              Run research on any topic on the home screen and click "Save Report" to persist the analysis here.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-sm font-semibold transition"
              >
                <Search className="w-4 h-4" />
                <span>Start Research</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-900 py-6 mt-16">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
          <p>© {new Date().getFullYear()} ResearchMind. History Portal.</p>
        </div>
      </footer>
    </div>
  );
}
