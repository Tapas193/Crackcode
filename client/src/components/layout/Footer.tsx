import React from 'react';
import { Github, ExternalLink, Code2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-200 bg-[#0f274a] text-slate-300 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Code2 className="w-3.5 h-3.5" />
              </div>
              <span className="font-extrabold text-white tracking-tight text-base">CRACKCODE</span>
            </div>
            <p className="text-xs text-slate-300 max-w-md">
              Targeted DSA interview preparation for 650+ tech companies. Verified question frequencies,
              time-horizon filters, personalized roadmap algorithms, and cross-platform Codeforces mappings.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-300">
            <a
              href="https://github.com/snehasishroy/leetcode-companywise-interview-questions"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Github className="w-4 h-4" />
              <span>Dataset GitHub Repository</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
            <a
              href="https://leetcode.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              LeetCode
            </a>
            <a
              href="https://codeforces.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Codeforces
            </a>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            Dataset snapshot as of <strong className="text-white">July 2026</strong>. Special attribution and credit to{' '}
            <a
              href="https://github.com/snehasishroy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:underline font-semibold"
            >
              Snehasish Roy (@snehasishroy)
            </a>{' '}
            for maintaining the company-wise CSV collection.
          </p>

          <p className="text-slate-400">
            Built for software engineers targeting top tech careers.
          </p>
        </div>
      </div>
    </footer>
  );
};
