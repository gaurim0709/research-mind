'use client';

import React from 'react';
import { Loader2, CheckCircle2, Circle, Search, Cpu, PenTool, AlertTriangle } from 'lucide-react';

export type AgentStep = 'idle' | 'running' | 'completed' | 'error';

interface AgentProgressProps {
  searchStep: AgentStep;
  analystStep: AgentStep;
  writerStep: AgentStep;
  statusMessage: string;
}

export default function AgentProgress({
  searchStep,
  analystStep,
  writerStep,
  statusMessage,
}: AgentProgressProps) {
  const steps = [
    {
      id: 'search',
      name: 'Agent 1: Web Search Agent',
      description: 'Crawls Tavily Search API for 6+ relevant sources',
      status: searchStep,
      icon: Search,
      accentColor: 'from-blue-500 to-cyan-500',
      ringColor: 'ring-blue-500/10',
      textColor: 'text-blue-500 dark:text-blue-400',
    },
    {
      id: 'analyst',
      name: 'Agent 2: Insights Analyst Agent',
      description: 'Aggregates content, extracts patterns, and clusters findings using Gemini',
      status: analystStep,
      icon: Cpu,
      accentColor: 'from-indigo-500 to-purple-500',
      ringColor: 'ring-indigo-500/10',
      textColor: 'text-indigo-500 dark:text-indigo-400',
    },
    {
      id: 'writer',
      name: 'Agent 3: Synthesis Writer Agent',
      description: 'Structures a clean report with proper inline citation links using Gemini',
      status: writerStep,
      icon: PenTool,
      accentColor: 'from-purple-500 to-pink-500',
      ringColor: 'ring-purple-500/10',
      textColor: 'text-purple-500 dark:text-purple-400',
    },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto bg-white/70 dark:bg-zinc-950/80 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-8 shadow-md">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
          Multi-Agent Active Pipeline
        </h3>
        
        {/* Simple active pulsating indicator */}
        {(searchStep === 'running' || analystStep === 'running' || writerStep === 'running') && (
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
          </span>
        )}
      </div>

      <div className="space-y-6">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isLast = idx === steps.length - 1;

          // Determine visual states
          const isIdle = step.status === 'idle';
          const isRunning = step.status === 'running';
          const isCompleted = step.status === 'completed';
          const isError = step.status === 'error';

          let borderClass = 'border-zinc-150 dark:border-zinc-900 bg-white/40 dark:bg-zinc-950/40';
          let iconContainerClass = 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-600';
          let titleClass = 'text-zinc-400 dark:text-zinc-650';

          if (isRunning) {
            borderClass = 'border-indigo-500/40 dark:border-indigo-500/30 bg-gradient-to-r from-indigo-50/20 to-purple-50/20 dark:from-indigo-950/5 dark:to-purple-950/5 shadow-sm';
            iconContainerClass = `bg-gradient-to-br ${step.accentColor} text-white shadow-md shadow-indigo-500/10`;
            titleClass = 'text-zinc-900 dark:text-white font-semibold';
          } else if (isCompleted) {
            borderClass = 'border-emerald-500/20 dark:border-emerald-500/10 bg-emerald-50/10 dark:bg-emerald-950/5';
            iconContainerClass = 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400';
            titleClass = 'text-zinc-700 dark:text-zinc-300 font-medium';
          } else if (isError) {
            borderClass = 'border-red-500/30 bg-red-50/10 dark:bg-red-950/5';
            iconContainerClass = 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400';
            titleClass = 'text-red-600 dark:text-red-400 font-semibold';
          }

          return (
            <div key={step.id} className="relative">
              {/* Central connection line */}
              {!isLast && (
                <div
                  className={`absolute left-8 top-14 w-0.5 h-10 -ml-[1px] transition-all duration-500 ${
                    isCompleted
                      ? 'bg-gradient-to-b from-emerald-500 to-zinc-200 dark:from-emerald-700 dark:to-zinc-800'
                      : isRunning
                      ? 'bg-gradient-to-b from-indigo-500/40 to-zinc-100 dark:from-indigo-700/40 dark:to-zinc-900'
                      : 'bg-zinc-200 dark:bg-zinc-900'
                  }`}
                />
              )}

              <div
                className={`flex gap-5 p-5 border rounded-2xl transition-all duration-300 ${borderClass}`}
              >
                {/* Left side circular icon container */}
                <div className="flex items-center justify-center">
                  <div
                    className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${iconContainerClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                {/* Right side data columns */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={`text-sm tracking-wide ${titleClass}`}>{step.name}</p>
                    
                    {/* Stepper Status Badge */}
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      {isIdle && (
                        <span className="text-zinc-400 flex items-center gap-1">
                          <Circle className="w-3.5 h-3.5" />
                          <span>Idle</span>
                        </span>
                      )}
                      {isRunning && (
                        <span className={`${step.textColor} flex items-center gap-1 animate-pulse`}>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Active</span>
                        </span>
                      )}
                      {isCompleted && (
                        <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Complete</span>
                        </span>
                      )}
                      {isError && (
                        <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Failed</span>
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {statusMessage && (
        <div className="mt-8 p-4 bg-zinc-50/50 dark:bg-zinc-900/40 rounded-2xl border border-zinc-150 dark:border-zinc-800 text-center shadow-inner">
          <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 animate-pulse">
            ⚡ {statusMessage}
          </p>
        </div>
      )}
    </div>
  );
}
