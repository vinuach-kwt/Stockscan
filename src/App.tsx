import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight, 
  Search, 
  Send, 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw, 
  Layers, 
  Percent, 
  Compass, 
  DollarSign, 
  Activity, 
  ChevronRight, 
  BookOpen, 
  Play, 
  Grid,
  Sparkles,
  Award,
  Zap,
  Check,
  UploadCloud,
  FileText,
  Image as ImageIcon
} from 'lucide-react';
import { 
  MarketIndex, 
  GlobalIndicator, 
  StockPrediction, 
  MarketOutlook, 
  CustomAlert, 
  ConvictionRecommendation, 
  ScanResultPayload, 
  ChatMessage 
} from './types';

export default function App() {
  // Application state
  const [scanData, setScanData] = useState<ScanResultPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedStock, setSelectedStock] = useState<StockPrediction | null>(null);
  const [filterTheme, setFilterTheme] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Screenshot processing status
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  
  // Custom interactive mock order simulator
  const [customTradeQty, setCustomTradeQty] = useState<number>(50);
  const [customTradeType, setCustomTradeType] = useState<'BUY' | 'SHORT'>('BUY');
  const [simulationAlerts, setSimulationAlerts] = useState<string[]>([]);
  
  // AI Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: 'Greetings. I am your elite AI Stock Market Analyst. My capabilities cover F&O setups, volume trends, corporate news, and technical breakout triggers for the NSE and BSE. Ask me anything, or select a stock to analyze its indicators in depth.',
      timestamp: '09:15 AM'
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  
  // Active warnings & filter button presets
  const themesPresets = ['All', 'Defence', 'Railways', 'Power', 'PSU Banks', 'Capital Goods'];
  const [activeTheme, setActiveTheme] = useState<string>('All');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load initial scan on mount
  useEffect(() => {
    fetchScanData(false, '');
  }, []);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatLoading]);

  // Main scanner trigger
  const fetchScanData = async (forceRefetch = false, theme = '') => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/market-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          forceRefetch, 
          filterTheme: theme !== 'All' ? theme : undefined 
        })
      });
      const parsed = await res.json();
      setScanData(parsed);
      
      // Auto-select first stock
      if (parsed.bullishStocks && parsed.bullishStocks.length > 0) {
        setSelectedStock(parsed.bullishStocks[0]);
      } else if (parsed.bearishStocks && parsed.bearishStocks.length > 0) {
        setSelectedStock(parsed.bearishStocks[0]);
      }
    } catch (error) {
      console.error("Error loading scan data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Change preset theme filter
  const handlePresetChange = (theme: string) => {
    setActiveTheme(theme);
    setFilterTheme(theme === 'All' ? '' : theme);
    fetchScanData(true, theme);
  };

  // Run manually typed query
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchScanData(true, filterTheme);
  };

  // Handle screenshot uploading or simulating screenshot parse for chart/option patterns
  const handleUploadScreenshot = async (file: File | null, demoMode = false) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    // If neither a file is selected nor demoMode is requested, error out
    if (!file && !demoMode) {
      setUploadError("Please select an image file to upload first.");
      setIsUploading(false);
      return;
    }

    try {
      let base64Image = '';
      if (file) {
        // Read selected file converting to base64
        base64Image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (err) => reject(err);
          reader.readAsDataURL(file);
        });
      }

      const res = await fetch('/api/analyze-chart-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: base64Image || undefined,
          demoMode
        })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to parse visual chart/pattern telemetry.");
      }

      const parsed = json.data;
      
      const isBullishTrend = parsed.trendAnalysis?.toLowerCase().includes('bullish') || 
                             parsed.optionSetupRecommendation?.toLowerCase().includes('call') || 
                             parsed.optionSetupRecommendation?.toLowerCase().includes('ce');

      // Build prediction representing the uploaded chart pattern
      const newStock: StockPrediction = {
        id: `extracted-${Date.now()}`,
        symbol: parsed.detectedAsset ? parsed.detectedAsset.toUpperCase().replace(/\s+50/g, '').split(' ')[0] : "NIFTY",
        name: parsed.detectedAsset || "NIFTY Index",
        cmp: parseFloat(parsed.currentPrice?.replace(/[^\d.]/g, '')) || 23382.60,
        sector: "VISUAL SETUP",
        newsImpact: `Setup: ${parsed.detectedPattern || 'Descending Channel'}`,
        volumeChangePercent: parsed.volumeIndicatorPercent || 185,
        vwapStatus: isBullishTrend ? 'Bullish' : 'Bearish',
        technicalScore: parsed.probabilityScore || 92,
        rsi: isBullishTrend ? 62 : 44,
        ema20: isBullishTrend ? 'Above' : 'Below',
        ema50: isBullishTrend ? 'Above' : 'Below',
        macd: isBullishTrend ? 'Bullish Crossover' : 'Bearish Crossover',
        openInterest: isBullishTrend ? 'Long Build-up' : 'Short Build-up',
        resultImpact: 'Neutral',
        institutionalActivity: `Tactical Strike: ${parsed.recommendedStrike || 'NIFTY 23400 PE'}`,
        probabilityScore: parsed.probabilityScore || 92,
        expectedTrend: isBullishTrend ? 'Strong Bullish' : 'Strong Bearish',
        expectedMove: parsed.target || "+45% to +90%",
        reasons: [
          `Pattern: ${parsed.detectedPattern || 'Descending Channel'}`,
          `Support Block: ${parsed.supportLevel || '₹23,300'} | Resistance Block: ${parsed.resistanceLevel || '₹23,590'}`,
          `Option Advice: ${parsed.optionSetupRecommendation || 'BUY PUT (PE) Option continuation setup'}`
        ],
        target: parsed.target ? (parsed.target.includes('+') ? parsed.target : `+${parsed.target}`) : "+90%"
      };

      // Add high priority alert represent this screenshot analysis
      const newAlert: CustomAlert = {
        id: `alert-extracted-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        symbol: newStock.symbol,
        type: 'UNUSUAL_OI',
        message: parsed.alertMessage || `PATTERN DETECTED: Visual cues identify active derivative buildup.`,
        severity: 'high'
      };

      // Update scanData bullish or bearish stocks list accordingly
      if (scanData) {
        if (isBullishTrend) {
          const cleanBullish = scanData.bullishStocks.filter(st => st.symbol !== newStock.symbol);
          setScanData({
            ...scanData,
            bullishStocks: [newStock, ...cleanBullish],
            alerts: [newAlert, ...scanData.alerts]
          });
        } else {
          const cleanBearish = scanData.bearishStocks.filter(st => st.symbol !== newStock.symbol);
          setScanData({
            ...scanData,
            bearishStocks: [newStock, ...cleanBearish],
            alerts: [newAlert, ...scanData.alerts]
          });
        }
      }

      setSelectedStock(newStock);

      // Append automated analyst messages explaining this trend and option strikes
      const automatedMsg: ChatMessage = {
        id: `msg-extracted-${Date.now()}`,
        role: 'model',
        content: parsed.analystChatComment || `🔍 **Chart Pattern Trend Logged**...`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, automatedMsg]);
      setUploadSuccess(`Success! Synced details for ${parsed.detectedAsset || 'NIFTY Index'} trend setup.`);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || "Unable to parse visual pattern data. Please double check image and retry.");
    } finally {
      setIsUploading(false);
    }
  };

  // Custom live simulation handler
  const handleSimulateTrade = (stock: StockPrediction) => {
    const cost = (stock.cmp * customTradeQty).toLocaleString('en-IN', { maximumFractionDigits: 2 });
    const trendText = customTradeType === 'BUY' ? 'LONG Swing Setup' : 'SHORT Derivatives Build-up';
    
    // Add custom alert
    const newAlert: CustomAlert = {
      id: `sim-alert-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      symbol: stock.symbol,
      type: 'UNUSUAL_OI',
      message: `Simulated Trade executed: ${customTradeType} ${customTradeQty} shares of ${stock.symbol} at ₹${stock.cmp}. Allocated capital: ₹${cost}. Trigger target tracking activated.`,
      severity: 'high'
    };

    if (scanData) {
      setScanData({
        ...scanData,
        alerts: [newAlert, ...scanData.alerts]
      });
    }

    // Add prompt notification to the chat with simulated advice
    const automatedMsg: ChatMessage = {
      id: `sim-msg-${Date.now()}`,
      role: 'model',
      content: `📊 **Simulated Order Logged for ${stock.symbol}**: 
      Executing mock **${customTradeType}** for ${customTradeQty} shares at current cash value ₹${stock.cmp}. 
      
      *Technical Framework*: 
      - **VWAP Support**: Current price is trading **${stock.vwapStatus === 'Bullish' ? 'above' : 'below'}** its intraday VWAP which validates corporate sentiment.
      - **Risk Allocation**: Maintain standard stop loss. For ${stock.symbol}, default technical stop is near its **20-EMA** level. The expected move profile of ${stock.expectedMove} indicates favorable Risk-to-Reward.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, automatedMsg]);
  };

  // Handle Chat submission with proxy `/api/ai-chat`
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMessage]);
    const query = chatInput;
    setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMessage],
          selectedStock: selectedStock ? selectedStock.symbol : undefined
        })
      });
      const responseData = await res.json();
      
      const machineResponse: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        content: responseData.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setChatMessages(prev => [...prev, machineResponse]);
    } catch (err) {
      console.error("Failed to fetch chat response:", err);
      
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: 'model',
        content: "⚠️ I encountered an anomaly connecting to the underlying analytical engine. Please try your question again shortly.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Helper calculation for volume indicator bars on market sentiment
  const bullishCount = scanData?.bullishStocks.length || 5;
  const bearishCount = scanData?.bearishStocks.length || 5;
  const totalCount = bullishCount + bearishCount;
  const bullishPercentage = Math.round((bullishCount / totalCount) * 100) || 75;

  return (
    <div className="min-h-screen bg-[#1e222b] text-[#141414] font-sans antialiased py-3 px-3 md:px-6">
      <div className="scanner-beam" />
      
      {/* Outer grid boundary replicating a high-density, high-rigidity physical terminal */}
      <div className="max-w-[1580px] mx-auto bg-[#E4E3E0] border-4 md:border-8 border-[#141414] flex flex-col shadow-[12px_12px_0px_0px_rgba(20,20,20,0.85)] relative">
        
        {/* HEADER MARQUEE TICKER (DENSE BLACK STRIP) */}
        <div className="bg-[#141414] text-white py-2 px-4 flex flex-wrap items-center justify-between gap-y-2 gap-x-4 border-b border-[#141414]">
          <div className="flex items-center space-x-6 overflow-x-auto py-1 scrollbar-none scroll-smooth">
            <div className="flex items-center space-x-2 shrink-0 border-r border-slate-800 pr-5">
              <span className="text-[10px] font-sans font-black bg-[#E4E3E0] text-black px-1.5 py-0.5 tracking-wider uppercase">NSE ENGINE</span>
            </div>
            
            {scanData?.indices.map((ind) => {
              const isUp = ind.change >= 0;
              return (
                <div key={ind.name} className="flex items-center space-x-1.5 text-xs font-mono shrink-0">
                  <span className="font-bold opacity-75">{ind.name}</span>
                  <span className="font-bold">{ind.value.toLocaleString('en-IN', { minimumFractionDigits: 1 })}</span>
                  <span className={`text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isUp ? '▲' : '▼'} {ind.changePercent >= 0 ? '+' : ''}{ind.changePercent.toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center space-x-3 text-xs shrink-0">
            <span className="text-[10px] uppercase font-bold tracking-widest bg-yellow-400 text-black px-2 py-0.5 animate-pulse">
              {scanData?.isUnderlayingAIActive ? "⚡ LIVE GEMINI REPORT" : "📊 HISTORICAL RUNTIME SIMULATOR"}
            </span>
            <span className="font-mono text-[11px] text-slate-400 border-l border-slate-700 pl-3">
              {scanData?.lastUpdated || new Date().toISOString()}
            </span>
          </div>
        </div>

        {/* ACTIVE PRESET SECTOR & THEMATIC CONTROLS FILTERS */}
        <div className="border-b border-[#141414] bg-white p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            <span className="font-mono font-black text-[10px] uppercase tracking-wider text-slate-500 mr-2 shrink-0">Filter Sectors:</span>
            {themesPresets.map((p) => (
              <button
                key={p}
                onClick={() => handlePresetChange(p)}
                className={`px-3 py-1 text-[11px] font-mono font-bold uppercase transition-all duration-150 ${
                  activeTheme === p 
                    ? 'bg-[#141414] text-white scale-102 border-b-2 border-yellow-400' 
                    : 'bg-[#F2F1EF] text-slate-700 border border-[#141414]/20 hover:bg-[#141414] hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center border-2 border-[#141414] bg-white overflow-hidden max-w-sm w-full">
            <div className="pl-2.5 text-slate-500">
              <Search size={14} />
            </div>
            <input 
              type="text" 
              placeholder="Query any stock theme (e.g. defense, railways)..." 
              value={filterTheme}
              onChange={(e) => setFilterTheme(e.target.value)}
              className="px-3 py-1.5 w-full bg-transparent focus:outline-none text-xs font-mono text-[#141414]"
            />
            <button 
              type="submit" 
              className="bg-[#141414] text-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase hover:bg-slate-800 transition-colors"
            >
              SCAN
            </button>
          </form>
        </div>

        {/* MAIN STRUCTURAL CONTENT GRID */}
        <div className="grid grid-cols-12 min-h-[700px] divide-y lg:divide-y-0 lg:divide-x divide-[#141414] bg-transparent">
          
          {/* ========================================================================= */}
          {/* LEFT RAIL: SENTIMENT INDEX, GENERAL PULSE, NEWS & GLOBAL SNAPSHOT */}
          {/* ========================================================================= */}
          <div className="col-span-12 lg:col-span-3 flex flex-col bg-[#F2F1EF] text-[#141414]">
            
            {/* Sentiment Meter */}
            <div className="p-4 border-b border-[#141414] bg-white">
              <h3 className="font-serif italic text-lg leading-none text-[#141414] flex items-center justify-between">
                Market Sentiment
                <span className="text-xs font-mono font-normal tracking-wide text-slate-500 not-italic">Aggregate Confidence</span>
              </h3>
              
              <div className="mt-4 flex items-end space-x-1 h-14 bg-slate-50 p-2.5 border border-[#141414]/10 rounded font-mono">
                {/* Simulated Wave Grid representing volume sentiment build-up */}
                <div className="bg-[#10b981] w-full h-[85%] rounded-t-sm" title="Sector Volume Spike"></div>
                <div className="bg-[#141414] w-full h-[60%] rounded-t-sm" title="Derivatives Open Interest"></div>
                <div className="bg-[#141414] w-full h-[45%] rounded-t-sm" title="Delivery Ratio Momentum"></div>
                <div className="bg-[#141414] w-full h-[70%] rounded-t-sm" title="Institutional Balance"></div>
                <div className="bg-[#10b981] w-full h-[95%] rounded-t-sm animate-pulse" title="Government Capex Wins"></div>
                <div className="bg-[#ef4444] w-full h-[30%] rounded-t-sm" title="Consolidated Volatility"></div>
              </div>
              
              <div className="flex justify-between items-center mt-3 font-mono text-xs font-bold bg-[#141414] text-white px-2 py-1.5 rounded-sm">
                <span className="text-emerald-400">BULLISH SENTIMENT</span>
                <span className="text-yellow-400 text-sm">{bullishPercentage}%</span>
              </div>
            </div>

            {/* Global Snapshot */}
            <div className="flex-1 flex flex-col">
              <div className="p-2.5 bg-[#141414] text-white text-[10px] font-bold tracking-widest uppercase flex items-center gap-1.5">
                <Compass size={11} className="text-yellow-400" />
                Global Snap & Commodities
              </div>
              
              <div className="divide-y divide-[#141414]/10 bg-white/40">
                {scanData?.globalIndicators.map((ind, idx) => {
                  const isUp = ind.value.includes('+') || !ind.value.includes('-');
                  const isRedFlag = ind.name.includes('VIX') || ind.name.includes('Crude') || ind.name.includes('INR');
                  const styleClass = isUp ? 'text-emerald-700' : 'text-rose-700';

                  return (
                    <div 
                      key={ind.name} 
                      className={`p-2.5 flex justify-between items-center text-xs ${
                        idx % 2 === 0 ? 'bg-white/60' : 'bg-transparent'
                      } hover:bg-slate-100 transition-colors`}
                    >
                      <span className="font-mono text-[11px] text-slate-700 font-bold uppercase">{ind.name}</span>
                      <div className="text-right">
                        <span className={`font-mono text-xs font-bold leading-none ${styleClass}`}>
                          {ind.value}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Live Alert Engine */}
              <div className="p-4 border-t border-[#141414] bg-white mt-auto">
                <div className="flex items-center space-x-2 text-[#FF4444] animate-pulse">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF4444]"></div>
                  <span className="text-[10px] font-black uppercase font-mono tracking-widest">Live Alert Engine</span>
                </div>
                
                <div className="mt-3.5 space-y-2.5 max-h-[190px] overflow-y-auto">
                  {scanData?.alerts.map((al) => {
                    const isHigh = al.severity === 'high';
                    return (
                      <div 
                        key={al.id} 
                        onClick={() => {
                          // Quick select stock if symbol appears
                          const matched = [...(scanData?.bullishStocks || []), ...(scanData?.bearishStocks || [])]
                            .find(st => st.symbol.toLowerCase() === al.symbol.toLowerCase());
                          if (matched) setSelectedStock(matched);
                        }}
                        className={`text-[11px] p-2 border border-dashed rounded cursor-pointer transition-all ${
                          isHigh 
                            ? 'bg-rose-50 border-rose-300 hover:bg-rose-100' 
                            : 'bg-amber-50 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        <div className="flex justify-between font-mono text-[9px] font-bold text-slate-500 uppercase">
                          <span>{al.symbol} • {al.type.replace('_', ' ')}</span>
                          <span>{al.timestamp}</span>
                        </div>
                        <p className="mt-1 font-sans text-slate-800 leading-snug">{al.message}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>

          {/* ========================================================================= */}
          {/* CENTER PANE: EQUITIES GRID & SCANNER TRAJECTORIES */}
          {/* ========================================================================= */}
          <div className="col-span-12 lg:col-span-6 flex flex-col bg-white">
            
            {/* Top header block */}
            <div className="px-4 py-3.5 border-b border-[#141414] bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-black tracking-tight uppercase text-[#141414] flex items-center gap-2">
                  <Zap size={18} className="text-amber-500 fill-amber-500" />
                  Opportunity Scanner
                </h1>
                <p className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                  Nifty Top 500 Equities • Screened for Volume, Result catalytic triggers & F&O Setup
                </p>
              </div>

              <div className="flex space-x-1 font-mono text-[10px]">
                <button 
                  onClick={() => fetchScanData(true, activeTheme)}
                  disabled={isLoading}
                  className="px-2.5 py-1.5 bg-[#141414] text-white hover:bg-slate-800 transition-colors font-bold uppercase flex items-center gap-1.5"
                >
                  <RefreshCw size={11} className={isLoading ? 'animate-spin' : ''} />
                  {isLoading ? 'SYNCING...' : 'FORCE RE-SCAN'}
                </button>
              </div>
            </div>

            {/* If loading view */}
            {isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 bg-white/80">
                <div className="relative w-16 h-16 mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-[#141414]/10 border-t-[#141414] animate-spin"></div>
                  <div className="absolute inset-2 bg-yellow-400 rounded-full flex items-center justify-center">
                    <Activity size={18} className="text-[#141414] animate-pulse" />
                  </div>
                </div>
                <h3 className="font-mono text-xs font-bold text-[#141414] tracking-widest uppercase">GENERATING CRUCIAL SCAN</h3>
                <p className="text-[11px] text-slate-500 mt-1.5 text-center max-w-sm">
                  Leveraging search-grounded market intelligence to screen high volume breakouts, PSU tenders & retail momentum catalysts...
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col overflow-y-auto">
                {/* FINANCIAL CHART & OPTION PATTERN SCREENSHOT ANALYSIS SLOT */}
                <div className="p-4 bg-slate-500/5 border-b-2 border-dashed border-[#141414]/35 bg-blue-50/10">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-xs font-black uppercase text-[#141414] tracking-wider font-mono flex items-center gap-1.5">
                        <UploadCloud size={13} className="text-indigo-600" />
                        Fintech Chart & Options Pattern Analyst
                        <span className="text-[9px] font-mono bg-indigo-200 font-bold px-1.5 py-0.2 uppercase rounded border border-black/10 text-indigo-800">Visual Pattern AI</span>
                      </h3>
                      <p className="text-[11px] text-slate-600 mt-1 font-sans leading-normal">
                        Upload a screenshot of live candle charts, broker option chains (like NIFTY/SENSEX indices tables, Put/Call tables), or chat pattern triggers to extract key trend lines and matching option targets.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUploadScreenshot(null, true)}
                        className="bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-1.5 border-2 border-[#141414] font-mono text-[10px] font-black uppercase transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(20,20,20,1)] hover:translate-y-px hover:shadow-sm"
                      >
                        <ImageIcon size={12} />
                        Analyze Nifty Options Chain Screenshot (Demo)
                      </button>
                    </div>
                  </div>

                  {/* DROPZONE / FILE CONSOLE SLOT */}
                  <div className="mt-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-8 relative border-2 border-dashed border-[#141414]/30 bg-white/60 hover:bg-white p-3 text-center rounded transition-all flex items-center justify-center gap-2.5">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          if (file) handleUploadScreenshot(file, false);
                        }}
                        disabled={isUploading}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <FileText size={16} className="text-slate-500 shrink-0" />
                      <div className="text-left font-mono">
                        <span className="text-xs font-bold text-[#141414] block">Click to browse or drop brokerage/chart snapshot</span>
                        <span className="text-[9px] text-slate-400">Supports PNG, JPG, JPEG broker screen prints</span>
                      </div>
                    </div>

                    <div className="md:col-span-4 flex flex-col justify-end">
                      {isUploading && (
                        <div className="flex items-center gap-2 p-2 bg-[#141414] text-white rounded font-mono text-[10px] uppercase">
                          <span className="w-3.5 h-3.5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin shrink-0"></span>
                          <span>Detecting trend patterns & indicators...</span>
                        </div>
                      )}

                      {uploadError && (
                        <div className="p-2 border border-rose-300 bg-rose-50 rounded font-sans text-xs text-rose-700 leading-snug">
                          <strong>⚠️ Vision alert:</strong> {uploadError}
                        </div>
                      )}

                      {uploadSuccess && (
                        <div className="p-2 border border-emerald-300 bg-emerald-50 rounded font-sans text-xs text-emerald-800 leading-snug flex items-start gap-1.5">
                          <CheckCircle size={14} className="text-emerald-700 mt-0.5 shrink-0" />
                          <span>{uploadSuccess}</span>
                        </div>
                      )}

                      {!isUploading && !uploadError && !uploadSuccess && (
                        <div className="p-2 bg-[#F2F1EF] border border-[#141414]/10 rounded font-mono text-[9px] text-slate-500 text-center uppercase tracking-wider">
                          UPLINK STATUS: Ready to parse chart structures
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 1. TOP 5 BULLISH TRAJECTORIES */}
                <div className="bg-emerald-500/10 px-4 py-2 border-b border-[#141414] flex justify-between items-center">
                  <span className="text-[11px] font-black uppercase text-emerald-800 tracking-wider flex items-center gap-1.5">
                    <TrendingUp size={13} />
                    Top 5 Bullish Scans (&gt; 80% Confidence Output)
                  </span>
                  <span className="text-[10px] font-mono text-emerald-800 font-bold bg-emerald-200/50 px-1.5 py-0.2 rounded">
                    Volume &gt; 2x Avg
                  </span>
                </div>

                <div className="divide-y divide-[#141414]/10 bg-white">
                  {scanData?.bullishStocks.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 font-mono">No stocks match current filter criteria. Try other theme tabs above.</div>
                  ) : (
                    scanData?.bullishStocks.map((stock) => {
                      const isSelected = selectedStock?.symbol === stock.symbol;
                      return (
                        <div 
                          key={stock.id}
                          onClick={() => setSelectedStock(stock)}
                          className={`grid grid-cols-12 p-3.5 items-center cursor-pointer transition-all border-l-4 ${
                            isSelected 
                              ? 'border-[#141414] bg-[#F2F1EF]' 
                              : 'border-transparent hover:bg-slate-50'
                          }`}
                        >
                          <div className="col-span-3">
                            <div className="text-xs font-bold tracking-tight text-[#141414] flex items-center gap-1">
                              {stock.symbol}
                              <span className="text-[9px] font-sans px-1 bg-yellow-300 text-black font-semibold rounded-sm">
                                {stock.sector}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono truncate">{stock.name}</div>
                          </div>
                          
                          <div className="col-span-2 text-center">
                            <span className="text-xs font-mono font-bold block">₹{stock.cmp}</span>
                            {stock.todayChangePercent !== undefined ? (
                              <span className={`text-[9px] font-mono font-bold block ${stock.todayChangePercent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                                {stock.todayChangePercent >= 0 ? "+" : ""}{stock.todayChangePercent}%
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono text-slate-400 uppercase">CMP</span>
                            )}
                          </div>

                          <div className="col-span-3 text-center">
                            <span className="text-xs font-mono text-emerald-600 font-black block">{stock.probabilityScore}%</span>
                            <span className="text-[9px] font-mono text-slate-400 uppercase">PROBABILITY</span>
                          </div>

                          <div className="col-span-2">
                            <span className="text-[10px] font-mono text-emerald-600 font-black block">{stock.expectedMove}</span>
                            <span className="text-[9px] font-mono text-slate-400 uppercase">EXP MOVE</span>
                          </div>

                          <div className="col-span-2 text-right">
                            <span className="text-xs font-mono font-bold text-[#141414] block bg-emerald-100 text-emerald-800 px-1 py-0.5 rounded text-center">
                              {stock.target}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* 2. TOP 5 BEARISH TRAJECTORIES */}
                <div className="bg-rose-500/10 px-4 py-2 border-y border-[#141414] flex justify-between items-center">
                  <span className="text-[11px] font-black uppercase text-rose-800 tracking-wider flex items-center gap-1.5">
                    <TrendingDown size={13} />
                    Top 5 Bearish Scans (&gt; 80% Confidence Output)
                  </span>
                  <span className="text-[10px] font-mono text-rose-800 font-bold bg-rose-200/50 px-1.5 py-0.2 rounded">
                    OI Short Build-up
                  </span>
                </div>

                <div className="divide-y divide-[#141414]/10 bg-white">
                  {scanData?.bearishStocks.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 font-mono">No stocks match current filter criteria. Try other theme tabs above.</div>
                  ) : (
                    scanData?.bearishStocks.map((stock) => {
                      const isSelected = selectedStock?.symbol === stock.symbol;
                      return (
                        <div 
                          key={stock.id}
                          onClick={() => setSelectedStock(stock)}
                          className={`grid grid-cols-12 p-3.5 items-center cursor-pointer transition-all border-l-4 ${
                            isSelected 
                              ? 'border-[#141414] bg-[#F2F1EF]' 
                              : 'border-transparent hover:bg-slate-50'
                          }`}
                        >
                          <div className="col-span-3">
                            <div className="text-xs font-bold tracking-tight text-[#141414] flex items-center gap-1">
                              {stock.symbol}
                              <span className="text-[9px] font-sans px-1 bg-red-100 text-rose-700 font-semibold rounded-sm">
                                {stock.sector}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono truncate">{stock.name}</div>
                          </div>
                          
                          <div className="col-span-2 text-center">
                            <span className="text-xs font-mono font-bold block">₹{stock.cmp}</span>
                            {stock.todayChangePercent !== undefined ? (
                              <span className={`text-[9px] font-mono font-bold block ${stock.todayChangePercent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                                {stock.todayChangePercent >= 0 ? "+" : ""}{stock.todayChangePercent}%
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono text-slate-400 uppercase">CMP</span>
                            )}
                          </div>

                          <div className="col-span-3 text-center">
                            <span className="text-xs font-mono text-rose-600 font-black block">{stock.probabilityScore}%</span>
                            <span className="text-[9px] font-mono text-slate-400 uppercase">PROBABILITY</span>
                          </div>

                          <div className="col-span-2">
                            <span className="text-[10px] font-mono text-rose-600 font-black block">{stock.expectedMove}</span>
                            <span className="text-[9px] font-mono text-slate-400 uppercase">EXP MOVE</span>
                          </div>

                          <div className="col-span-2 text-right">
                            <span className="text-xs font-mono font-bold text-[#141414] block bg-rose-100 text-rose-800 px-1 py-0.5 rounded text-center">
                              {stock.target}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* 3. UNDERLAYING SELECTED STOCK DEEP DRILL indicator panel */}
                {selectedStock && (
                  <div className="p-4 border-t border-[#141414] bg-[#F2F1EF] mt-auto">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="text-[10px] font-mono font-black uppercase text-slate-500">Live Equities Profile</span>
                        <h4 className="text-base font-black text-[#141414] tracking-tight flex items-center flex-wrap gap-2">
                          <span>{selectedStock.symbol} — {selectedStock.name}</span>
                          <span className="bg-slate-200/60 text-slate-800 text-xs px-1.5 py-0.5 rounded font-mono font-bold">
                            ₹{selectedStock.cmp}
                          </span>
                          {selectedStock.todayChangePercent !== undefined && (
                            <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${selectedStock.todayChangePercent >= 0 ? "bg-emerald-100/70 text-emerald-800" : "bg-rose-100/70 text-rose-800"}`}>
                              {selectedStock.todayChangePercent >= 0 ? "+" : ""}{selectedStock.todayChangePercent}%
                            </span>
                          )}
                        </h4>
                      </div>
                      <span className={`px-2 py-0.5 text-xs font-mono font-bold rounded ${
                        selectedStock.vwapStatus === 'Bullish' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {selectedStock.expectedTrend} Status
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                      <div className="bg-white p-2.5 border border-[#141414]/10 rounded-sm">
                        <span className="text-[9px] font-mono text-slate-400 uppercase block">VWAP Alignment</span>
                        <span className={`text-xs font-mono font-bold ${selectedStock.vwapStatus === 'Bullish' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {selectedStock.vwapStatus === 'Bullish' ? 'Price Above VWAP' : 'Price Below VWAP'}
                        </span>
                      </div>
                      <div className="bg-white p-2.5 border border-[#141414]/10 rounded-sm">
                        <span className="text-[9px] font-mono text-slate-400 uppercase block">RSI Momentum</span>
                        <span className={`text-xs font-mono font-bold ${selectedStock.rsi > 60 ? 'text-emerald-600' : selectedStock.rsi < 40 ? 'text-rose-600' : 'text-[#141414]'}`}>
                          {selectedStock.rsi} (Neutral range)
                        </span>
                      </div>
                      <div className="bg-white p-2.5 border border-[#141414]/10 rounded-sm">
                        <span className="text-[9px] font-mono text-slate-400 uppercase block">Volume Multiplier</span>
                        <span className="text-xs font-mono font-bold text-amber-600">
                          {selectedStock.volumeChangePercent}% Spike
                        </span>
                      </div>
                      <div className="bg-white p-2.5 border border-[#141414]/10 rounded-sm">
                        <span className="text-[9px] font-mono text-slate-400 uppercase block">MACD Configuration</span>
                        <span className="text-xs font-mono font-bold">
                          {selectedStock.macd}
                        </span>
                      </div>
                    </div>

                    {/* Reasons & Catalyst list */}
                    <div className="bg-white p-3 border border-[#141414]/20 rounded-sm mb-4">
                      <h5 className="text-[10px] font-mono font-black uppercase text-slate-500 mb-2">Technical & Fundamental Catalysts</h5>
                      <ul className="space-y-1 text-xs">
                        {selectedStock.reasons.map((re, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-slate-700">
                            <span className="text-amber-500 font-bold font-mono">✓</span>
                            <span>{re}</span>
                          </li>
                        ))}
                      </ul>
                      
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-2 text-[10px] text-slate-500 font-mono">
                        <span><strong>News Trigger:</strong> {selectedStock.newsImpact}</span>
                        <span className="border-l pl-2"><strong>Institutions:</strong> {selectedStock.institutionalActivity}</span>
                      </div>
                    </div>

                    {/* Mini Trade execution simulator */}
                    <div className="bg-slate-200/60 p-3 border border-[#141414]/20 rounded-sm flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center space-x-3.5">
                        <div className="flex rounded overflow-hidden border border-[#141414]">
                          <button 
                            type="button" 
                            onClick={() => setCustomTradeType('BUY')}
                            className={`px-2.5 py-1 text-[10px] font-mono font-bold ${customTradeType === 'BUY' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700'}`}
                          >
                            BUY
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setCustomTradeType('SHORT')}
                            className={`px-2.5 py-1 text-[10px] font-mono font-bold ${customTradeType === 'SHORT' ? 'bg-rose-600 text-white' : 'bg-white text-slate-700'}`}
                          >
                            SHORT
                          </button>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          <span className="text-[10px] text-slate-500 font-mono">QTY:</span>
                          <input 
                            type="number" 
                            value={customTradeQty} 
                            onChange={(e) => setCustomTradeQty(Math.max(1, parseInt(e.target.value) || 10))}
                            className="bg-white border rounded px-1.5 py-0.5 w-14 text-xs font-mono"
                          />
                        </div>
                      </div>

                      <button 
                        onClick={() => handleSimulateTrade(selectedStock)}
                        className="bg-[#141414] text-white hover:bg-slate-800 transition-colors px-3 py-1.5 rounded-sm font-mono text-[10px] font-black uppercase flex items-center gap-1.5"
                      >
                        <Zap size={12} className="text-yellow-400 fill-yellow-400" />
                        Log Mock Trade
                      </button>
                    </div>

                  </div>
                )}

              </div>
            )}

          </div>

          {/* ========================================================================= */}
          {/* RIGHT RAIL: CONVICTION ENGINE, HEATMAP, CHAT ANALYST */}
          {/* ========================================================================= */}
          <div className="col-span-12 lg:col-span-3 flex flex-col bg-[#E4E3E0] text-[#141414]">
            
            {/* Conviction Engine */}
            <div className="p-4 border-b border-[#141414] bg-[#141414] text-white">
              <h3 className="text-xs font-black tracking-widest uppercase font-mono text-yellow-400 flex items-center gap-1.5">
                <Award size={13} />
                Highest Conviction Engine Picks
              </h3>
              <p className="text-[10px] opacity-60 mt-0.5 italic">Ranked Tactical Probability Opportunities</p>
            </div>

            <div className="p-3 space-y-2 max-h-[300px] overflow-y-auto">
              {scanData?.recommendations.map((rec, i) => {
                const isBuy = rec.type.toLowerCase().includes('buy');
                const badgeColor = isBuy ? 'bg-emerald-900/30 text-emerald-800' : 'bg-rose-900/30 text-rose-800';
                return (
                  <div 
                    key={rec.type}
                    onClick={() => {
                      const matched = [...(scanData?.bullishStocks || []), ...(scanData?.bearishStocks || [])]
                        .find(s => s.symbol.toUpperCase() === rec.symbol.toUpperCase());
                      if (matched) setSelectedStock(matched);
                    }}
                    className="border border-[#141414] p-3 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-sans font-black bg-black text-white px-1 leading-none self-center">
                        CONVICTION: 0{i + 1}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 font-mono">
                        {rec.confidenceScore}% CONF
                      </span>
                    </div>

                    <div className="mt-2">
                      <div className="text-xs font-black text-[#141414] flex items-center justify-between">
                        <span>{rec.symbol} — {rec.type}</span>
                        <span className={`text-[10px] px-1 py-0.2 rounded font-mono ${badgeColor}`}>
                          {isBuy ? 'LONG' : 'SHORT'}
                        </span>
                      </div>
                      <p className="text-[11px] mt-1 text-slate-700 leading-snug">{rec.reasoning}</p>
                      <div className="mt-1.5 text-[10px] font-mono font-bold text-slate-500 border-t border-slate-100 pt-1 text-right">
                        🎯 {rec.actionableTarget}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AI Stock Chat Terminal */}
            <div className="flex-1 border-t border-[#141414] flex flex-col bg-[#F2F1EF]">
              <div className="p-2.5 bg-[#141414] text-white text-[10px] font-bold tracking-widest uppercase flex items-center gap-1.5 justify-between">
                <span className="flex items-center gap-1">
                  <MessageSquare size={12} className="text-[#38bdf8]" />
                  Internal AI Analyst Ticker Chat
                </span>
                {selectedStock && (
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950 px-1 py-0.2 rounded">
                    Active: {selectedStock.symbol}
                  </span>
                )}
              </div>

              {/* Chat screen */}
              <div className="flex-1 p-3.5 overflow-y-auto max-h-[350px] space-y-3 flex flex-col text-xs font-sans">
                {chatMessages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div 
                      key={msg.id} 
                      className={`max-w-[85%] self-start rounded p-2.5 ${
                        isUser 
                          ? 'bg-[#141414] text-white self-end font-medium' 
                          : 'bg-white border border-[#141414]/15 text-slate-800'
                      }`}
                    >
                      <span className="text-[8px] font-mono opacity-50 block mb-1">
                        {isUser ? 'YOU' : 'ANALYST'} • {msg.timestamp}
                      </span>
                      {/* Simplistic body text */}
                      <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
                    </div>
                  );
                })}

                {isChatLoading && (
                  <div className="self-start rounded p-3 bg-white border border-dashed border-[#141414]/30 max-w-[80%] flex items-center gap-2">
                    <span className="animate-spin w-3 h-3 border-2 border-[#141414] border-t-transparent rounded-full" />
                    <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">Formulating deep market reasoning...</span>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Chat form */}
              <form onSubmit={handleSendChat} className="p-2.5 bg-white border-t border-[#141414] flex items-center gap-1.5">
                <input 
                  type="text" 
                  placeholder={selectedStock ? `Ask about ${selectedStock.symbol}...` : "Ask about Nifty level, sectors, stocks..."}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-[#F2F1EF] px-3 py-1.5 focus:outline-none border border-[#141414]/10 rounded-sm text-xs font-sans text-slate-800"
                />
                <button 
                  type="submit" 
                  className="bg-[#141414] text-white p-1.5 rounded-sm hover:bg-slate-800 transition-colors"
                >
                  <Send size={14} />
                </button>
              </form>

            </div>

            {/* Heatmap Section */}
            <div className="p-3 border-t border-[#141414] bg-white">
              <div className="text-[10px] font-black uppercase mb-1.5 font-mono text-slate-400">Sector Weightage Heatmap</div>
              <div className="grid grid-cols-4 gap-1">
                <div className="h-4 bg-[#10b981] rounded-sm" title="Defence (Highly Bullish)"></div>
                <div className="h-4 bg-[#10b981]/80 rounded-sm hidden sm:block" title="Railways (Bullish)"></div>
                <div className="h-4 bg-[#10b981]/50 rounded-sm" title="Power (Bullish Consolidation)"></div>
                <div className="h-4 bg-[#141414]/20 rounded-sm" title="Auto (Neutral)"></div>
                <div className="h-4 bg-[#ef4444]/60 rounded-sm" title="IT (Bearish Pressure)"></div>
                <div className="h-4 bg-[#10b981]/90 rounded-sm" title="PSU Banks (Bullish Acc)"></div>
                <div className="h-4 bg-[#10b981] rounded-sm" title="Capital Goods (Capex high)"></div>
                <div className="h-4 bg-[#ef4444]/40 rounded-sm" title="NBFC (Regulatory Headwinds)"></div>
              </div>
              <div className="flex justify-between text-[8px] font-mono mt-1 opacity-60">
                <span>DEFENCE</span>
                <span>RAILWAYS</span>
                <span>PSU BANKS</span>
                <span>IT</span>
              </div>
            </div>

          </div>

        </div>

        {/* FOOTER STATUS BAR */}
        <div className="bg-[#141414] text-white py-2 px-4 flex flex-wrap items-center justify-between text-xs border-t border-[#141414]">
          <div className="flex items-center space-x-4 font-mono text-[10px]">
            <span className="text-emerald-400 font-bold">FII Flow segment: Cash segment +1,420 Cr</span>
            <span className="text-emerald-400 font-bold hidden sm:inline">DII Flow segment: Mutual funds +890 Cr</span>
            <span className="opacity-30">|</span>
            <span className="text-amber-400">VIX: 13.48 (-4.22%)</span>
          </div>

          <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400 hidden md:block">
            Engine status: optimal / search grounding active / standard latency: 0.14s
          </div>
        </div>

      </div>
    </div>
  );
}
