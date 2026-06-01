import React from 'react';
import { MarketIndex, GlobalIndicator } from '../types';
import { TrendingUp, TrendingDown, ArrowRight, Globe, AlertCircle, Coins, Percent } from 'lucide-react';

interface IndicesOverviewProps {
  indices: MarketIndex[];
  globalIndicators: GlobalIndicator[];
}

export function IndicesOverview({ indices, globalIndicators }: IndicesOverviewProps) {
  // Group global indicators by type
  const indexesStrStr = globalIndicators.filter(g => g.type === 'index');
  const otherIndicators = globalIndicators.filter(g => g.type !== 'index');

  return (
    <div className="space-y-6">
      {/* Prime Indian Indices */}
      <div>
        <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase mb-3 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Domestic Indian Benchmarks
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {indices.map((index) => {
            const isUp = index.change >= 0;
            return (
              <div
                key={index.name}
                id={`index-card-${index.name.replace(/\s+/g, '-').toLowerCase()}`}
                className="bg-terminal-card border border-terminal-border rounded-xl p-4 transition-all duration-300 hover:border-slate-700/80 hover:bg-slate-900/45 group relative overflow-hidden"
              >
                {/* Visual Accent Glow */}
                <div className={`absolute top-0 left-0 right-0 h-[3px] ${isUp ? 'bg-emerald-500/80' : 'bg-rose-500/80'}`} />

                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-mono text-slate-400 group-hover:text-slate-300 transition-colors uppercase">
                      {index.name}
                    </span>
                    <h4 className="text-2xl font-display font-semibold text-slate-100 tracking-tight mt-1 flex items-baseline gap-1.5 font-mono">
                      {index.value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </h4>
                  </div>
                  <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-xs font-mono ${
                    isUp ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-800/60' : 'bg-rose-950/50 text-rose-400 border border-rose-800/60'
                  }`}>
                    {isUp ? <TrendingUp size={12} className="shrink-0" /> : <TrendingDown size={12} className="shrink-0" />}
                    {isUp ? '+' : ''}{index.changePercent.toFixed(2)}%
                  </span>
                </div>

                <div className="mt-4 flex justify-between items-center text-[11px] font-mono border-t border-slate-800/50 pt-2.5 text-slate-400">
                  <span className="text-slate-500 flex items-center gap-1">
                    H: <span className="text-slate-300">{index.high.toLocaleString('en-IN')}</span>
                  </span>
                  <span className="text-slate-500 flex items-center gap-1">
                    L: <span className="text-slate-300">{index.low.toLocaleString('en-IN')}</span>
                  </span>
                  <span className={`px-1.5 py-0.2 rounded font-bold ${
                    index.status === 'Bullish' ? 'bg-emerald-900/30 text-emerald-400' : 'bg-rose-900/30 text-rose-400'
                  }`}>
                    {index.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Global & Secondary Indicators Sliding/Structured Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Global Stock Markets */}
        <div className="bg-terminal-card border border-terminal-border rounded-xl p-5 lg:col-span-2">
          <h4 className="text-xs font-mono tracking-wider text-slate-400 uppercase mb-3.5 flex items-center gap-2">
            <Globe size={14} className="text-terminal-accent" />
            Global Indexes Correlations
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {indexesStrStr.map((ind) => {
              const isGreen = ind.value.includes('+') || !ind.value.includes('-');
              return (
                <div
                  key={ind.name}
                  className="bg-slate-950/50 rounded-lg p-3 border border-slate-900 flex justify-between items-center"
                >
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">{ind.name}</div>
                    <div className="text-sm font-semibold font-mono text-slate-200 mt-0.5 truncate">{ind.value.split(' ')[0]}</div>
                  </div>
                  <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                    isGreen ? 'text-emerald-400 bg-emerald-950/20' : 'text-rose-400 bg-rose-950/20'
                  }`}>
                    {ind.change}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Commodities, Currencies, and Yield Metrics */}
        <div className="bg-terminal-card border border-terminal-border rounded-xl p-5">
          <h4 className="text-xs font-mono tracking-wider text-slate-400 uppercase mb-3.5 flex items-center gap-2">
            <Coins size={14} className="text-terminal-accent" />
            Macro Commodities & Currencies
          </h4>
          <div className="space-y-3">
            {otherIndicators.map((ind) => {
              let iconColor = 'text-sky-400';
              if (ind.name.includes('Crude')) iconColor = 'text-amber-500';
              if (ind.name.includes('Gold')) iconColor = 'text-yellow-500';
              if (ind.name.includes('VIX')) iconColor = 'text-purple-400';

              const isGreen = ind.value.includes('+') || ind.change.startsWith('+') || (ind.name.includes('VIX') && ind.value.includes('-')) || (!ind.change.startsWith('-') && !ind.name.includes('INR'));

              return (
                <div key={ind.name} className="flex justify-between items-center text-xs pb-2 border-b border-slate-800/40 last:border-0 last:pb-0">
                  <span className="text-slate-400 font-mono flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${iconColor.replace('text', 'bg')}`} />
                    {ind.name}
                  </span>
                  <div className="text-right">
                    <span className="font-mono text-slate-200 font-medium block">{ind.value}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
