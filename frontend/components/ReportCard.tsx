'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, ChevronRight, FileText } from 'lucide-react';

interface ReportCardProps {
  id: string;
  topic: string;
  createdAt: string;
  citationsCount: number;
}

export default function ReportCard({ id, topic, createdAt, citationsCount }: ReportCardProps) {
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Link
      href={`/report/${id}`}
      className="group flex flex-col justify-between p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-700 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200"
    >
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400">
            <FileText className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
            {citationsCount} {citationsCount === 1 ? 'source' : 'sources'}
          </span>
        </div>

        <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-150 group-hover:text-zinc-900 dark:group-hover:text-white transition line-clamp-2">
          {topic}
        </h3>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-900 mt-6 pt-4 text-xs text-zinc-400 dark:text-zinc-500">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDate(createdAt)}</span>
        </div>

        <div className="flex items-center gap-0.5 text-zinc-600 dark:text-zinc-400 group-hover:translate-x-0.5 transition duration-150 font-medium">
          <span>Read report</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
}
