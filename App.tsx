
import React, { useState, useMemo } from 'react';
import { generateEquityResearch } from './services/geminiService';
import { AnalysisState, ResearchReport, NewsIntel } from './types';
import { Metric, Section } from './components/FinancialCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, LineChart, Line } from 'recharts';

const App: React.FC = () => {
  const [ticker, setTicker] = useState('');
  const [state, setState] = useState<AnalysisState>({
    loading: false,
    error: null,
    report: null,
  });

  // Interactive Simulation Engine
  const [stressWacc, setStressWacc] = useState<number>(0);
  const [stressGrowth, setStressGrowth] = useState<number>(0);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;
    setState({ ...state, loading: true, error: null });
    try {
      const data = await generateEquityResearch(ticker.toUpperCase());
      setState({ loading: false, error: null, report: data });
      // Sync simulators with model defaults
      const waccVal = parseFloat(data.valuationDetails.wacc.replace(/[^0-9.]/g, '')) || 8.5;
      const growthVal = parseFloat(data.valuationDetails.terminalGrowthRate.replace(/[^0-9.]/g, '')) || 2.0;
      setStressWacc(waccVal);
      setStressGrowth(growthVal);
    } catch (err: any) {
      setState({ loading: false, error: err.message, report: null });
    }
  };

  const simulatedFairValue = useMemo(() => {
    if (!state.report) return 0;
    const baseVal = state.report.fairValueEstimate;
    const baseWacc = parseFloat(state.report.valuationDetails.wacc.replace(/[^0-9.]/g, '')) || 8.5;
    const baseGrowth = parseFloat(state.report.valuationDetails.terminalGrowthRate.replace(/[^0-9.]/g, '')) || 2.0;
    
    // Sensitivity: DCF is proportional to 1/(WACC - g)
    const baseSpread = baseWacc - baseGrowth;
    const currentSpread = stressWacc - stressGrowth;
    const scaling = baseSpread / Math.max(0.1, currentSpread);
    return Math.max(0, Math.round(baseVal * scaling * 100) / 100);
  }, [stressWacc, stressGrowth, state.report]);

  const getRecStyles = (rec?: string) => {
    if (rec === 'BUY') return 'text-emerald-400 border-emerald-500 bg-emerald-500/5';
    if (rec === 'HOLD') return 'text-amber-400 border-amber-500 bg-amber-500/5';
    if (rec === 'SELL') return 'text-red-400 border-red-500 bg-red-500/5';
    return 'text-slate-500 border-slate-700 bg-slate-900';
  };

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-10 font-sans">
      {/* Terminal Header */}
      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-10 gap-8 border-b border-slate-800 pb-10">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-emerald-500/20">
            <svg className="w-10 h-10 text-slate-950" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5-10-5-10 5z"/></svg>
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-white">
              ALPHACORE <span className="text-emerald-500 tracking-normal">PRO</span>
            </h1>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Forensic Research Suite • News & Ratings Integrated
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex w-full xl:w-auto gap-4">
          <div className="relative flex-grow xl:flex-grow-0">
            <input
              type="text"
              placeholder="ENTER GLOBAL TICKER (e.g. SNAP, 700.HK, ASML)"
              className="bg-slate-900 border-2 border-slate-800 rounded-2xl px-8 py-4 text-slate-100 focus:outline-none focus:border-emerald-500/50 w-full xl:w-[400px] font-black uppercase tracking-widest transition-all text-sm placeholder:text-slate-700"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[8px] font-black text-slate-700 uppercase">Universal Exchange Search</div>
          </div>
          <button
            type="submit"
            disabled={state.loading}
            className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 disabled:bg-slate-800 text-white px-12 py-4 rounded-2xl font-black text-sm uppercase transition-all shadow-xl shadow-emerald-900/40"
          >
            {state.loading ? 'Forensic Audit...' : 'Execute Analysis'}
          </button>
        </form>
      </header>

      {state.error && (
        <div className="bg-red-950/40 border-2 border-red-500/30 text-red-200 p-8 rounded-3xl mb-10 flex items-center gap-6 shadow-2xl shadow-red-900/10">
          <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center text-2xl font-black">!</div>
          <div className="flex-grow">
            <h3 className="font-black uppercase tracking-widest text-xs text-red-400 mb-1">Analysis Halted</h3>
            <p className="font-bold">{state.error}</p>
          </div>
        </div>
      )}

      {state.loading && (
        <div className="flex flex-col items-center justify-center py-40 space-y-8">
          <div className="relative w-32 h-32">
            <div className="absolute inset-0 border-8 border-slate-800 rounded-full"></div>
            <div className="absolute inset-0 border-8 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-4 border-4 border-cyan-500/20 border-b-transparent rounded-full animate-spin-slow"></div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-slate-100 font-black uppercase tracking-widest text-2xl">Forensic Audit in Progress</p>
            <p className="text-slate-500 text-sm font-bold animate-pulse">Scraping SEC EDGAR • Aggregating Live News • Calculating DCF...</p>
          </div>
        </div>
      )}

      {state.report && !state.loading && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-10 duration-1000">
          
          {/* Executive KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6">
            <ScoreCard label="Rating" value={state.report.recommendation} sub="Analyst Rating" color={state.report.recommendation === 'BUY' ? 'text-emerald-400' : state.report.recommendation === 'HOLD' ? 'text-amber-400' : 'text-red-400'} />
            <ScoreCard label="Confidence" value={`${state.report.confidenceScore}%`} sub="Data Integrity Factor" color="text-cyan-400" />
            <ScoreCard label="Moat Integrity" value={state.report.moat.type} sub={`${state.report.moat.score}/10 Advantage`} color="text-indigo-400" />
            <ScoreCard label="Cap Allocation" value={state.report.capitalAllocation.buybackGrade} sub="Mgt Discipline Grade" color="text-fuchsia-400" />
            <ScoreCard label="Reverse Growth" value={state.report.impliedExpectations.impliedRevenueGrowth} sub="Market Priced-In CAGR" color="text-amber-400" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
            {/* Primary Analysis Pillar */}
            <div className="xl:col-span-2 space-y-10">
              <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-10 relative overflow-hidden shadow-2xl backdrop-blur-sm">
                <div className="absolute top-0 right-0 p-10">
                  <div className={`flex flex-col items-center px-8 py-4 rounded-2xl font-black border-2 tracking-widest ${getRecStyles(state.report.recommendation)}`}>
                    <span className="text-xs opacity-60 mb-1 uppercase tracking-widest">Recommendation</span>
                    <span className="text-3xl">{state.report.recommendation}</span>
                  </div>
                </div>
                
                <div className="mb-10">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
                    <h2 className="text-5xl font-black text-white tracking-tighter">{state.report.companyName}</h2>
                    <div className="flex gap-2">
                      <span className="text-[10px] bg-slate-800 px-4 py-1.5 rounded-full text-slate-400 font-black tracking-widest uppercase border border-slate-700">{state.report.ticker}</span>
                      <span className="text-[10px] bg-emerald-500/10 px-4 py-1.5 rounded-full text-emerald-400 font-black tracking-widest uppercase border border-emerald-500/20">{state.report.exchange}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-10">
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-2">Spot Price</p>
                      <p className="text-4xl font-black text-white">${state.report.currentPrice.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-emerald-500 tracking-[0.3em] mb-2">Forensic Target</p>
                      <p className="text-4xl font-black text-emerald-400">${state.report.fairValueEstimate.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-2">MoS Alpha</p>
                      <p className="text-4xl font-black text-slate-400">{state.report.marginOfSafety}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800/60 pt-10">
                  <div className="mb-8 p-6 bg-slate-950/80 rounded-3xl border border-slate-800/80 shadow-inner">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 mb-3 tracking-widest">Rating Rationale</h4>
                    <p className="text-lg text-slate-200 font-bold leading-relaxed italic">"{state.report.recommendationRationale}"</p>
                  </div>
                  <h3 className="text-xs font-black uppercase text-emerald-400 mb-6 tracking-widest">Investment Thesis & Forensic Audit Summary</h3>
                  <div className="text-slate-400 text-sm leading-[2.2] whitespace-pre-wrap font-medium">{state.report.investmentThesis}</div>
                </div>
              </div>

              {/* Stress Test Module */}
              <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] p-10 shadow-inner">
                <div className="flex justify-between items-center mb-12">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-2xl">⚙️</div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">Stress Test Simulator</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-slate-500 mb-1">Dynamic Target (Live)</p>
                    <p className="text-4xl font-black text-emerald-400 tracking-tighter">${simulatedFairValue.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                  <div className="space-y-8">
                    <div className="flex justify-between items-end">
                      <label className="text-xs font-black uppercase text-slate-400 tracking-[0.2em]">Required Return (WACC)</label>
                      <span className="text-lg font-black text-cyan-400 font-mono">{stressWacc.toFixed(2)}%</span>
                    </div>
                    <input 
                      type="range" min="4" max="25" step="0.1" 
                      value={stressWacc} 
                      onChange={(e) => setStressWacc(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-full appearance-none cursor-pointer"
                    />
                  </div>
                  <div className="space-y-8">
                    <div className="flex justify-between items-end">
                      <label className="text-xs font-black uppercase text-slate-400 tracking-[0.2em]">Terminal CAGR Growth</label>
                      <span className="text-lg font-black text-cyan-400 font-mono">{stressGrowth.toFixed(2)}%</span>
                    </div>
                    <input 
                      type="range" min="-10" max="15" step="0.1" 
                      value={stressGrowth} 
                      onChange={(e) => setStressGrowth(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-full appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Intelligence & News Matrix */}
            <div className="space-y-10">
              {/* Market Intelligence Feed */}
              <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl">
                <h3 className="text-xs font-black uppercase text-cyan-500 mb-8 tracking-[0.3em] flex items-center gap-3">
                  📡 Live News Intel Feed
                </h3>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {state.report.newsFeed.map((news, i) => (
                    <NewsCard key={i} news={news} />
                  ))}
                  {state.report.newsFeed.length === 0 && (
                    <p className="text-slate-500 text-xs italic p-4 text-center">No high-impact news identified in 30d window.</p>
                  )}
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl">
                <h3 className="text-xs font-black uppercase text-red-500 mb-8 tracking-[0.3em] flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                  Forensic Red-Flag Audit
                </h3>
                <div className="space-y-6">
                  <FlagItem label="Earnings Quality" text={state.report.redFlags.earningsQuality} />
                  <FlagItem label="Shareholder Dilution" text={state.report.redFlags.dilutionRisk} />
                  <FlagItem label="Cash Flow Divergence" text={state.report.redFlags.cashFlowDivergence} />
                  <FlagItem label="Leverage Stress" text={state.report.redFlags.leverageStress} />
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl">
                <h3 className="text-xs font-black uppercase text-emerald-500 mb-8 tracking-[0.3em] flex items-center gap-3">
                  🏢 Filing Intelligence
                </h3>
                <div className="space-y-6">
                  <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-inner">
                    <p className="text-[10px] font-black text-slate-500 uppercase mb-3 tracking-widest">Guidance & Tone Analysis</p>
                    <p className="text-sm text-slate-300 font-bold leading-relaxed">{state.report.intelligence.guidanceShift}</p>
                    <p className="text-[10px] text-slate-500 mt-4 border-t border-slate-800 pt-4 font-medium italic">
                      Sentiment: {state.report.intelligence.toneAnalysis}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Peer Matrix Expanded */}
          <Section title="Auditable Global Peer Multiples">
            <div className="col-span-full bg-slate-900/30 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl backdrop-blur-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-slate-950/80 border-b border-slate-800 uppercase tracking-[0.3em] text-slate-500">
                    <tr>
                      <th className="px-10 py-6">Entity</th>
                      <th className="px-10 py-6 text-center">Market Cap</th>
                      <th className="px-10 py-6 text-center">P/E (Adj)</th>
                      <th className="px-10 py-6 text-center">EV/EBITDA</th>
                      <th className="px-10 py-6 text-center">TTM Growth</th>
                      <th className="px-10 py-6 text-center">ROE</th>
                      <th className="px-10 py-6 text-center">Net Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50 text-slate-300 font-bold">
                    {state.report.peerComparison.map((p, i) => (
                      <tr key={i} className={`hover:bg-slate-800/30 transition-all ${p.isTarget ? 'bg-emerald-500/5 text-slate-100' : ''}`}>
                        <td className="px-10 py-5">
                          <div className="flex items-center gap-3">
                            {p.companyName}
                            <span className="text-[9px] font-mono text-slate-500">{p.ticker}</span>
                            {p.isTarget && <span className="bg-emerald-500 text-slate-950 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">Target</span>}
                          </div>
                        </td>
                        <td className="px-10 py-5 text-center">{p.marketCap}</td>
                        <td className="px-10 py-5 text-center">{p.peRatio}</td>
                        <td className="px-10 py-5 text-center">{p.evEbitda}</td>
                        <td className="px-10 py-5 text-center text-emerald-400">{p.revenueGrowth}</td>
                        <td className="px-10 py-5 text-center text-cyan-400">{p.roe}</td>
                        <td className="px-10 py-5 text-center">{p.netMargin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Section>

          {/* Historical Performance Charts Pillar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl">
              <h3 className="text-xs font-black uppercase text-slate-500 mb-10 tracking-[0.3em] text-center">Reported Net Income vs Forensic Adjusted Earnings</h3>
              <div className="h-[450px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={state.report.historicalPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="year" stroke="#475569" fontSize={10} fontVariant="bold" />
                    <YAxis stroke="#475569" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px' }} />
                    <Legend verticalAlign="top" height={50} iconType="circle" />
                    <Line type="monotone" dataKey="netIncome" name="Reported Net Income" stroke="#64748b" strokeWidth={1} dot={false} strokeDasharray="5 5" />
                    <Line type="monotone" dataKey="adjustedNetIncome" name="Forensic Adjusted" stroke="#10b981" strokeWidth={5} dot={{ fill: '#10b981', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl">
              <h3 className="text-xs font-black uppercase text-slate-500 mb-10 tracking-[0.3em] text-center">SBC Normalization Analysis</h3>
              <div className="h-[450px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={state.report.historicalPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="year" stroke="#475569" fontSize={10} />
                    <YAxis stroke="#475569" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px' }} />
                    <Bar dataKey="revenue" name="Total Revenue" fill="#1e293b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="sbcAdjustment" name="Normalized SBC Impact" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Audit Log / Sources */}
          <footer className="pt-24 pb-16 border-t border-slate-800 text-slate-600 text-[10px] leading-relaxed flex flex-col md:flex-row justify-between items-start gap-12 font-mono">
            <div className="max-w-xl space-y-6">
              <h4 className="font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Forensic Verification Audit Log</h4>
              <div className="grid grid-cols-1 gap-3">
                {state.report.sources.map((s, i) => s.web && (
                  <a key={i} href={s.web.uri} target="_blank" className="flex items-center gap-4 group transition-all">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    <span className="group-hover:text-emerald-400 transition-colors">[{i + 1}] SEC FILING / IR SOURCE: {s.web.title}</span>
                  </a>
                ))}
              </div>
            </div>
            <div className="text-right space-y-3 opacity-60">
              <p className="font-black uppercase tracking-[0.3em] text-slate-500">System Trace</p>
              <p>Valuation Engine: AlphaCore Deep-V3.2</p>
              <p>Calculation Framework: Multi-Stage Discrete DCF</p>
              <p className="mt-8 text-[8px] tracking-normal">© {new Date().getFullYear()} ALPHACORE PRO RESEARCH. NOT FINANCIAL ADVICE.</p>
            </div>
          </footer>
        </div>
      )}

      {/* Landing State Placeholder */}
      {!state.report && !state.loading && (
        <div className="py-40 flex flex-col items-center justify-center text-center">
          <div className="w-32 h-32 bg-emerald-500/5 border-2 border-emerald-500/20 rounded-[2.5rem] flex items-center justify-center mb-12 rotate-12 animate-float shadow-2xl shadow-emerald-500/10 backdrop-blur-sm">
            <span className="text-5xl">📊</span>
          </div>
          <h2 className="text-6xl font-black text-white tracking-tighter mb-6">The Institutional <br/>Forensic suite.</h2>
          <p className="text-slate-500 max-w-3xl text-xl leading-relaxed mb-16 font-medium">
            AlphaCore Pro normalizes adjusted earnings, aggregates high-impact news, and executes real-time reverse DCF modeling for any global stock.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 w-full max-w-5xl">
            <FeatureBox icon="🕵️" title="Forensic Normalization" desc="We strip out SBC, M&A charges, and one-time items to find true FCF." />
            <FeatureBox icon="📡" title="Live News Intel" desc="Real-time sentiment and impact tracking for the latest market events." />
            <FeatureBox icon="⚖️" title="Rating Engine" desc="Institutional BUY/HOLD/SELL calls based on margin of safety targets." />
          </div>
        </div>
      )}
    </div>
  );
};

const ScoreCard = ({ label, value, sub, color }: { label: string, value: string, sub: string, color: string }) => (
  <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl hover:border-slate-700 transition-all flex flex-col items-center text-center backdrop-blur-md group">
    <span className="text-[10px] font-black uppercase text-slate-600 tracking-[0.4em] mb-4">{label}</span>
    <span className={`text-5xl font-black ${color} tracking-tighter`}>{value}</span>
    <span className="text-[10px] font-bold text-slate-600 uppercase mt-4 tracking-widest">{sub}</span>
  </div>
);

const FeatureBox = ({ icon, title, desc }: { icon: string, title: string, desc: string }) => (
  <div className="p-10 bg-slate-900/30 border border-slate-800 rounded-[2.5rem] text-left hover:bg-slate-900/50 hover:border-emerald-500/30 transition-all shadow-xl group">
    <div className="text-4xl mb-6">{icon}</div>
    <h4 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-4">{title}</h4>
    <p className="text-xs text-slate-500 leading-loose font-medium">{desc}</p>
  </div>
);

const FlagItem = ({ label, text }: { label: string, text: string }) => (
  <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 hover:border-red-500/30 transition-all group shadow-inner">
    <p className="text-[10px] font-black text-slate-600 uppercase mb-2 tracking-widest group-hover:text-red-400 transition-colors">{label}</p>
    <p className="text-[11px] text-slate-400 leading-loose italic font-medium">{text}</p>
  </div>
);

const NewsCard = ({ news }: { news: NewsIntel }) => {
  const sentimentColor = news.sentiment === 'Positive' ? 'text-emerald-400' : news.sentiment === 'Negative' ? 'text-red-400' : 'text-slate-400';
  const sentimentBg = news.sentiment === 'Positive' ? 'bg-emerald-500/10 border-emerald-500/20' : news.sentiment === 'Negative' ? 'bg-red-500/10 border-red-500/20' : 'bg-slate-500/10 border-slate-500/20';

  return (
    <div className="p-5 bg-slate-950/80 rounded-2xl border border-slate-800/80 hover:border-cyan-500/30 transition-all group">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[9px] font-mono text-slate-500 uppercase">{news.date} • {news.source}</span>
        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase border ${sentimentBg} ${sentimentColor}`}>{news.sentiment}</span>
      </div>
      <h4 className="text-[11px] font-bold text-slate-200 mb-2 leading-snug group-hover:text-cyan-400 transition-colors">
        <a href={news.url} target="_blank" rel="noopener noreferrer">{news.headline}</a>
      </h4>
      <p className="text-[10px] text-slate-500 italic leading-relaxed border-t border-slate-800/50 pt-2 mt-2">
        <span className="font-black text-slate-600 uppercase text-[8px] tracking-widest mr-2">Impact:</span>
        {news.impact}
      </p>
    </div>
  );
};

export default App;
