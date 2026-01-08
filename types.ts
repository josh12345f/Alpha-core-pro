
export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface NewsIntel {
  date: string;
  headline: string;
  source: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  impact: string;
  url: string;
}

export interface ScenarioValuation {
  priceTarget: number;
  description: string;
  impliedGrowth: string;
  impliedMargin: string;
}

export interface PeerMetric {
  ticker: string;
  companyName: string;
  marketCap: string;
  peRatio: string;
  evEbitda: string;
  revenueGrowth: string;
  roe: string;
  netMargin: string;
  isTarget?: boolean;
}

export interface Intelligence {
  guidanceShift: string;
  toneAnalysis: string;
  recurringRiskLanguage: string[];
}

export interface MoatAssessment {
  score: number;
  type: 'Wide' | 'Narrow' | 'None';
  drivers: string[];
  multiplePremium: string;
}

export interface CapitalAllocation {
  roicVsWacc: string;
  buybackGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  mAndADiscipline: string;
  dividendSustainability: string;
  score: number;
}

export interface RedFlags {
  earningsQuality: string;
  dilutionRisk: string;
  cashFlowDivergence: string;
  leverageStress: string;
}

export interface MacroSensitivity {
  interestRates: string;
  inflation: string;
  fxExposure: string;
  commodities: string;
}

export interface ResearchReport {
  ticker: string;
  companyName: string;
  exchange: string;
  currentPrice: number;
  fairValueEstimate: number;
  recommendation: 'BUY' | 'HOLD' | 'SELL';
  recommendationRationale: string;
  valuationRange: { low: number; high: number };
  confidenceScore: number;
  moat: MoatAssessment;
  capitalAllocation: CapitalAllocation;
  redFlags: RedFlags;
  intelligence: Intelligence;
  macro: MacroSensitivity;
  newsFeed: NewsIntel[];
  impliedExpectations: {
    impliedRevenueGrowth: string;
    impliedOperatingMargin: string;
    thesis: string;
  };
  scenarios: {
    highGrowth: ScenarioValuation;
    baseCase: ScenarioValuation;
    negativeCase: ScenarioValuation;
  };
  marginOfSafety: string;
  investmentThesis: string;
  historicalPerformance: { 
    year: string; 
    revenue: number; 
    ebitda: number; 
    netIncome: number;
    adjustedNetIncome: number;
    sbcAdjustment: number;
  }[];
  ratios: {
    profitability: { label: string; value: string }[];
    leverage: { label: string; value: string }[];
    efficiency: { label: string; value: string }[];
  };
  peerComparison: PeerMetric[];
  valuationDetails: {
    wacc: string;
    terminalGrowthRate: string;
    dcfAssumptions: string;
  };
  sources: GroundingChunk[];
}

export interface AnalysisState {
  loading: boolean;
  error: string | null;
  report: ResearchReport | null;
}
