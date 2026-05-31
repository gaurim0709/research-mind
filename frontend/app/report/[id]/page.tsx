'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import ReportViewer from '@/components/ReportViewer';
import { Cpu, ArrowLeft, Loader2, FileWarning } from 'lucide-react';

interface ReportPageProps {
  params: Promise<{ id: string }>;
}

export default function ReportPage({ params }: ReportPageProps) {
  // Unwrap Next.js dynamic route params using React.use()
  const { id } = use(params);

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchReport() {
      if (!id) return;
      try {
        setLoading(true);
        // Query the database reports table by ID
        const { data, error: fetchError } = await supabase
          .from('reports')
          .select('*')
          .eq('id', id)
          .single();

        if (fetchError) {
          throw fetchError;
        }

        if (data) {
          setReport(data);
        } else {
          setError('Report not found.');
        }
      } catch (err: any) {
        console.error('Failed to load report:', err);
        setError(err.message || 'An error occurred while loading this report.');
      } finally {
        setLoading(false);
      }
    }

    fetchReport();
  }, [id]);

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

      {/* Main content body */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 flex flex-col justify-center">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-zinc-500">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm font-medium">Fetching report from database...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-16 space-y-4 max-w-md mx-auto">
            <div className="flex justify-center text-zinc-300 dark:text-zinc-700">
              <FileWarning className="w-16 h-16" />
            </div>
            <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-200">
              Oops! Report Unavailable
            </h2>
            <p className="text-sm text-zinc-400 dark:text-zinc-500">
              {error === 'Report not found.'
                ? 'The requested research document could not be found or may have been deleted.'
                : 'You may need to check your database configuration or permissions.'}
            </p>
            <div className="pt-4">
              <Link
                href="/"
                className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-sm font-semibold transition"
              >
                Go to Homepage
              </Link>
            </div>
          </div>
        )}

        {report && !loading && !error && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Link
                href="/history"
                className="text-xs font-semibold text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300 flex items-center gap-1 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to History
              </Link>
            </div>
            <ReportViewer
              topic={report.topic}
              markdown={report.report_markdown}
              citations={report.citations || []}
              savedId={report.id}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-900 py-6 mt-16">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
          <p>© {new Date().getFullYear()} ResearchMind. Shareable Report.</p>
        </div>
      </footer>
    </div>
  );
}
