'use client';

import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, Save, Share2, ExternalLink } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

interface Citation {
  index: number;
  title: string;
  url: string;
}

interface ReportViewerProps {
  topic: string;
  markdown: string;
  citations: Citation[];
  onSaveSuccess?: (reportId: string) => void;
  savedId?: string;
}

export default function ReportViewer({
  topic,
  markdown,
  citations,
  onSaveSuccess,
  savedId,
}: ReportViewerProps) {
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [localSavedId, setLocalSavedId] = useState<string | undefined>(savedId);
  const [user, setUser] = useState<any>(null);

  // Sync savedId prop changes
  useEffect(() => {
    setLocalSavedId(savedId);
  }, [savedId]);

  // Check if user is authenticated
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

  // Pre-process markdown to convert [1], [2] into markdown links [[1]](url)
  const processMarkdown = (text: string) => {
    let result = text;
    citations.forEach((cit) => {
      // Find [1] and replace with [[1]](url)
      // Regex avoids replacing it if it is already part of a markdown link
      const regex = new RegExp(`\\[${cit.index}\\](?!\\])`, 'g');
      result = result.replace(regex, `[[${cit.index}]](${cit.url})`);
    });
    return result;
  };

  const processedMarkdown = processMarkdown(markdown);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('reports')
        .insert({
          user_id: user.id,
          topic,
          report_markdown: markdown,
          citations,
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setLocalSavedId(data.id);
        if (onSaveSuccess) {
          onSaveSuccess(data.id);
        }
      }
    } catch (err) {
      console.error('Error saving report to Supabase:', err);
      alert('Failed to save report. Please check database permissions or try again.');
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/report/${localSavedId}` : '';

  const handleShare = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    alert('Shareable report link copied to clipboard!');
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Report Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
            Synthesized Report
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy as Markdown</span>
              </>
            )}
          </button>

          {/* Save Button (Authenticated Users) */}
          {user ? (
            localSavedId ? (
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 transition cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Link</span>
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-lg text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Report'}</span>
              </button>
            )
          ) : (
            <span className="text-xs text-zinc-400 dark:text-zinc-500 italic">
              Log in with Google to save & share
            </span>
          )}
        </div>
      </div>

      {/* Markdown Content */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900 rounded-3xl p-8 md:p-12 shadow-sm">
        <article className="prose prose-zinc max-w-none dark:prose-invert prose-headings:font-semibold prose-h1:text-3xl prose-h2:text-xl prose-p:leading-relaxed prose-li:my-1 text-zinc-800 dark:text-zinc-200">
          <ReactMarkdown
            components={{
              a: ({ href, children, ...props }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 font-semibold no-underline inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                  {...props}
                >
                  {children}
                  <ExternalLink className="w-2.5 h-2.5 inline-block opacity-70" />
                </a>
              ),
            }}
          >
            {processedMarkdown}
          </ReactMarkdown>
        </article>
      </div>

      {/* Citations Footer Section */}
      {citations.length > 0 && (
        <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl p-6">
          <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-4">
            Sources & References
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {citations.map((cit) => (
              <li
                key={cit.index}
                className="flex items-start gap-3 bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 p-3.5 rounded-xl hover:shadow-sm transition"
              >
                <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  {cit.index}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                    {cit.title}
                  </p>
                  <a
                    href={cit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-500 dark:text-blue-400 hover:underline flex items-center gap-1 mt-1 break-all cursor-pointer"
                  >
                    <span>{cit.url}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
