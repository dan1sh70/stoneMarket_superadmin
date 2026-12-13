import React from 'react';

interface PageSkeletonProps {
  variant?: 'table' | 'cards' | 'detail' | 'dashboard';
  rows?: number;
}

export const PageSkeleton: React.FC<PageSkeletonProps> = ({
  variant = 'table',
  rows = 6
}) => {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="bg-white p-5 rounded-2xl border border-surface-border shadow-card space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 bg-slate-200 rounded-full" />
              <div className="h-4 w-16 bg-slate-200 rounded-full" />
            </div>
            <div className="space-y-2">
              <div className="h-5 w-3/4 bg-slate-200 rounded-lg" />
              <div className="h-3 w-1/2 bg-slate-100 rounded-lg" />
            </div>
            <div className="h-16 bg-slate-100 rounded-xl" />
            <div className="flex gap-2 pt-2">
              <div className="h-8 flex-1 bg-slate-200 rounded-xl" />
              <div className="h-8 flex-1 bg-slate-100 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="space-y-6 max-w-6xl mx-auto animate-pulse">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-slate-200 rounded-xl" />
          <div className="space-y-2">
            <div className="h-6 w-64 bg-slate-200 rounded-lg" />
            <div className="h-3 w-48 bg-slate-100 rounded-lg" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-surface-border p-6 space-y-4">
          <div className="h-5 w-48 bg-slate-200 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-surface-border p-6 space-y-4">
          <div className="h-5 w-40 bg-slate-200 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-48 bg-slate-100 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'dashboard') {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-surface-border h-28 space-y-3">
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="h-7 w-16 bg-slate-200 rounded-lg" />
              <div className="h-3 w-32 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-surface-border p-6 h-72" />
      </div>
    );
  }

  // Default: table skeleton
  return (
    <div className="bg-white rounded-2xl border border-surface-border overflow-hidden animate-pulse">
      <div className="p-4 border-b border-surface-border flex items-center justify-between">
        <div className="h-4 w-40 bg-slate-200 rounded" />
        <div className="h-8 w-56 bg-slate-100 rounded-xl" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center space-x-3 flex-1">
              <div className="w-8 h-8 rounded-full bg-slate-200 shrink-0" />
              <div className="space-y-1.5 flex-1 max-w-xs">
                <div className="h-3.5 w-3/4 bg-slate-200 rounded" />
                <div className="h-2.5 w-1/2 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="h-3.5 w-24 bg-slate-100 rounded hidden sm:block" />
            <div className="h-5 w-16 bg-slate-200 rounded-full" />
            <div className="h-7 w-20 bg-slate-100 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
};
