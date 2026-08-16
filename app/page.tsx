'use client';

import React, { useState, useEffect } from 'react';
import { Coins, Layers, ArrowLeftRight, Activity, ShieldAlert, BarChart3, TrendingUp, Radio } from 'lucide-react';

interface CurrencyRates {
  [key: string]: number;
}

interface WhaleTx {
  id: string;
  amount: number;
  hash: string;
  time: string;
}

export default function BitcoinDashboard() {
  const [rates, setRates] = useState<CurrencyRates>({});
  const [currentBlock, setCurrentBlock] = useState(852400);
  const [fngValue, setFngValue] = useState(50);
  const [sentiment, setSentiment] = useState('Neutral');
  const [loading, setLoading] = useState(true);

  const [whaleTransactions, setWhaleTransactions] = useState<WhaleTx[]>([]);
  const [wsStatus, setWsStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');

  const [fiatAmount, setFiatAmount] = useState('1000');
  const [currency, setCurrency] = useState('KES');
  
  const [simCash, setSimCash] = useState('1000');
  const [simCurrency, setSimCurrency] = useState('USD');
  const [simResult, setSimResult] = useState<{ btcBought: number; advice: string } | null>(null);

  const NEXT_HALVING_BLOCK = 1050000;
  const blocksRemaining = Math.max(0, NEXT_HALVING_BLOCK - currentBlock);
  const daysRemaining = Math.round((blocksRemaining * 10) / 60 / 24);
  useEffect(() => {
    async function fetchDashboardMetrics() {
      try {
        const res = await fetch('/api/btc');
        if (res.ok) {
          const data = await res.json();
          setRates(data.rates);
          setCurrentBlock(data.block);
          setFngValue(data.fng);
          setSentiment(data.sentiment);
        }
        setLoading(false);
      } catch (error) {
        console.error("Dashboard multi-currency fetch error:", error);
        setLoading(false);
      }
    }

    fetchDashboardMetrics();
    const interval = setInterval(fetchDashboardMetrics, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setWsStatus('connecting');
    const ws = new WebSocket('wss://ws.blockchain.info/inv');

    ws.onopen = () => {
      setWsStatus('online');
      ws.send(JSON.stringify({ op: "unconfirmed_sub" }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.op === "utx" && data.x && data.x.out) {
          const totalSats = data.x.out.reduce((acc: number, output: any) => acc + (output.value || 0), 0);
          const btcAmount = totalSats / 100000000;

          if (btcAmount >= 10) {
            const newTx: WhaleTx = {
              id: data.x.hash.substring(0, 8) + Date.now(),
              amount: btcAmount,
              hash: data.x.hash,
              time: new Date().toLocaleTimeString()
            };

            setWhaleTransactions((prev) => [newTx, ...prev.slice(0, 9)]);
          }
        }
      } catch (err) {
        console.error("WebSocket message parsing error:", err);
      }
    };

    ws.onerror = () => setWsStatus('offline');
    ws.onclose = () => setWsStatus('offline');

    return () => ws.close();
  }, []);
  const calculateSats = () => {
    const amount = parseFloat(fiatAmount) || 0;
    if (amount <= 0) return 0;
    const currentPrice = rates[currency.toLowerCase()];
    if (!currentPrice) return 0;
    return Math.floor((amount / currentPrice) * 100000000);
  };

  const runSimulation = () => {
    const cash = parseFloat(simCash) || 0;
    if (cash <= 0) return;

    const targetedPrice = rates[simCurrency.toLowerCase()];
    const btcFraction = cash / targetedPrice;

    let strategicAdvice = '';
    if (fngValue <= 30) {
      strategicAdvice = `Market is in Extreme Fear (${fngValue}/100). Historically, this is considered a prime buying window ("Buy the Dip"). Your simulated trade acquired ${btcFraction.toFixed(6)} BTC.`;
    } else if (fngValue >= 70) {
      strategicAdvice = `Market is in Extreme Greed (${fngValue}/100). Retail FOMO is active. Be cautious of buying locally overextended positions as a sharp correction may occur.`;
    } else {
      strategicAdvice = `Market is currently Neutral (${fngValue}/100). The network is in a standard consolidation cycle. Dollar Cost Averaging (DCA) is a viable consideration here.`;
    }

    setSimResult({
      btcBought: btcFraction,
      advice: strategicAdvice
    });
  };

  const getIndexColor = () => {
    if (fngValue <= 30) return 'bg-red-500 text-red-400';
    if (fngValue >= 70) return 'bg-emerald-500 text-emerald-400';
    return 'bg-amber-500 text-amber-400';
  };

  const currencyOptions = [
    { code: 'USD', name: 'US Dollar ($)' },
    { code: 'KES', name: 'Kenyan Shilling (Sh)' },
    { code: 'ZMW', name: 'Zambian Kwacha (K)' },
    { code: 'NGN', name: 'Nigerian Naira (₦)' },
    { code: 'MWK', name: 'Malawian Kwacha (MK)' },
    { code: 'ZAR', name: 'South African Rand (R)' },
    { code: 'NAD', name: 'Namibian Dollar ($)' },
    { code: 'UGX', name: 'Ugandan Shilling (Sh)' },
    { code: 'GHS', name: 'Ghanaian Cedi (₵)' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-200">
        <Activity className="animate-spin text-orange-500 w-12 h-12 mb-4" />
        <p className="text-sm font-medium tracking-wide">Syncing Pan-African Ledger Nodes & Live Feeds...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 flex flex-col items-center">
      
      <div className="w-full max-w-5xl text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-orange-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">
          Bitcoin Multi-Workspace Terminal
        </h1>
        <p className="text-slate-400 mt-2 text-sm">
          A localized transaction workspace matching digital asset conversions to regional African profiles.
        </p>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center font-mono">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-500 block">Baseline Spot Index</span>
          <div className="text-xl font-bold text-slate-200 mt-1">
            ${rates.usd?.toLocaleString()} <span className="text-xs text-slate-500">USD</span>
          </div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-xs text-slate-500 block">Regional Anchor Node</span>
          <div className="text-xl font-bold text-slate-200 mt-1">
            {currency} {rates[currency.toLowerCase()]?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-center gap-3">
          <div className={`w-3 h-3 rounded-full ${getIndexColor().split(' ')}`} />
          <span className="text-xl font-bold text-slate-200">{fngValue}/100</span>
          <span className="text-xs text-slate-400 font-medium font-mono">({sentiment})</span>
        </div>
      </div>
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-3">
              <Layers className="text-orange-500 w-5 h-5" />
              <h2 className="text-lg font-bold">1. Block Scarcity & Sat Matrix</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <span className="text-xs font-mono text-slate-500 block">Block Height</span>
                <span className="text-xl font-mono font-bold">{currentBlock.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-xs font-mono text-slate-500 block">Next Halving In</span>
                <span className="text-xl font-mono font-bold text-orange-400">~{daysRemaining} days</span>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-mono text-slate-400 block">Convert Local Cash to Sats</label>
              <div className="relative">
                <input
                  type="number"
                  value={fiatAmount}
                  onChange={(e) => setFiatAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-base font-mono focus:outline-none focus:border-orange-500 text-slate-100"
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="absolute right-2 top-2 bg-slate-900 border border-slate-700 text-xs font-bold rounded-lg px-2 py-1 text-orange-400 focus:outline-none"
                >
                  {currencyOptions.map((opt) => (
                    <option key={opt.code} value={opt.code}>{opt.code}</option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Yield Output</span>
                <span className="text-2xl font-mono font-extrabold text-emerald-400">{calculateSats().toLocaleString()}</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Sats (Satoshis) derived at localized valuation rates</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-3">
              <BarChart3 className="text-orange-500 w-5 h-5" />
              <h2 className="text-lg font-bold">2. Sentiment Allocation Sandbox</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-2">Simulate Capital Allocation</label>
                <div className="relative">
                  <input
                    type="number"
                    value={simCash}
                    onChange={(e) => setSimCash(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-base font-mono focus:outline-none focus:border-orange-500 text-slate-100"
                  />
                  <select
                    value={simCurrency}
                    onChange={(e) => setSimCurrency(e.target.value)}
                    className="absolute right-2 top-2 bg-slate-900 border border-slate-700 text-xs font-bold rounded-lg px-2 py-1 text-orange-400 focus:outline-none"
                  >
                    {currencyOptions.map((opt) => (
                      <option key={opt.code} value={opt.code}>{opt.code}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={runSimulation}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-lg flex items-center justify-center gap-1.5"
              >
                <TrendingUp className="w-4 h-4" /> Simulate Purchase Order
              </button>

              {simResult && (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Simulated Assets Secured</span>
                    <span className="text-sm font-mono font-bold text-amber-400">{simResult.btcBought.toFixed(6)} BTC</span>
                  </div>
                  <div className="flex gap-2 items-start border-t border-slate-900 pt-2 mt-1">
                    <ShieldAlert className={`w-4 h-4 mt-0.5 flex-shrink-0 ${getIndexColor().split(' ')}`} />
                    <p className="text-xs text-slate-400 font-medium leading-relaxed">{simResult.advice}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      <div className="w-full max-w-5xl bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Radio className={`w-5 h-5 ${wsStatus === 'online' ? 'text-emerald-500 animate-pulse' : 'text-red-500'}`} />
            <h2 className="text-lg font-bold">3. Live On-Chain Whale Alert Feed</h2>
          </div>
          <span className={`text-xs font-mono px-2 py-0.5 rounded border ${wsStatus === 'online' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            Network: {wsStatus.toUpperCase()}
          </span>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 min-h-[160px] max-h-[240px] overflow-y-auto space-y-2 font-mono scrollbar-thin scrollbar-thumb-slate-800">
          {whaleTransactions.length === 0 ? (
            <div className="text-xs text-slate-500 flex items-center justify-center h-28 italic animate-pulse">
              Listening to global memory pool... awaiting high-volume transfers (&gt;10 BTC)
            </div>
          ) : (
            whaleTransactions.map((tx) => (
              <div key={tx.id} className="flex flex-col md:flex-row justify-between items-start md:items-center text-xs p-2 rounded bg-slate-900/50 border border-slate-800/40 hover:border-orange-500/20 transition-all gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-orange-400 font-bold">🚨 WHALE MOVEMENT:</span>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">{tx.amount.toFixed(2)} BTC</span>
                  <span className="text-slate-400">≈ ${(tx.amount * (rates.usd || 63000)).toLocaleString(undefined, {maximumFractionDigits:0})} USD</span>
                </div>
                <div className="text-slate-500 text-[11px] flex gap-3">
                  <span className="hidden sm:inline">Hash: {tx.hash.substring(0, 16)}...</span>
                  <span className="text-slate-400">{tx.time}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <footer className="mt-12 text-center text-[10px] text-slate-600 font-mono tracking-wide">
        Extended multi-currency terminal processing live streaming operations across regional distributed nodes.
      </footer>
    </main>
  );
}
