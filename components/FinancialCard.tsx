
import React from 'react';

interface MetricProps {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export const Metric: React.FC<MetricProps> = ({ label, value, highlight }) => (
  <div className={`p-4 rounded-lg bg-slate-900 border border-slate-800 flex justify-between items-center ${highlight ? 'border-emerald-500/50' : ''}`}>
    <span className="text-slate-400 text-sm font-medium">{label}</span>
    <span className={`font-bold ${highlight ? 'text-emerald-400' : 'text-slate-100'}`}>{value}</span>
  </div>
);

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({ title, children }) => (
  <section className="mb-8">
    <h2 className="text-xl font-semibold mb-4 text-emerald-400 border-b border-slate-800 pb-2">{title}</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {children}
    </div>
  </section>
);
