
import { GoogleGenAI, Type } from "@google/genai";
import { ResearchReport, GroundingChunk } from "../types";

export const generateEquityResearch = async (ticker: string): Promise<ResearchReport> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Act as a senior director of institutional equity research at a Tier-1 investment bank. Perform a deep-dive forensic valuation for the stock: ${ticker}. 
  This analysis must support all global public companies on any exchange (e.g., SNAP on NYSE, 700 on HKEX, ASML on Euronext).

  CRITICAL ANALYTICAL REQUIREMENTS:
  1. RECOMMENDATION & RATIONALE: Provide a clear institutional rating (BUY, HOLD, SELL) and a succinct 1-sentence rationale. 
     - BUY if Current Price < Fair Value by >15%.
     - SELL if Current Price > Fair Value.
     - HOLD if the spread is narrow.
  2. LIVE NEWS INTEL: Identify 5-8 most recent (last 30 days) high-impact news items. For each, determine sentiment (Positive, Neutral, Negative) and state its specific impact on valuation.
  3. NORMALIZATION: Adjust earnings for stock-based compensation (SBC), one-time charges, and restructuring costs.
  4. WHAT HAS TO BE TRUE ENGINE: Perform a reverse DCF. Calculate exactly what Revenue Growth and Operating Margins the CURRENT market price implies.
  5. FILING INTELLIGENCE: Detect guidance shifts, management tone changes (from transcripts), and recurring risk language.
  6. CAPITAL ALLOCATION: Grade management on ROIC vs WACC spread, buyback timing/efficiency, and dividend sustainability.
  7. RED FLAG AUDIT: Detect aggressive revenue recognition, earnings-to-cashflow divergence, and dilution trends.
  8. COMPETITIVE MOAT: Classify competitive advantages (Wide, Narrow, None) and link them to terminal multiples.
  9. AUDITABLE SOURCES: Use Google Search to find and cite direct links to the latest SEC EDGAR filings (10-K, 10-Q) or international equivalents.

  Ensure ALL data points, historical figures, and news items are extracted accurately from real public filings and news sources. Never fabricate.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ticker: { type: Type.STRING },
          companyName: { type: Type.STRING },
          exchange: { type: Type.STRING },
          currentPrice: { type: Type.NUMBER },
          fairValueEstimate: { type: Type.NUMBER },
          recommendation: { type: Type.STRING },
          recommendationRationale: { type: Type.STRING },
          valuationRange: {
            type: Type.OBJECT,
            properties: {
              low: { type: Type.NUMBER },
              high: { type: Type.NUMBER }
            }
          },
          confidenceScore: { type: Type.NUMBER },
          moat: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              type: { type: Type.STRING },
              drivers: { type: Type.ARRAY, items: { type: Type.STRING } },
              multiplePremium: { type: Type.STRING }
            }
          },
          capitalAllocation: {
            type: Type.OBJECT,
            properties: {
              roicVsWacc: { type: Type.STRING },
              buybackGrade: { type: Type.STRING },
              mAndADiscipline: { type: Type.STRING },
              dividendSustainability: { type: Type.STRING },
              score: { type: Type.NUMBER }
            }
          },
          redFlags: {
            type: Type.OBJECT,
            properties: {
              earningsQuality: { type: Type.STRING },
              dilutionRisk: { type: Type.STRING },
              cashFlowDivergence: { type: Type.STRING },
              leverageStress: { type: Type.STRING }
            }
          },
          newsFeed: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                headline: { type: Type.STRING },
                source: { type: Type.STRING },
                sentiment: { type: Type.STRING },
                impact: { type: Type.STRING },
                url: { type: Type.STRING }
              }
            }
          },
          intelligence: {
            type: Type.OBJECT,
            properties: {
              guidanceShift: { type: Type.STRING },
              toneAnalysis: { type: Type.STRING },
              recurringRiskLanguage: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          macro: {
            type: Type.OBJECT,
            properties: {
              interestRates: { type: Type.STRING },
              inflation: { type: Type.STRING },
              fxExposure: { type: Type.STRING },
              commodities: { type: Type.STRING }
            }
          },
          impliedExpectations: {
            type: Type.OBJECT,
            properties: {
              impliedRevenueGrowth: { type: Type.STRING },
              impliedOperatingMargin: { type: Type.STRING },
              thesis: { type: Type.STRING }
            }
          },
          scenarios: {
            type: Type.OBJECT,
            properties: {
              highGrowth: {
                type: Type.OBJECT,
                properties: {
                  priceTarget: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  impliedGrowth: { type: Type.STRING },
                  impliedMargin: { type: Type.STRING }
                }
              },
              baseCase: {
                type: Type.OBJECT,
                properties: {
                  priceTarget: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  impliedGrowth: { type: Type.STRING },
                  impliedMargin: { type: Type.STRING }
                }
              },
              negativeCase: {
                type: Type.OBJECT,
                properties: {
                  priceTarget: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  impliedGrowth: { type: Type.STRING },
                  impliedMargin: { type: Type.STRING }
                }
              }
            }
          },
          marginOfSafety: { type: Type.STRING },
          investmentThesis: { type: Type.STRING },
          historicalPerformance: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                year: { type: Type.STRING },
                revenue: { type: Type.NUMBER },
                ebitda: { type: Type.NUMBER },
                netIncome: { type: Type.NUMBER },
                adjustedNetIncome: { type: Type.NUMBER },
                sbcAdjustment: { type: Type.NUMBER }
              }
            }
          },
          ratios: {
            type: Type.OBJECT,
            properties: {
              profitability: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, value: { type: Type.STRING } } } },
              leverage: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, value: { type: Type.STRING } } } },
              efficiency: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, value: { type: Type.STRING } } } }
            }
          },
          peerComparison: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                ticker: { type: Type.STRING },
                companyName: { type: Type.STRING },
                marketCap: { type: Type.STRING },
                peRatio: { type: Type.STRING },
                evEbitda: { type: Type.STRING },
                revenueGrowth: { type: Type.STRING },
                roe: { type: Type.STRING },
                netMargin: { type: Type.STRING },
                isTarget: { type: Type.BOOLEAN }
              }
            }
          },
          valuationDetails: {
            type: Type.OBJECT,
            properties: {
              wacc: { type: Type.STRING },
              terminalGrowthRate: { type: Type.STRING },
              dcfAssumptions: { type: Type.STRING }
            }
          }
        },
        required: ["ticker", "companyName", "exchange", "currentPrice", "fairValueEstimate", "recommendation", "newsFeed"]
      }
    },
  });

  const text = response.text || '';
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

  try {
    const report: ResearchReport = JSON.parse(text);
    return { ...report, sources: groundingChunks as GroundingChunk[] };
  } catch (err) {
    console.error("Forensic Parser Error:", text);
    throw new Error("Audit validation failed. The source documents were fragmented or inconsistencies were detected.");
  }
};
