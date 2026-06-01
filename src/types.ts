export interface MarketIndex {
  name: string;
  value: number;
  change: number;
  changePercent: number;
  status: 'Bullish' | 'Bearish' | 'Neutral';
  high: number;
  low: number;
}

export interface GlobalIndicator {
  name: string;
  value: string;
  change: string;
  type: 'index' | 'commodity' | 'currency' | 'yield';
}

export interface StockPrediction {
  id: string;
  symbol: string;
  name: string;
  cmp: number;
  sector: string;
  newsImpact: string;
  volumeChangePercent: number;
  vwapStatus: 'Bullish' | 'Bearish';
  technicalScore: number; // 0-100
  rsi: number;
  ema20: 'Above' | 'Below';
  ema50: 'Above' | 'Below';
  macd: 'Bullish Crossover' | 'Bearish Crossover' | 'Neutral';
  openInterest: 'Long Build-up' | 'Short Build-up' | 'Neutral' | 'Long Unwinding' | 'Short Covering';
  resultImpact: 'Positive' | 'Neutral' | 'Negative' | 'N/A';
  institutionalActivity: string; // FII/DII action
  probabilityScore: number; // 0-100%
  expectedTrend: 'Strong Bullish' | 'Bullish' | 'Neutral' | 'Bearish' | 'Strong Bearish';
  expectedMove: string; // e.g. "+3% to +5%", "-1% to -3%"
  reasons: string[];
  target: string;
  todayChangePercent?: number;
  todayChange?: number;
}

export interface MarketOutlook {
  nifty: { status: 'Bullish' | 'Bearish' | 'Neutral'; explanation: string };
  banknifty: { status: 'Bullish' | 'Bearish' | 'Neutral'; explanation: string };
  finnifty: { status: 'Bullish' | 'Bearish' | 'Neutral'; explanation: string };
  sensex: { status: 'Bullish' | 'Bearish' | 'Neutral'; explanation: string };
  reasonSummary: string;
  globalMarketImpact: string;
  crudeOilImpact: string;
  usdInrImpact: string;
  fiiFlowSummary: string;
  overallSentiment: string;
}

export interface CustomAlert {
  id: string;
  timestamp: string;
  symbol: string;
  type: 'VOLUME_BOOST' | 'VWAP_CROSSOVER' | 'MACD_CROSSOVER' | 'RSI_LIMIT' | 'RESULT_OUT' | 'ORDER_WIN' | 'HIGH_52W' | 'UNUSUAL_OI';
  message: string;
  severity: 'high' | 'medium' | 'info';
}

export interface ConvictionRecommendation {
  type: 'Highest Conviction Buy' | 'Highest Conviction Swing Buy' | 'Highest Conviction Intraday Buy' | 'Highest Conviction Sell' | 'Highest Conviction Short Sell';
  symbol: string;
  confidenceScore: number;
  reasoning: string;
  actionableTarget: string;
}

export interface ScanResultPayload {
  lastUpdated: string;
  indices: MarketIndex[];
  globalIndicators: GlobalIndicator[];
  bullishStocks: StockPrediction[];
  bearishStocks: StockPrediction[];
  marketOutlook: MarketOutlook;
  recommendations: ConvictionRecommendation[];
  alerts: CustomAlert[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
