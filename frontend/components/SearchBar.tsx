'use client';

import React, { useState } from 'react';
import { Search, Loader2, Sparkles } from 'lucide-react';

interface SearchBarProps {
  onSearch: (topic: string) => void;
  isLoading: boolean;
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [topic, setTopic] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim() && !isLoading) {
      onSearch(topic.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">
      <div className="relative flex flex-col items-center group">
        {/* Glow backdrop on focus with multi-color gradient */}
        <div
          className={`absolute -inset-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 rounded-2xl blur-xl transition-all duration-500 ${
            isFocused ? 'opacity-40 scale-100' : 'opacity-15 scale-98 group-hover:opacity-25'
          }`}
        ></div>
        
        <div
          className={`relative flex items-center w-full bg-white/80 dark:bg-zinc-950/90 backdrop-blur-md border rounded-2xl shadow-lg transition-all duration-300 overflow-hidden ${
            isFocused
              ? 'border-indigo-500 ring-2 ring-indigo-500/10 scale-[1.01]'
              : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
          }`}
        >
          {/* Sparkles icon indicating AI search */}
          <div className={`pl-5 transition-colors duration-250 ${isFocused ? 'text-indigo-500' : 'text-zinc-400'}`}>
            {isFocused ? <Sparkles className="w-5 h-5 animate-pulse" /> : <Search className="w-5 h-5" />}
          </div>
          
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={isLoading}
            placeholder="Type any research topic... (e.g. Impact of generative AI on education)"
            className="w-full py-5 px-3 text-base text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 bg-transparent outline-none disabled:opacity-50"
            required
          />

          <div className="pr-3">
            <button
              type="submit"
              disabled={isLoading || !topic.trim()}
              className={`flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-indigo-500/10 active:scale-98 disabled:opacity-40 disabled:hover:from-blue-600 disabled:hover:to-indigo-600 disabled:scale-100 disabled:cursor-not-allowed cursor-pointer`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Researching...</span>
                </>
              ) : (
                <>
                  <span>Research</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
