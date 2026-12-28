import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Activity, TrendingUp, TrendingDown, AlertCircle, Gauge, RefreshCw, Clock, DollarSign, Target, Zap, BarChart3, Layers, List, BookOpen, ChevronDown, ChevronUp, Star, GitBranch, Download, Filter, Brain, CheckCircle, XCircle, AlertTriangle, Info, HelpCircle, Shield, Sun, CloudDrizzle, CloudLightning, Sparkles, PauseCircle } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { useTradingMode } from "@/contexts/trading-mode-context";
import TopBatch from "@/components/trading/top-batch";
import BenchmarkList from "@/components/analytics/benchmark-list";
// BATCH_82 (2026-05-14): explicit asset_class prop + human-readable displayName for empty-state copy.
// Pre-B82: panels stuck on "Loading..." because the endpoint returned 38-133s + empty due to
// writer-side asset-class drop. Post-B82: endpoint < 5s + populated. When still empty (legitimately
// no data yet for an asset class), show clear "No <DisplayName> data yet — accumulating" message.
import { ASSET_CLASS_REGISTRY, type AssetClass } from "@shared/asset-classes";
import { fmtCalibrationResult } from "@shared/calscore-format";
import GovernanceSection from "@/components/analytics/governance-section";
import { apiFetch } from "@/lib/api";

// B-4.7: per-class regime bundles served alongside the (crypto) top-level data.
interface PerClassIndicator {
  marketRegime: string;
  voteStatus: 'LIVE' | 'IDLE_OR_WARMING';
  regimeScore: number;
  regimePercentage: number;
  globalFrictionScore: number | null;
  frictionStatus: string;
}

interface MarketIndicatorsData {
  ok: boolean;
  perClass?: {
    crypto_spot: PerClassIndicator;
    xstock_spot: PerClassIndicator;
  };
  data: {
    marketRegime: string;
    regimeTitle: string;
    regimeDescription: string;
    regimeScore: number; // Directive 11.4H.4A-Fix: Dynamic 0-100 regime score
    regimePercentage: number; // Directive 11.4H.4A-Fix: Percentage of pairs in this regime
    favoredSignalTypes: string[];
    favoredStrategies: string[];
    globalFrictionScore: number;
    frictionSampleSize: number; // Directive 11.7I.a-03: Number of symbols used in calculation
    frictionStatus: string;
    frictionColor: 'green' | 'yellow' | 'orange' | 'red';
    frictionEmoji: string;
    frictionNarrative: string;
    frictionDisplay: string;
    globalDBSScore: number | null;
    globalDBSCategory: string;
    globalDBSPairCount: number;
    // B63 Item 16: snapshot staleness flags. `globalDBSIsStale` is true when the
    // store dropped below 20-pair floor and is serving a prior good snapshot.
    // `globalDBSSnapshotAgeSeconds` is the age of whatever snapshot is currently served.
    globalDBSIsStale?: boolean;
    globalDBSSnapshotAgeSeconds?: number | null;
  };
  timestamp: string;
}

interface NarrativeEvent {
  id: string;
  timestamp: string;
  type: string;
  symbol: string;
  message: string;
  details?: Record<string, any>;
}

interface NarrativeFeedData {
  ok: boolean;
  data: NarrativeEvent[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    byType: Record<string, number>;
  };
}

interface MarketEvent {
  id: string;
  type: 'REGIME_TRANSITION' | 'FRICTION_TRANSITION' | 'SYSTEM_ALERT';
  message: string;
  explanation: string;
  previousValue?: string;
  newValue?: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
}

interface MarketEventsData {
  ok: boolean;
  events: MarketEvent[];
}

type UnifiedEventType = 'TRADE' | 'MARKET' | 'SYSTEM';

interface UnifiedEvent {
  id: string;
  timestamp: string;
  eventCategory: UnifiedEventType;
  type: string;
  symbol?: string;
  message: string;
  explanation?: string;
  details?: Record<string, any>;
  severity?: string;
}

interface FilterState {
  status: 'PASS' | 'BLOCKED' | 'SKIPPED' | 'DRIFT';
  reason: string;
  threshold?: number;
  confidence?: number;
  riskRatio?: number;
}

interface WeightContribution {
  volZ: number;
  trendZ: number;
  adx: number;
  momentum: number;
  [key: string]: number;
}

interface ModelDiagnostics {
  calibrationDrift: number;
  meanConfidence: number;
  accuracy7d: number;
  weightContribution: WeightContribution;
}

interface TraceDecision {
  pair: string;
  signalType: string;
  predictedRegime: string;
  modelUsed: string;
  decision: string;
  tracePath: string[];
  timestamp: string;
  confidence?: number;
  finalScore?: number;
}

interface PredictiveDiagnosticsData {
  ok: boolean;
  schema: string;
  timestamp: string;
  predictiveModels: Record<string, ModelDiagnostics>;
  filters: Record<string, FilterState>;
  recentDecisions: TraceDecision[];
  telemetryStats: {
    totalSignalsProcessed: number;
    passRate: number;
    avgConfidence: number;
    driftWarnings: number;
  };
}

const getRegimeIcon = (regime: string) => {
  if (regime.includes('TREND_FRIENDLY') || regime.includes('BULL')) return <TrendingUp className="w-5 h-5 text-green-500" />;
  if (regime.includes('HIGH_VOLATILITY') || regime.includes('BEAR')) return <TrendingDown className="w-5 h-5 text-red-500" />;
  if (regime.includes('IMPULSE_EXPANSION') || regime.includes('HIGH_VOL_IMPULSE')) return <Zap className="w-5 h-5 text-emerald-500" />;
  if (regime === 'EXTREME_NOISE') return <AlertCircle className="w-5 h-5 text-red-500 animate-pulse" />;
  return <Activity className="w-5 h-5 text-yellow-500" />;
};

const getDBSColor = (category: string): string => {
  if (category.includes('UP_STRONG') || category.includes('UP_MODERATE')) return 'text-green-400';
  if (category.includes('UP_WEAK')) return 'text-green-300';
  if (category === 'NEUTRAL') return 'text-yellow-400';
  if (category.includes('DOWN_WEAK')) return 'text-yellow-300';
  if (category.includes('DOWN_MODERATE') || category.includes('DOWN_STRONG')) return 'text-red-400';
  return 'text-muted-foreground';
};

const getDBSBadgeColor = (category: string): string => {
  if (category.includes('UP_STRONG') || category.includes('UP_MODERATE')) return 'bg-green-500/20 text-green-400 border-green-500/30';
  if (category.includes('UP_WEAK')) return 'bg-green-500/10 text-green-300 border-green-500/20';
  if (category === 'NEUTRAL') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
  if (category.includes('DOWN_WEAK')) return 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20';
  if (category.includes('DOWN_MODERATE')) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
  if (category.includes('DOWN_STRONG')) return 'bg-red-500/20 text-red-400 border-red-500/30';
  return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
};

/**
 * HF6B: Dynamic narrative for Global Directional Bias.
 * Matches the friction narrative pattern — adjusts text based on current category.
 */
const getDBSNarrative = (category: string): string => {
  switch (category) {
    case 'UP_STRONG':
      return 'Strong upward momentum across the market. Most pairs are trending up with high conviction. Long-only strategies should find abundant opportunities with favorable directional alignment.';
    case 'UP_MODERATE':
      return 'Moderate upward bias in the market. A majority of pairs are trending upward, creating a favorable environment for long positions. Strategy confidence receives a boost from directional alignment.';
    case 'UP_WEAK':
      return 'Slight upward tilt in the market. Marginally more pairs are trending up than down, but conviction is low. Strategies should not rely heavily on directional alignment.';
    case 'NEUTRAL':
      return 'No clear directional bias. The market is balanced between upward and downward pressure. Strategies perform based on their own merit without directional tailwind or headwind.';
    case 'DOWN_WEAK':
      return 'Slight downward tilt in the market. Marginally more pairs are trending down, creating a mild headwind for long-only strategies. Exercise caution with aggressive entries.';
    case 'DOWN_MODERATE':
      return 'Moderate downward pressure across the market. Many pairs are declining, making long entries more challenging. Strategy confidence is penalized for counter-trend positioning.';
    case 'DOWN_STRONG':
      return 'Strong downward momentum across the market. Most pairs are in decline. Long-only strategies face significant headwinds. Defensive and mean-reversion setups are preferred.';
    default:
      return 'Directional bias data is being calculated. The score will update as pair-level data becomes available.';
  }
};

const getRegimeBadgeColor = (regime: string) => {
  if (regime.includes('TREND_FRIENDLY_STABLE') || regime.includes('BULL_STABLE')) return 'bg-green-500/20 text-green-400 border-green-500/30';
  if (regime.includes('IMPULSE_EXPANSION') || regime.includes('HIGH_VOL_IMPULSE') || regime.includes('BULL_VOLATILE')) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
  if (regime.includes('HIGH_VOLATILITY_UNSTABLE') || regime.includes('BEAR_VOLATILE') || regime.includes('BEAR_STABLE')) return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
  if (regime.includes('RANGE_BOUND_STABLE') || regime.includes('LOW_VOL_CHOP')) return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  if (regime === 'EXTREME_NOISE') return 'bg-red-600/30 text-red-300 border-red-600/50';
  if (regime.includes('STRUCTURAL_TRANSITION') || regime.includes('TRANSITION')) return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
};

const getFrictionBgColor = (color: string) => {
  switch (color) {
    case 'green': return 'bg-green-500';
    case 'yellow': return 'bg-yellow-500';
    case 'orange': return 'bg-orange-500';
    case 'red': return 'bg-red-500';
    default: return 'bg-gray-500';
  }
};

const getEventTypeIcon = (type: string) => {
  switch (type) {
    case 'TRADE_OPENED': return <DollarSign className="w-4 h-4 text-green-500" />;
    case 'TRADE_CLOSED': return <Target className="w-4 h-4 text-blue-500" />;
    case 'DSE_RESIZE': return <BarChart3 className="w-4 h-4 text-yellow-500" />;
    case 'TRAILING_EXIT_UPDATE': return <Zap className="w-4 h-4 text-purple-500" />;
    case 'MANUAL_OVERRIDE': return <AlertCircle className="w-4 h-4 text-orange-500" />;
    case 'REGIME_TRANSITION': return <Layers className="w-4 h-4 text-cyan-500" />;
    case 'FRICTION_TRANSITION': return <Gauge className="w-4 h-4 text-amber-500" />;
    case 'SYSTEM_ALERT': return <AlertCircle className="w-4 h-4 text-red-500" />;
    default: return <Activity className="w-4 h-4 text-muted-foreground" />;
  }
};

const getEventTypeBadge = (type: string, eventCategory?: UnifiedEventType) => {
  const colors: Record<string, string> = {
    'TRADE_OPENED': 'bg-green-500/20 text-green-400',
    'TRADE_CLOSED': 'bg-blue-500/20 text-blue-400',
    'DSE_RESIZE': 'bg-yellow-500/20 text-yellow-400',
    'TRAILING_EXIT_UPDATE': 'bg-purple-500/20 text-purple-400',
    'MANUAL_OVERRIDE': 'bg-orange-500/20 text-orange-400',
    'REGIME_TRANSITION': 'bg-cyan-500/20 text-cyan-400',
    'FRICTION_TRANSITION': 'bg-amber-500/20 text-amber-400',
    'SYSTEM_ALERT': 'bg-red-500/20 text-red-400',
  };
  const labels: Record<string, string> = {
    'TRADE_OPENED': 'Trade Open',
    'TRADE_CLOSED': 'Trade Close',
    'DSE_RESIZE': 'DSE Resize',
    'TRAILING_EXIT_UPDATE': 'Trailing Exit',
    'MANUAL_OVERRIDE': 'Manual',
    'REGIME_TRANSITION': 'Regime Change',
    'FRICTION_TRANSITION': 'Friction Change',
    'SYSTEM_ALERT': 'System Alert',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[type] || 'bg-muted text-muted-foreground'}`}>
      {labels[type] || type}
    </span>
  );
};

const getEventCategoryBadge = (category: UnifiedEventType) => {
  const styles: Record<UnifiedEventType, string> = {
    'TRADE': 'bg-green-500/10 text-green-400 border border-green-500/30',
    'MARKET': 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30',
    'SYSTEM': 'bg-red-500/10 text-red-400 border border-red-500/30',
  };
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${styles[category]}`}>
      {category}
    </span>
  );
};

function FrozenHeader({ indicators, isLoading }: { indicators: MarketIndicatorsData | undefined; isLoading: boolean }) {
  if (isLoading || !indicators?.data) {
    return (
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <div className="animate-pulse bg-muted rounded h-8 w-32"></div>
            <div className="animate-pulse bg-muted rounded h-8 w-24"></div>
          </div>
        </div>
      </div>
    );
  }

  const { data } = indicators;
  
  return (
    <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {getRegimeIcon(data.marketRegime)}
            <Badge variant="outline" className={`font-semibold ${getRegimeBadgeColor(data.marketRegime)}`}>
              {indicators.perClass && <span className="text-[10px] mr-1 opacity-70">CRYPTO</span>}
              <span className="font-mono mr-1">{data.regimeScore ?? 50}</span>
              {data.regimeTitle || data.marketRegime.replace(/_/g, ' ')}
            </Badge>
            {data.regimePercentage > 0 && (
              <span className="text-xs text-muted-foreground">({data.regimePercentage}% of pairs)</span>
            )}
            {/* B-4.7: xStock regime rides its OWN per-class vote (no longer hidden
                behind the crypto-dominated mixed vote). IDLE/WARMING = weekend
                boundary / US holiday / cold start — xStocks trade 24/5. */}
            {indicators.perClass?.xstock_spot && (
              <Badge variant="outline" className={`font-semibold ${indicators.perClass.xstock_spot.voteStatus === 'LIVE' ? getRegimeBadgeColor(indicators.perClass.xstock_spot.marketRegime) : 'opacity-60'}`}>
                <span className="text-[10px] mr-1 opacity-70">XSTOCK</span>
                {indicators.perClass.xstock_spot.voteStatus === 'LIVE' ? (
                  <>
                    <span className="font-mono mr-1">{indicators.perClass.xstock_spot.regimeScore ?? 50}</span>
                    {indicators.perClass.xstock_spot.marketRegime.replace(/_/g, ' ')}
                    {indicators.perClass.xstock_spot.regimePercentage > 0 && (
                      <span className="ml-1 text-[10px] opacity-70">({indicators.perClass.xstock_spot.regimePercentage}%)</span>
                    )}
                  </>
                ) : (
                  <span className="text-muted-foreground">IDLE / WARMING</span>
                )}
              </Badge>
            )}
          </div>
          
          <Separator orientation="vertical" className="h-6" />
          
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Friction:</span>
            {data.globalFrictionScore !== null && data.globalFrictionScore !== undefined ? (
              <div className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-full ${getFrictionBgColor(data.frictionColor)}`}></div>
                <span className="font-mono font-medium">{data.globalFrictionScore}</span>
                <span className="text-sm text-muted-foreground">({data.frictionStatus})</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-xs text-muted-foreground cursor-help flex items-center gap-1">
                        <HelpCircle className="w-3 h-3" />
                        n={data.frictionSampleSize || 0}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs z-50" side="bottom" sideOffset={8}>
                      <p className="text-sm font-medium mb-1">Friction Sample Size</p>
                      <p className="text-xs text-muted-foreground">
                        Calculated from {data.frictionSampleSize || 0} cryptocurrency pairs with available spread data.
                        {(data.frictionSampleSize || 0) < 20 && (
                          <span className="block mt-1 text-yellow-400">
                            Low sample size may affect accuracy. More pairs will be included as market data becomes available.
                          </span>
                        )}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            ) : (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1.5 cursor-help">
                      <div className="w-2.5 h-2.5 rounded-full bg-gray-500 animate-pulse"></div>
                      <span className="font-mono font-medium text-muted-foreground italic">Insufficient Data</span>
                      <HelpCircle className="w-3 h-3 text-muted-foreground" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs z-50" side="bottom" sideOffset={8}>
                    <p className="text-sm font-medium mb-1">Friction Data Unavailable</p>
                    <p className="text-xs text-muted-foreground">
                      Global friction requires an active ticker feed from the exchange.
                      This is a market condition metric, not a learning metric — it does not depend on simulated trades.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Friction will appear when live price feeds are connected.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          <span>Updated {formatDistanceToNow(new Date(indicators.timestamp), { addSuffix: true })}</span>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// B-5 AMR (Obj-8 UI): per-class Adaptive Market Response weather panel.
// Reads /api/diagnostics/amr/current. The plain-language behavior
// descriptions are TEMPLATED from the live DB-governed dials served by the
// endpoint — never hardcoded numbers that could drift from a retune.
// ═══════════════════════════════════════════════════════════════════════════

type AmrClassification = 'CALM' | 'CHOPPY' | 'STORMY' | 'FAVORABLE' | 'IDLE';
type AmrMode = 'NORMAL' | 'AGGRESSIVE' | 'DEFENSIVE' | 'SURVIVAL';

interface AmrDialSet {
  positionSizeMultiplier: number;
  stopLossDistanceMultiplier: number;
  takeProfitDistanceMultiplier: number;
  entryCooldownMultiplier: number;
  slotCap: number;
}

interface AmrHealthReading {
  input: string;
  fresh: boolean;
  inBounds: boolean;
  varying: boolean | null;
  crossConsistent: boolean | null;
  quarantined: boolean;
  detail?: string;
}

interface AmrReport {
  classification: AmrClassification;
  continuousScore: number | null;
  cycleTs: number;
  inputs: {
    regime: string | null;
    votePct: number | null;
    voteStatus: string;
    frictionScore: number | null;
    frictionReason: string | null;
    frictionSampleSize: number;
    dbsScore: number | null;
    dbsIsStale: boolean;
    flipsInWindow: number | null;
    evGapRatio: number | null;
    evGapN: number;
    macroMaxAbsZ: number | null;
  };
  health: AmrHealthReading[];
  triggers: string[];
  staleness: string[];
  resolvedMode: AmrMode | null;
}

interface AmrClassBlock {
  flag: 'disabled' | 'shadow' | 'active' | 'unresolved';
  report: AmrReport | null;
  mode: AmrMode | null;
  dials: Record<AmrMode, AmrDialSet> | null;
}

interface AmrCurrentData {
  ok: boolean;
  byClass: { crypto_spot?: AmrClassBlock; xstock_spot?: AmrClassBlock };
  timestamp: string;
}

const AMR_WEATHER_BADGE: Record<AmrClassification, string> = {
  CALM: 'bg-green-500/20 text-green-400 border-green-500/30',
  FAVORABLE: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  CHOPPY: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  STORMY: 'bg-red-500/20 text-red-400 border-red-500/40',
  IDLE: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

const AMR_WEATHER_BAR: Record<AmrClassification, string> = {
  CALM: 'bg-green-500', FAVORABLE: 'bg-emerald-400', CHOPPY: 'bg-amber-500',
  STORMY: 'bg-red-500', IDLE: 'bg-gray-500',
};

const AMR_FLAG_BADGE: Record<string, string> = {
  shadow: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  disabled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  unresolved: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const AMR_FLAG_NOTE: Record<string, string> = {
  shadow: 'Shadow mode — the weather is computed and recorded every 30 seconds, but nothing is applied to trading yet. The panel shows what the system WOULD be doing.',
  active: 'Active — posture changes below are applied to trading.',
  disabled: 'Off — no weather is computed for this asset class.',
  unresolved: 'Flag state could not be resolved — check the runtime configuration.',
};

const AMR_MODE_BY_CLASSIFICATION: Record<Exclude<AmrClassification, 'IDLE'>, AmrMode> = {
  CALM: 'NORMAL', CHOPPY: 'DEFENSIVE', STORMY: 'SURVIVAL', FAVORABLE: 'AGGRESSIVE',
};

function getAmrWeatherIcon(c: AmrClassification) {
  switch (c) {
    case 'CALM': return <Sun className="w-4 h-4 text-green-400" />;
    case 'CHOPPY': return <CloudDrizzle className="w-4 h-4 text-amber-400" />;
    case 'STORMY': return <CloudLightning className="w-4 h-4 text-red-400" />;
    case 'FAVORABLE': return <Sparkles className="w-4 h-4 text-emerald-300" />;
    case 'IDLE': return <PauseCircle className="w-4 h-4 text-gray-400" />;
  }
}

const fmtAmrPct = (x: number) => `${Math.round(x * 100)}%`;
const fmtAmrX = (x: number) => `${x}x`;

function amrMarketMeaning(c: AmrClassification, label: string, isXstock: boolean): string {
  switch (c) {
    case 'CALM':
      return `Normal ${label} conditions — friction, directional bias, and regime stability all read ordinary. Nothing unusual to react to.`;
    case 'CHOPPY':
      return `Conditions are degrading — elevated friction (wider spreads), regime instability, or weakening readings. The ${label} market is harder to trade profitably than usual.`;
    case 'STORMY':
      return `Hostile ${label} conditions — high friction, an unstable regime, or stressed readings. Most new entries here would lose after costs.${isXstock ? ' For xStocks this is also the designed overnight read: spreads run far wider outside US market hours.' : ''}`;
    case 'FAVORABLE':
      return `Unusually good ${label} conditions, confirmed by the FULL evidence set — favorable is never declared from partial or warming data.`;
    case 'IDLE':
      return isXstock
        ? 'No live readings — the xStock market is closed (weekend boundary) or readings are still warming after a restart.'
        : 'Readings are still warming — not enough fresh observations to issue a weather call.';
  }
}

function amrWouldDo(c: AmrClassification, dials: Record<AmrMode, AmrDialSet> | null): string {
  if (c === 'IDLE') {
    return 'No posture decision is made: the system holds, then re-seeds carefully when readings resume — by design it can never wake directly into the aggressive stance.';
  }
  const d = dials?.[AMR_MODE_BY_CLASSIFICATION[c]];
  if (!d) return 'Response dial values unavailable.';
  switch (c) {
    case 'CALM': {
      // NORMAL is seeded 1.0 across the board but stays DB-tunable — if any
      // dial is retuned off baseline, show the live numbers instead of prose
      // that would silently go stale (Langston J1 rider).
      const allBaseline = d.positionSizeMultiplier === 1 && d.stopLossDistanceMultiplier === 1
        && d.takeProfitDistanceMultiplier === 1 && d.entryCooldownMultiplier === 1;
      return allBaseline
        ? `Trade as standard: full position size, normal stop and target distances, normal re-entry waits, up to ${d.slotCap} open positions.`
        : `Trade at the NORMAL baseline: position size ${fmtAmrX(d.positionSizeMultiplier)}, stops ${fmtAmrX(d.stopLossDistanceMultiplier)}, targets ${fmtAmrX(d.takeProfitDistanceMultiplier)}, re-entry waits ${fmtAmrX(d.entryCooldownMultiplier)}, up to ${d.slotCap} open positions.`;
    }
    case 'CHOPPY':
      return `Get defensive: position sizes cut to ${fmtAmrPct(d.positionSizeMultiplier)} of normal, stops widened to ${fmtAmrX(d.stopLossDistanceMultiplier)} (whipsaw protection), profit targets pulled in to ${fmtAmrX(d.takeProfitDistanceMultiplier)}, re-entry waits ${fmtAmrX(d.entryCooldownMultiplier)} longer, at most ${d.slotCap} open positions.`;
    case 'STORMY':
      return `Survival posture: sizes drop to ${fmtAmrPct(d.positionSizeMultiplier)} of normal, stops widen to ${fmtAmrX(d.stopLossDistanceMultiplier)}, targets tighten to ${fmtAmrX(d.takeProfitDistanceMultiplier)}, re-entry waits stretch to ${fmtAmrX(d.entryCooldownMultiplier)}, and only ${d.slotCap} positions may be open — expect very few new trades.`;
    case 'FAVORABLE':
      // Stop clause renders only when AGGRESSIVE's stop dial leaves baseline
      // (seeded 1.0, DB-tunable) — never silently omit a dial Kyle would feel
      // (Langston note 2).
      return `Press the edge: position sizes increase to ${fmtAmrX(d.positionSizeMultiplier)}, ${d.stopLossDistanceMultiplier !== 1 ? `stops at ${fmtAmrX(d.stopLossDistanceMultiplier)}, ` : ''}profit targets stretch to ${fmtAmrX(d.takeProfitDistanceMultiplier)}, re-entries speed up (${fmtAmrX(d.entryCooldownMultiplier)} wait), up to ${d.slotCap} open positions. The signal-quality bar does NOT drop — same standards, pressed harder.`;
  }
}

const AMR_INPUT_LABELS: Record<string, string> = {
  vote: 'Regime vote',
  friction: 'Friction',
  dbs: 'DBS',
  macro: 'Macro',
};

function amrHealthChipState(h: AmrHealthReading): { dot: string; note: string } {
  if (h.quarantined || !h.inBounds) return { dot: 'bg-red-500', note: 'Quarantined — reading outside plausibility rails, never consumed' };
  if (h.varying === false) return { dot: 'bg-red-500', note: 'Stuck value — feed may be frozen' };
  if (h.crossConsistent === false) return { dot: 'bg-red-500', note: 'Second source disagrees — divergence alert open' };
  if (!h.fresh) return { dot: 'bg-amber-500', note: h.detail ? `No fresh reading (${h.detail})` : 'No fresh reading' };
  if (h.varying === null) return { dot: 'bg-gray-400', note: 'Healthy — variance check still warming' };
  return { dot: 'bg-green-500', note: 'Healthy' };
}

function AmrClassCard({ klass, block }: { klass: 'crypto_spot' | 'xstock_spot'; block: AmrClassBlock | undefined }) {
  const label = klass === 'crypto_spot' ? 'Crypto' : 'xStock';
  const isXstock = klass === 'xstock_spot';
  const [legendOpen, setLegendOpen] = useState(false);

  if (!block) {
    return (
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">{label}</CardTitle></CardHeader>
        <CardContent><p className="text-sm text-muted-foreground italic">No weather data returned for this class.</p></CardContent>
      </Card>
    );
  }

  const { flag, report, dials } = block;
  const score = report?.continuousScore ?? null;
  const mode = report?.resolvedMode ?? block.mode ?? null;

  const rawValues: Record<string, string> = {
    vote: report?.inputs.votePct !== null && report?.inputs.votePct !== undefined ? `${report.inputs.votePct.toFixed(0)}% (${report.inputs.regime ?? '—'})` : '—',
    friction: report?.inputs.frictionScore !== null && report?.inputs.frictionScore !== undefined ? `${report.inputs.frictionScore.toFixed(0)} (n=${report.inputs.frictionSampleSize})` : (report?.inputs.frictionReason ?? '—'),
    dbs: report?.inputs.dbsScore !== null && report?.inputs.dbsScore !== undefined ? report.inputs.dbsScore.toFixed(2) : '—',
    macro: report?.inputs.macroMaxAbsZ !== null && report?.inputs.macroMaxAbsZ !== undefined ? `|z| ${report.inputs.macroMaxAbsZ.toFixed(2)}` : '—',
  };

  return (
    <Card data-testid={`amr-card-${klass}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base flex items-center gap-2">
            {label} Weather
            <Badge variant="outline" className={`text-[10px] uppercase ${AMR_FLAG_BADGE[flag] ?? AMR_FLAG_BADGE.unresolved}`}>{flag}</Badge>
          </CardTitle>
          {report && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDistanceToNow(new Date(report.cycleTs), { addSuffix: true })}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {flag === 'disabled' || !report ? (
          <p className="text-sm text-muted-foreground italic">
            {flag === 'disabled' ? AMR_FLAG_NOTE.disabled : 'First weather cycle pending — readings warm up within a minute of startup.'}
          </p>
        ) : (
          <>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant="outline" className={`font-semibold text-sm px-2.5 py-1 ${AMR_WEATHER_BADGE[report.classification]}`}>
                <span className="mr-1.5">{getAmrWeatherIcon(report.classification)}</span>
                {report.classification}
              </Badge>
              {score !== null && (
                <div className="flex items-center gap-2 flex-1 min-w-[120px]">
                  <span className="font-mono text-sm">{score.toFixed(3)}</span>
                  <div className="h-1.5 rounded bg-muted flex-1 overflow-hidden">
                    <div className={`h-full rounded ${AMR_WEATHER_BAR[report.classification]}`} style={{ width: `${Math.round(score * 100)}%` }} />
                  </div>
                </div>
              )}
              <span className="text-sm text-muted-foreground">
                {mode === null
                  ? 'Holding prior posture'
                  : flag === 'active' ? <>Running <span className="font-semibold text-foreground">{mode}</span></>
                  : <>Would run <span className="font-semibold text-foreground">{mode}</span></>}
              </span>
            </div>

            <div className="text-sm space-y-1.5">
              <p>{amrMarketMeaning(report.classification, label, isXstock)}</p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">{flag === 'active' ? 'Response: ' : 'Would do: '}</span>
                {amrWouldDo(report.classification, dials)}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <TooltipProvider>
                {report.health.map(h => {
                  const s = amrHealthChipState(h);
                  return (
                    <Tooltip key={h.input}>
                      <TooltipTrigger asChild>
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-xs cursor-help">
                          <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                          {AMR_INPUT_LABELS[h.input] ?? h.input}
                          <span className="font-mono text-muted-foreground">{rawValues[h.input] ?? ''}</span>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs z-50" side="bottom" sideOffset={6}>
                        <p className="text-xs">{s.note}</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </TooltipProvider>
            </div>

            {report.triggers.length > 0 && (
              <div className="text-xs space-y-0.5">
                {report.triggers.map((t, i) => (
                  <p key={i} className="flex items-center gap-1.5 text-muted-foreground"><Zap className="w-3 h-3 text-cyan-400 shrink-0" />{t}</p>
                ))}
              </div>
            )}
            {report.staleness.length > 0 && (
              <div className="text-xs space-y-0.5">
                {report.staleness.map((s, i) => (
                  <p key={i} className="flex items-center gap-1.5 text-amber-400"><AlertTriangle className="w-3 h-3 shrink-0" />{s}</p>
                ))}
              </div>
            )}
          </>
        )}

        <Collapsible open={legendOpen} onOpenChange={setLegendOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              {legendOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              What each weather reading means for {label}
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-2">
            {(['CALM', 'CHOPPY', 'STORMY', 'FAVORABLE', 'IDLE'] as AmrClassification[]).map(c => (
              <div key={c} className={`text-xs p-2 rounded border ${report?.classification === c ? 'border-primary/50 bg-primary/5' : 'border-border/50'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className={`text-[10px] ${AMR_WEATHER_BADGE[c]}`}>{getAmrWeatherIcon(c)}<span className="ml-1">{c}</span></Badge>
                  <span className="text-muted-foreground">→ {c === 'IDLE' ? 'hold (no decision)' : AMR_MODE_BY_CLASSIFICATION[c]}</span>
                  {report?.classification === c && <span className="text-[10px] text-primary font-medium ml-auto">CURRENT</span>}
                </div>
                <p className="text-muted-foreground">{amrMarketMeaning(c, label, isXstock)}</p>
                <p className="text-muted-foreground mt-0.5"><span className="font-medium">If active: </span>{amrWouldDo(c, dials)}</p>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <p className="text-[11px] text-muted-foreground italic border-t pt-2">{AMR_FLAG_NOTE[flag] ?? AMR_FLAG_NOTE.unresolved}</p>
      </CardContent>
    </Card>
  );
}

function AmrWeatherSection() {
  const { data, isLoading, error } = useQuery<AmrCurrentData>({
    queryKey: ['/api/diagnostics/amr/current'],
    queryFn: async () => apiFetch(`/api/diagnostics/amr/current?t=${Date.now()}`),
    refetchInterval: 30 * 1000, // matches the 30s weather cycle
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  if (error) {
    return (
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-lg">Adaptive Market Response — Weather Report</CardTitle></CardHeader>
        <CardContent><p className="text-sm text-muted-foreground">Weather endpoint unreachable — see console for details.</p></CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3" data-testid="amr-weather-section">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Gauge className="w-5 h-5 text-muted-foreground" />
          Adaptive Market Response — Weather Report
        </h2>
        <p className="text-sm text-muted-foreground">
          Per-asset-class market weather, read every 30 seconds from live inputs (regime vote, friction, DBS, stability, expectancy gap, macro).
        </p>
      </div>
      {isLoading || !data ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="animate-pulse bg-muted rounded-lg h-44" />
          <div className="animate-pulse bg-muted rounded-lg h-44" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <AmrClassCard klass="crypto_spot" block={data.byClass.crypto_spot} />
          <AmrClassCard klass="xstock_spot" block={data.byClass.xstock_spot} />
        </div>
      )}
    </div>
  );
}

// Phase 14.1 HF8 (C1): Interface for /api/regime-map response
interface RegimeMapStrategy {
  strategy: string;
  strategyKey: string;
  signalType: 'QUANT' | 'PATTERN' | 'HYBRID';
  patternType: string | null;
  secondaryMetrics: string;
}

interface RegimeMapEntry {
  regime: string;
  displayName: string;
  title: string;
  description: string;
  strategies: RegimeMapStrategy[];
  riskMultiplier: number;
  minConfidence: number;
}

interface RegimeMapData {
  schemaVersion: string;
  regimeCount: number;
  regimes: RegimeMapEntry[];
}

function MarketOverviewSection({ indicators, error, onRetry }: { indicators: MarketIndicatorsData | undefined; error?: any; onRetry?: () => void }) {
  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-8">
          <AlertCircle className="w-10 h-10 text-yellow-500 mb-3" />
          <p className="text-sm text-muted-foreground mb-3">Market indicators temporarily unavailable</p>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }
  if (!indicators?.data) return null;
  
  const { data } = indicators;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Market Overview
        </CardTitle>
        <CardDescription>Current market conditions and what they mean for trading</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Global Market Regime
          </h4>
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
            <div className="mt-1">
              {getRegimeIcon(data.marketRegime)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono font-bold text-xl">{data.regimeScore ?? 50}</span>
                <p className="font-semibold text-lg">{data.regimeTitle || data.marketRegime.replace(/_/g, ' ')}</p>
                <Badge variant="outline" className={`text-xs ${getRegimeBadgeColor(data.marketRegime)}`}>
                  Active
                </Badge>
                {data.regimePercentage > 0 && (
                  <span className="text-xs text-muted-foreground">({data.regimePercentage}% of pairs)</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {data.regimeDescription}
              </p>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h4 className="text-sm font-medium mb-2">Favored Signal Types</h4>
            <div className="flex flex-wrap gap-2">
              {(data.favoredSignalTypes || []).map((signalType) => (
                <Badge key={signalType} variant="secondary" className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                  {signalType}
                </Badge>
              ))}
              {(!data.favoredSignalTypes || data.favoredSignalTypes.length === 0) && (
                <span className="text-sm text-muted-foreground">None recommended</span>
              )}
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium mb-2">Favored Strategies</h4>
            <div className="flex flex-wrap gap-2">
              {(data.favoredStrategies || []).map((strategy) => (
                <Badge key={strategy} variant="secondary">
                  {strategy}
                </Badge>
              ))}
              {(!data.favoredStrategies || data.favoredStrategies.length === 0) && (
                <span className="text-sm text-muted-foreground">No active strategies for current regime</span>
              )}
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <Gauge className="w-4 h-4" />
            Global Friction Score
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-xs text-muted-foreground cursor-help flex items-center gap-1 ml-auto">
                    <HelpCircle className="w-3.5 h-3.5" />
                    Sample: {data.frictionSampleSize || 0} pairs
                  </span>
                </TooltipTrigger>
                <TooltipContent className="max-w-sm">
                  <p className="text-sm font-medium mb-1">How Friction is Calculated</p>
                  <p className="text-xs text-muted-foreground mb-2">
                    Global friction is computed from real-time spread, slippage, and fee data across actively traded pairs.
                    The score (0-100) indicates overall market liquidity conditions.
                  </p>
                  <p className="text-xs">
                    <span className="font-medium">Current sample:</span> {data.frictionSampleSize || 0} cryptocurrency pairs
                    {(data.frictionSampleSize || 0) < 20 && (
                      <span className="block mt-1 text-yellow-400">
                        Low sample size during market initialization. Score accuracy improves as more pairs become active.
                      </span>
                    )}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-mono font-bold">{data.globalFrictionScore}</span>
              <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                data.frictionColor === 'green' ? 'bg-green-500/20 text-green-400' :
                data.frictionColor === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' :
                data.frictionColor === 'orange' ? 'bg-orange-500/20 text-orange-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {data.frictionStatus}
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all ${getFrictionBgColor(data.frictionColor)}`}
                style={{ width: `${data.globalFrictionScore}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 - High Liquidity</span>
              <span>50 - Normal</span>
              <span>100 - Frozen</span>
            </div>
            <div className="p-4 rounded-lg bg-muted/50 mt-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {data.frictionNarrative || 'Friction narrative not available.'}
              </p>
            </div>
          </div>
        </div>
        
        <Separator />

        {/* Phase 14: Global Directional Bias Section */}
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Global Directional Bias
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-xs text-muted-foreground cursor-help flex items-center gap-1 ml-auto">
                    <HelpCircle className="w-3.5 h-3.5" />
                    Sample: {data.globalDBSPairCount || 0} pairs
                  </span>
                </TooltipTrigger>
                <TooltipContent className="max-w-sm">
                  <p className="text-sm font-medium mb-1">How Directional Bias is Calculated</p>
                  <p className="text-xs text-muted-foreground mb-2">
                    Global DBS is the median of pair-level bias scores across active VTS pairs.
                    Each pair's bias is computed from log-price slope, normalized returns, and EMA trend alignment.
                  </p>
                  <p className="text-xs">
                    <span className="font-medium">Score range:</span> -1.0 (strong downward) to +1.0 (strong upward)
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </h4>
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-4">
              <span className={`text-3xl font-mono font-bold ${getDBSColor(data.globalDBSCategory || 'NEUTRAL')}`}>
                {data.globalDBSScore !== null && data.globalDBSScore !== undefined
                  ? (data.globalDBSScore >= 0 ? '+' : '') + data.globalDBSScore.toFixed(3)
                  : '\u2014'}
              </span>
              <Badge variant="outline" className={getDBSBadgeColor(data.globalDBSCategory || 'NEUTRAL')}>
                {(data.globalDBSCategory || 'NEUTRAL').replace(/_/g, ' ')}
              </Badge>
              {/* B63 Item 16: surface snapshot staleness when the store is carrying forward
                  a prior good snapshot because the live store dropped below the 20-pair floor. */}
              {data.globalDBSIsStale && (
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
                  ⚠ Stale
                  {typeof data.globalDBSSnapshotAgeSeconds === 'number' && data.globalDBSSnapshotAgeSeconds >= 0
                    ? ` (${data.globalDBSSnapshotAgeSeconds < 60
                        ? `${data.globalDBSSnapshotAgeSeconds}s`
                        : `${Math.round(data.globalDBSSnapshotAgeSeconds / 60)}m`} old)`
                    : ''}
                </Badge>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {(data.globalDBSPairCount || 0) > 0
                ? `Based on ${data.globalDBSPairCount} pairs`
                : 'Awaiting pair data...'}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-muted/50 mt-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {getDBSNarrative(data.globalDBSCategory || 'NEUTRAL')}
            </p>
          </div>
        </div>

        <Separator />

        <DefinitionsReference />
      </CardContent>
    </Card>
  );
}

function DefinitionsReference() {
  // Phase 14.1 HF8 (C1): Fetch canonical regime-strategy map from API (replaces hardcoded table)
  const { data: regimeMapData, isLoading: regimeMapLoading } = useQuery<RegimeMapData>({
    queryKey: ['/api/regime-map'],
    queryFn: () => apiFetch('/api/regime-map'),
    staleTime: 300000,  // 5 minutes — canonical map rarely changes
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5" />
        <h3 className="text-lg font-semibold">Definitions & Mapping Reference</h3>
      </div>
      
      <div>
        <h4 className="text-sm font-semibold mb-3">Market Regime Definitions</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 pr-4 font-medium">Regime</th>
                <th className="text-left py-2 pr-4 font-medium">Regime Metrics & Ranges</th>
                <th className="text-left py-2 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/30">TREND_FRIENDLY_STABLE</Badge></td>
                <td className="py-2 pr-4 font-mono text-xs">Mom &gt; +0.005 | ADX &gt; 25 | Vol &lt; 0.025</td>
                <td className="py-2">Market is trending steadily. Momentum and trend-following strategies work best.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge variant="outline" className="bg-rose-500/20 text-rose-400 border-rose-500/30">HIGH_VOLATILITY_UNSTABLE</Badge></td>
                <td className="py-2 pr-4 font-mono text-xs">Mom &lt; -0.005 | ADX &gt; 25 | Vol &gt; 0.03</td>
                <td className="py-2">High volatility with sharp swings. Cautious positioning and defensive setups are preferred.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge variant="outline" className="bg-gray-500/20 text-gray-400 border-gray-500/30">RANGE_BOUND_STABLE</Badge></td>
                <td className="py-2 pr-4 font-mono text-xs">Mom abs &lt; 0.002 | ADX &lt; 20 | Vol &lt; 0.015</td>
                <td className="py-2">Prices move sideways without clear direction. Range trading works best here.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge variant="outline" className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">IMPULSE_EXPANSION</Badge></td>
                <td className="py-2 pr-4 font-mono text-xs">Mom abs &gt; 0.010 | ADX &gt; 30 | Vol &gt; 0.030</td>
                <td className="py-2">Prices move very fast and sharply. Short-term breakout and scalp trades work well.</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><Badge variant="outline" className="bg-blue-500/20 text-blue-400 border-blue-500/30">STRUCTURAL_TRANSITION</Badge></td>
                <td className="py-2 pr-4 font-mono text-xs">Mom ± 0.004 | ADX 20-25 | Vol 0.015-0.030</td>
                <td className="py-2">The market structure is changing. Keep trades small and flexible.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <Separator />
      
      <div>
        <h4 className="text-sm font-semibold mb-3">Market Friction Definitions</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 pr-4 font-medium">Friction Type</th>
                <th className="text-left py-2 pr-4 font-medium">Score Range</th>
                <th className="text-left py-2 font-medium">Meaning</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-green-500/20 text-green-400">High Liquidity</Badge></td>
                <td className="py-2 pr-4 font-mono">0 - 30</td>
                <td className="py-2">Trades are cheap and fast. Ideal environment for full position sizes.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-orange-500/20 text-orange-400">Moderate Liquidity</Badge></td>
                <td className="py-2 pr-4 font-mono">31 - 70</td>
                <td className="py-2">Trading is normal. Most trades execute at expected prices with minor slippage.</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><Badge className="bg-red-500/20 text-red-400">Low Liquidity</Badge></td>
                <td className="py-2 pr-4 font-mono">71 - 100</td>
                <td className="py-2">Markets are difficult to trade safely. Price jumps and delays are common.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <Separator />

      <div>
        <h4 className="text-sm font-semibold mb-3">Global Directional Bias Definitions</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 pr-4 font-medium">Category</th>
                <th className="text-left py-2 pr-4 font-medium">Score Range</th>
                <th className="text-left py-2 pr-4 font-medium">Confidence Effect</th>
                <th className="text-left py-2 font-medium">What It Means</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-green-500/20 text-green-400">UP STRONG</Badge></td>
                <td className="py-2 pr-4 font-mono">&ge; +0.60</td>
                <td className="py-2 pr-4 font-mono text-green-400">+15%</td>
                <td className="py-2">Strong upward trend. Ideal for long-only entries.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-green-500/20 text-green-400">UP MODERATE</Badge></td>
                <td className="py-2 pr-4 font-mono">+0.30 to +0.59</td>
                <td className="py-2 pr-4 font-mono text-green-400">+10%</td>
                <td className="py-2">Moderate upward bias. Favorable for long trades.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-green-500/10 text-green-300">UP WEAK</Badge></td>
                <td className="py-2 pr-4 font-mono">+0.10 to +0.29</td>
                <td className="py-2 pr-4 font-mono text-green-300">+5%</td>
                <td className="py-2">Slight upward lean. Marginal directional benefit.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-yellow-500/20 text-yellow-400">NEUTRAL</Badge></td>
                <td className="py-2 pr-4 font-mono">-0.09 to +0.09</td>
                <td className="py-2 pr-4 font-mono text-yellow-400">0%</td>
                <td className="py-2">No directional bias. Market is balanced.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-yellow-500/10 text-yellow-300">DOWN WEAK</Badge></td>
                <td className="py-2 pr-4 font-mono">-0.10 to -0.29</td>
                <td className="py-2 pr-4 font-mono text-yellow-300">-5%</td>
                <td className="py-2">Slight downward lean. Minor headwind for longs.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge className="bg-orange-500/20 text-orange-400">DOWN MODERATE</Badge></td>
                <td className="py-2 pr-4 font-mono">-0.30 to -0.59</td>
                <td className="py-2 pr-4 font-mono text-orange-400">-10%</td>
                <td className="py-2">Moderate selling pressure. Long trades face resistance.</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><Badge className="bg-red-500/20 text-red-400">DOWN STRONG</Badge></td>
                <td className="py-2 pr-4 font-mono">&le; -0.60</td>
                <td className="py-2 pr-4 font-mono text-red-400">-15%</td>
                <td className="py-2">Strong downtrend. Defensive strategies preferred.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="text-sm font-semibold mb-3">Complete Regime to Strategy Mapping</h4>
        {regimeMapLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
            <RefreshCw className="w-4 h-4 animate-spin" />
            Loading regime-strategy map...
          </div>
        ) : regimeMapData?.regimes ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left py-2 px-2 font-medium">Regime</th>
                  <th className="text-left py-2 px-2 font-medium">Strategy</th>
                  <th className="text-left py-2 px-2 font-medium">Secondary Metrics & Ranges</th>
                  <th className="text-left py-2 px-2 font-medium">Signal Type</th>
                  <th className="text-left py-2 px-2 font-medium">Pattern Type</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                {regimeMapData.regimes.map((regime) =>
                  regime.strategies.map((strat, idx) => (
                    <tr key={`${regime.regime}-${strat.strategyKey}`} className="border-b">
                      {idx === 0 && (
                        <td className="py-2 px-2 font-medium text-foreground" rowSpan={regime.strategies.length}>
                          {regime.regime}
                        </td>
                      )}
                      <td className="py-2 px-2">{strat.strategy}</td>
                      <td className="py-2 px-2 font-mono">{strat.secondaryMetrics}</td>
                      <td className="py-2 px-2">
                        <Badge variant="secondary" className="text-xs">{strat.signalType}</Badge>
                      </td>
                      <td className="py-2 px-2">{strat.patternType || '\u2014'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground py-4">
            Failed to load regime-strategy map. Check server connection.
          </div>
        )}
      </div>
      
      <Separator />
      
      <div>
        <h4 className="text-sm font-semibold mb-3">Signal Types</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 pr-4 font-medium">Signal Type</th>
                <th className="text-left py-2 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge variant="secondary">QUANT</Badge></td>
                <td className="py-2">Quantitative signals based on mathematical indicators like RSI, VWAP, ADX, and momentum calculations. Purely data-driven.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4"><Badge variant="secondary">HYBRID</Badge></td>
                <td className="py-2">Combines quantitative metrics with price structure analysis. Uses both data and pattern recognition.</td>
              </tr>
              <tr>
                <td className="py-2 pr-4"><Badge variant="secondary">PATTERN</Badge></td>
                <td className="py-2">Based on candlestick patterns and price action formations like Morning Star, Engulfing, Inside Bar.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <Separator />
      
      <div>
        <h4 className="text-sm font-semibold mb-3">Pattern Types</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 pr-4 font-medium">Pattern</th>
                <th className="text-left py-2 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b">
                <td className="py-2 pr-4 font-medium text-foreground">Morning Star / Evening Star</td>
                <td className="py-2">3-candle reversal pattern. Morning Star signals bullish reversal, Evening Star signals bearish reversal.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4 font-medium text-foreground">Pinbar / Rejection Wick</td>
                <td className="py-2">Single candle with long wick showing price rejection at a level. Signals potential reversal.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4 font-medium text-foreground">Engulfing</td>
                <td className="py-2">2-candle pattern where the second candle completely engulfs the first. Strong reversal signal.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4 font-medium text-foreground">Inside Bar</td>
                <td className="py-2">Candle that trades within the range of the previous candle. Signals consolidation before breakout.</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pr-4 font-medium text-foreground">ABCD Geometric</td>
                <td className="py-2">Harmonic pattern with equal AB and CD legs. Used for measuring potential price targets.</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-foreground">Tri-Star / Three Soldiers</td>
                <td className="py-2">3-candle continuation patterns. Three Soldiers shows strong bullish momentum.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TradingActivitiesSection({ feedData, isLoading }: { feedData: NarrativeFeedData | undefined; isLoading: boolean }) {
  const { data: marketEventsData, isLoading: marketLoading } = useQuery<MarketEventsData>({
    queryKey: ['/api/market-events'],
    queryFn: () => apiFetch('/api/market-events?limit=50'),
    refetchInterval: 10000,
  });

  const combinedLoading = isLoading || marketLoading;

  if (combinedLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Trading & Market Events
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  const tradeEvents: UnifiedEvent[] = (feedData?.data || []).map(event => ({
    id: event.id,
    timestamp: event.timestamp,
    eventCategory: 'TRADE' as UnifiedEventType,
    type: event.type,
    symbol: event.symbol,
    message: event.message,
    details: event.details,
  }));

  const marketEvents: UnifiedEvent[] = (marketEventsData?.events || []).map(event => ({
    id: event.id,
    timestamp: event.timestamp,
    eventCategory: 'MARKET' as UnifiedEventType,
    type: event.type,
    message: event.message,
    explanation: event.explanation,
    severity: event.severity,
  }));

  const allEvents = [...tradeEvents, ...marketEvents].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const stats = feedData?.meta;
  const marketEventCount = marketEventsData?.events?.length || 0;
  const totalEvents = (stats?.total || 0) + marketEventCount;

  const categoryStats: Record<string, number> = {
    ...(stats?.byType || {}),
    'MARKET_EVENTS': marketEventCount,
  };
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Trading & Market Events
            </CardTitle>
            <CardDescription>
              {totalEvents} events logged (7-day retention) — includes regime transitions and friction changes
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {getEventCategoryBadge('TRADE')}
            {getEventCategoryBadge('MARKET')}
            {Object.entries(categoryStats).filter(([_, count]) => count > 0).map(([type, count]) => (
              <Badge key={type} variant="outline" className="text-xs">
                {type.replace(/_/g, ' ')}: {count}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] pr-4">
          {allEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <Activity className="w-8 h-8 mb-2 opacity-50" />
              <p>No events yet</p>
              <p className="text-xs mt-1">Events will appear here as trades are executed or market conditions change</p>
            </div>
          ) : (
            <div className="space-y-2">
              {allEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <div className="mt-0.5">
                    {getEventTypeIcon(event.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-mono text-muted-foreground">
                        [{format(new Date(event.timestamp), 'yyyy-MM-dd HH:mm')}]
                      </span>
                      {getEventCategoryBadge(event.eventCategory)}
                      {getEventTypeBadge(event.type, event.eventCategory)}
                      {event.symbol && (
                        <Badge variant="outline" className="text-xs font-mono">
                          {event.symbol}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm">{event.message}</p>
                    {event.explanation && (
                      <p className="text-xs text-muted-foreground mt-1 italic">{event.explanation}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface DriftScoreResult {
  score: number;
  regime: string;
  actualVolZ: number;
  actualTrendZ: number;
  idealVolZ: number;
  idealTrendZ: number;
  volContribution: number;
  trendContribution: number;
  label: string;
  color: string;
}

interface MappingDriftData {
  ok: boolean;
  isDrifted: boolean;
  driftScore: number;
  canonicalCoverage: number;
  empiricalRegimes: string[];
  missingCanonical: string[];
  extraEmpirical: string[];
  distribution: Record<string, number>;
  normalizedDistribution: Record<string, number>;
  recommendations: string[];
  validPairs: number;
  minSamplesMet: boolean;
  timestamp: string;
  driftScores?: Record<string, Record<string, DriftScoreResult>>; // Directive 11.7F-B
  hasZScoreData?: boolean; // Directive 11.7F-B
  schema?: string; // Directive 11.7F-B
}

interface CanonicalMapData {
  ok: boolean;
  _schema: string;
  _metadata: {
    updatedAt: string;
    source: string;
    canonical: boolean;
    includesDriftScore: boolean;
  };
  [key: string]: any;
}

// B64a: Regime & Strategy Drift Dashboard — closed-trades observation lens.
// Mirrors the B62 72h completion report's metrics in a permanent always-on UI.
interface DriftDashboardData {
  window: string;
  windowStart: string;
  windowEnd: string;
  cohortStart?: string;
  regime: {
    totalSamples: number;
    shares: Record<string, number>;
    familyFlickerPct: number | null;
    rbsDriftContaminationPct: number | null;
    componentClampSaturationPct: { slope: number; return: number; ema: number };
  };
  strategiesByRegime: Record<string, Array<{
    strategy: string; tradeCount: number; winCount: number; winRate: number;
    avgNetPct: number; sumNetPct: number;
    avgNetValue: number; sumNetValue: number;
  }>>;
  dbsDistribution: Record<string, number>;
  globalDbs: {
    current: { score: number | null; category: string | null; pairCount: number; isStale: boolean; snapshotAgeSeconds: number | null };
    history24h: Array<{ timestamp: string; score: number; category: string; pairCount: number }>;
    transitions: Array<{ timestamp: string; from: string; to: string }>;
  };
  tradeCounts: { total: number; wins: number; losses: number; winRate: number; avgNetPct: number };
}

/**
 * B64a follow-up: simple inline-SVG sparkline for global DBS 24h history.
 * Zero external dependencies — renders a polyline scaled to the data's actual
 * [min, max] range with a zero-axis marker if the range crosses zero. Keeps
 * bundle size small and matches the rest of the dashboard's understated style.
 */
function GlobalDbsSparkline({ history }: { history: Array<{ timestamp: string; score: number; category: string; pairCount: number }> }) {
  if (!history || history.length < 2) return null;
  const W = 600;
  const H = 80;
  const PADDING = 4;
  const scores = history.map(h => h.score);
  const minS = Math.min(...scores, 0);
  const maxS = Math.max(...scores, 0);
  const span = Math.max(maxS - minS, 0.01);
  const n = history.length;
  const xFor = (i: number) => PADDING + (i / Math.max(n - 1, 1)) * (W - PADDING * 2);
  const yFor = (s: number) => PADDING + (1 - (s - minS) / span) * (H - PADDING * 2);
  const zeroY = yFor(0);
  const points = history.map((h, i) => `${xFor(i).toFixed(1)},${yFor(h.score).toFixed(1)}`).join(' ');
  const lastPoint = history[history.length - 1];
  const firstTs = new Date(history[0].timestamp).toLocaleTimeString();
  const lastTs = new Date(lastPoint.timestamp).toLocaleTimeString();

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-20 bg-muted/30 rounded">
        {minS < 0 && maxS > 0 && (
          <line x1={PADDING} x2={W - PADDING} y1={zeroY} y2={zeroY} stroke="currentColor" strokeOpacity={0.2} strokeDasharray="2,2" />
        )}
        <polyline points={points} fill="none" stroke="hsl(var(--primary))" strokeWidth={1.5} />
        <circle cx={xFor(n - 1)} cy={yFor(lastPoint.score)} r={2.5} fill="hsl(var(--primary))" />
      </svg>
      <div className="flex justify-between text-xs text-muted-foreground mt-1 font-mono">
        <span>{firstTs} · {minS >= 0 ? '+' : ''}{minS.toFixed(3)}</span>
        <span className="text-center">{n} snapshots</span>
        <span>{lastTs} · max {maxS >= 0 ? '+' : ''}{maxS.toFixed(3)}</span>
      </div>
    </div>
  );
}

function DriftDashboardSection() {
  const [windowSel, setWindowSel] = useState<'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest'>('rolling_24h');
  const { data: resp, isLoading, error } = useQuery<{ ok: boolean; data: DriftDashboardData }>({
    queryKey: ['/api/analytics/drift-dashboard', windowSel],
    queryFn: () => apiFetch(`/api/analytics/drift-dashboard?window=${windowSel}`),
    refetchInterval: 60_000, // refresh every minute
  });

  const d = resp?.data;

  const WINDOW_LABELS: Record<string, string> = {
    rolling_24h: 'Rolling 24 hours',
    rolling_7d: 'Rolling 7 days',
    rolling_30d: 'Rolling 30 days',
    cohort_latest: 'Since last restart',
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" /> Regime &amp; Strategy Drift Dashboard
            </span>
            <div className="flex items-center gap-2">
              {(['rolling_24h', 'rolling_7d', 'rolling_30d', 'cohort_latest'] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setWindowSel(w)}
                  className={`px-3 py-1 text-xs rounded-md border ${
                    windowSel === w ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                  }`}
                >
                  {WINDOW_LABELS[w]}
                </button>
              ))}
            </div>
          </CardTitle>
          {d && (
            <p className="text-xs text-muted-foreground mt-2">
              Window: {new Date(d.windowStart).toLocaleString()} → {new Date(d.windowEnd).toLocaleString()}
              {d.cohortStart ? ` (cohort boundary at ${new Date(d.cohortStart).toLocaleString()})` : ''}
            </p>
          )}
        </CardHeader>
        <CardContent>
          {isLoading && <p className="text-sm text-muted-foreground">Loading dashboard…</p>}
          {error && <p className="text-sm text-red-500">Failed to load dashboard: {String(error)}</p>}
          {d && (
            <div className="space-y-6">

              {/* Top-level tallies */}
              <div>
                <h4 className="text-sm font-medium mb-3">Summary (closed trades)</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Total trades</p>
                    <p className="text-2xl font-mono font-bold">{d.tradeCounts.total}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Wins / Losses</p>
                    <p className="text-xl font-mono font-bold">{d.tradeCounts.wins} / {d.tradeCounts.losses}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Win rate</p>
                    <p className="text-2xl font-mono font-bold">{d.tradeCounts.winRate.toFixed(1)}%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Avg move %</p>
                    <p className="text-2xl font-mono font-bold">{d.tradeCounts.avgNetPct >= 0 ? '+' : ''}{d.tradeCounts.avgNetPct.toFixed(3)}%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">MCE samples</p>
                    <p className="text-2xl font-mono font-bold">{d.regime.totalSamples.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Regime shares */}
              <div>
                <h4 className="text-sm font-medium mb-3">Regime distribution ({d.regime.totalSamples.toLocaleString()} MCE samples)</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {Object.entries(d.regime.shares).map(([r, pct]) => (
                    <div key={r} className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">{r.replace(/_/g, ' ')}</p>
                      <p className="text-xl font-mono font-bold">{pct.toFixed(1)}%</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Family-level integrity metrics */}
              <div>
                <h4 className="text-sm font-medium mb-3">Regime integrity (B62-style)</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Family flicker</p>
                    <p className="text-xl font-mono font-bold">
                      {d.regime.familyFlickerPct === null ? '—' : `${d.regime.familyFlickerPct.toFixed(2)}%`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Target ≤ 2.0%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">RBS drift contamination</p>
                    <p className="text-xl font-mono font-bold">
                      {d.regime.rbsDriftContaminationPct === null ? '—' : `${d.regime.rbsDriftContaminationPct.toFixed(2)}%`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Target &lt; 30%; B62 target 0%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Component clamp saturation</p>
                    <p className="text-xs font-mono">
                      slope {d.regime.componentClampSaturationPct.slope.toFixed(1)}% ·
                      return {d.regime.componentClampSaturationPct.return.toFixed(1)}% ·
                      ema {d.regime.componentClampSaturationPct.ema.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>

              {/* DBS distribution */}
              <div>
                <h4 className="text-sm font-medium mb-3">DBS category distribution (per-pair-per-cycle samples)</h4>
                <div className="grid grid-cols-7 gap-2">
                  {(['UP_STRONG', 'UP_MODERATE', 'UP_WEAK', 'NEUTRAL', 'DOWN_WEAK', 'DOWN_MODERATE', 'DOWN_STRONG'] as const).map((cat) => (
                    <div key={cat} className="p-2 rounded bg-muted/50 text-center">
                      <p className="text-xs text-muted-foreground">{cat.replace('_', ' ')}</p>
                      <p className="text-lg font-mono font-bold">{(d.dbsDistribution[cat] ?? 0).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Global DBS */}
              <div>
                <h4 className="text-sm font-medium mb-3">Global DBS (live snapshot)</h4>
                <div className="p-4 rounded-lg bg-muted/50 flex items-center gap-4">
                  <span className="text-3xl font-mono font-bold">
                    {d.globalDbs.current.score !== null
                      ? (d.globalDbs.current.score >= 0 ? '+' : '') + d.globalDbs.current.score.toFixed(3)
                      : '—'}
                  </span>
                  <Badge variant="outline">{d.globalDbs.current.category ?? 'NONE'}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {d.globalDbs.current.pairCount > 0 ? `${d.globalDbs.current.pairCount} pairs` : 'awaiting data'}
                  </span>
                  {d.globalDbs.current.isStale && (
                    <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
                      ⚠ Stale {typeof d.globalDbs.current.snapshotAgeSeconds === 'number'
                        ? `(${d.globalDbs.current.snapshotAgeSeconds < 60
                            ? `${d.globalDbs.current.snapshotAgeSeconds}s`
                            : `${Math.round(d.globalDbs.current.snapshotAgeSeconds / 60)}m`} old)`
                        : ''}
                    </Badge>
                  )}
                </div>
                {/* 24h history sparkline + transitions list (B64a) */}
                {d.globalDbs.history24h && d.globalDbs.history24h.length > 1 ? (
                  <div className="mt-4 space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">24-hour snapshot history ({d.globalDbs.history24h.length} points, {d.globalDbs.history24h.length * 15}m window actual)</p>
                      <GlobalDbsSparkline history={d.globalDbs.history24h} />
                    </div>
                    {d.globalDbs.transitions && d.globalDbs.transitions.length > 0 && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Category transitions in window ({d.globalDbs.transitions.length})</p>
                        <div className="space-y-1">
                          {d.globalDbs.transitions.slice(-10).map((t, i) => (
                            <div key={i} className="text-xs font-mono flex items-center gap-2">
                              <span className="text-muted-foreground">{new Date(t.timestamp).toLocaleString()}</span>
                              <span>{t.from.replace(/_/g, ' ')} → {t.to.replace(/_/g, ' ')}</span>
                            </div>
                          ))}
                          {d.globalDbs.transitions.length > 10 && (
                            <p className="text-xs text-muted-foreground italic">showing last 10 of {d.globalDbs.transitions.length}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground mt-2">
                    History + transitions accumulate as the store publishes snapshots. Cold start after deploy; expect data to populate within ~15 minutes of stable operation.
                  </p>
                )}
              </div>

              {/* Strategies by regime — single unified table, perfectly column-aligned,
                  constrained width, regime names rendered as full-row section headers so
                  the columns don't re-indent per regime. */}
              <div>
                <h4 className="text-sm font-medium mb-3">Strategy performance by regime at entry (closed trades in window)</h4>
                <div className="max-w-4xl">
                  <table className="w-full text-xs table-fixed">
                    <colgroup>
                      <col style={{ width: '22%' }} />  {/* Strategy */}
                      <col style={{ width: '6%' }} />   {/* N */}
                      <col style={{ width: '7%' }} />   {/* Wins */}
                      <col style={{ width: '8%' }} />   {/* WR */}
                      <col style={{ width: '13%' }} />  {/* Avg net $ */}
                      <col style={{ width: '13%' }} />  {/* Avg move % */}
                      <col style={{ width: '13%' }} />  {/* Sum net $ */}
                      <col style={{ width: '13%' }} />  {/* Sum move % */}
                    </colgroup>
                    <thead>
                      <tr className="text-left text-muted-foreground border-b sticky top-0 bg-background">
                        <th className="py-1 pr-2">Strategy</th>
                        <th className="py-1 px-2 text-right">N</th>
                        <th className="py-1 px-2 text-right">Wins</th>
                        <th className="py-1 px-2 text-right">WR</th>
                        <th className="py-1 px-2 text-right">Avg net $</th>
                        <th className="py-1 px-2 text-right">Avg move %</th>
                        <th className="py-1 px-2 text-right">Sum net $</th>
                        <th className="py-1 pl-2 text-right">Sum move %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(d.strategiesByRegime).map(([regime, strategies]) => (
                        <React.Fragment key={regime}>
                          <tr className="bg-muted/40">
                            <td colSpan={8} className="py-1.5 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              {regime.replace(/_/g, ' ')}
                            </td>
                          </tr>
                          {strategies.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-1 pl-4 pr-2 text-xs italic text-muted-foreground">
                                no closed trades in this regime during the window
                              </td>
                            </tr>
                          ) : (
                            strategies.map((s) => (
                              <tr key={`${regime}-${s.strategy}`} className="border-b border-border/40">
                                <td className="py-1 pl-4 pr-2 font-mono truncate">{s.strategy}</td>
                                <td className="py-1 px-2 text-right font-mono">{s.tradeCount}</td>
                                <td className="py-1 px-2 text-right font-mono">{s.winCount}</td>
                                <td className="py-1 px-2 text-right font-mono">{s.winRate.toFixed(1)}%</td>
                                <td className={`py-1 px-2 text-right font-mono ${s.avgNetValue >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {s.avgNetValue >= 0 ? '+$' : '-$'}{Math.abs(s.avgNetValue).toFixed(2)}
                                </td>
                                <td className={`py-1 px-2 text-right font-mono ${s.avgNetPct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {s.avgNetPct >= 0 ? '+' : ''}{s.avgNetPct.toFixed(3)}%
                                </td>
                                <td className={`py-1 px-2 text-right font-mono ${s.sumNetValue >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {s.sumNetValue >= 0 ? '+$' : '-$'}{Math.abs(s.sumNetValue).toFixed(2)}
                                </td>
                                <td className={`py-1 pl-2 text-right font-mono ${s.sumNetPct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {s.sumNetPct >= 0 ? '+' : ''}{s.sumNetPct.toFixed(2)}%
                                </td>
                              </tr>
                            ))
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// B67.0 — Factor Ablation Comparison panel.
// Sibling to DriftDashboardSection. Reads /api/analytics/ablation-comparison
// (regime_factor_alternates table). Empty until B67.1+ factor producers begin
// emitting alternates. Renders the empty state explicitly so users know the
// feature is alive and waiting for factor data.
interface AblationFactorStats {
  factorName: string;
  totalRows: number;
  pendingReplay: number;
  replayed: number;
  unreplayable: number;
  bothAdmitCount: number;
  realAdmitAltRejectCount: number;
  realAdmitAltRejectAvgPnlUsdLost: number;
  bothRejectCount: number;
}

interface AblationComparisonData {
  window: string;
  windowStart: string;
  windowEnd: string;
  factors: AblationFactorStats[];
  totalRows: number;
  hasReplayedRows: boolean;
}

// B74 — Passive Archive Capture monitoring panel (added 2026-04-30 per Kyle).
//
// Per-universe (equity_spot / equity_perp / crypto_spot) row counts, active
// symbol counts, and cumulative-scanned counters. Lets Kyle see at-a-glance
// whether each universe is capturing data + whether scanned-vs-stored is
// drifting (which would indicate insert errors / partition routing failures
// / silent drops).

interface PassiveArchiveUniverseStatsUI {
  // Aligned to the server's four values (drift-dashboard-aggregator.ts PassiveArchiveUniverseStats).
  universe: 'xstock_spot' | 'xstock_perp' | 'crypto_spot' | 'crypto_perp';
  configuredSymbols: number;
  // `null` = the window count is UNKNOWN (timed out or unreadable) — rendered "—", never 0 (B-OHLC-FRAME-GUARD r6).
  activeSymbolsInWindow: number | null;
  ohlcRowsInWindow: number | null;
  tickerRowsInWindow: number | null;
  cumulativeOhlcScanned: number;
  cumulativeTickerScanned: number;
  ohlcFramesSkipped: number;
  // SOCKET state. Shown beside the per-connection data liveness, never instead of it (B-CRYPTO-FEED-WATCHDOG obj 4).
  wsConnected: boolean;
  // `null` = this universe is not graded by the data-liveness check (xstock_spot).
  connectionLiveness: { key: string; socketOpen: boolean; dataLive: 'live' | 'silent' | 'unknown' | 'starting' }[] | null;
  dataSilentConnections: number | null;
  ohlcStoreFraction: number | null;
  tickerStoreFraction: number | null;
  status: 'OK' | 'NO_OHLC_DATA' | 'NO_TICKER_DATA' | 'DISCONNECTED' | 'STARTING' | 'COUNT_UNKNOWN' | 'DATA_SILENT' | 'LIVENESS_UNKNOWN';
  // Why a count is unknown: timeout = load, error = the query failed, shape = an unexpected reply.
  countUnknownReason: 'timeout' | 'error' | 'shape' | null;
  diskBytes: number;
  diskPretty: string;
}

interface PassiveArchiveData {
  window: 'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest';
  windowStart: string;
  windowEnd: string;
  universes: PassiveArchiveUniverseStatsUI[];
  pidStartedAt: string;
  totalDiskBytes: number;
  totalDiskPretty: string;
}

function PassiveArchiveSection() {
  const [windowSel, setWindowSel] = useState<'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest'>('rolling_24h');
  const { data: resp, isLoading, error } = useQuery<{ ok: boolean; data: PassiveArchiveData }>({
    queryKey: ['/api/analytics/passive-archive-status', windowSel],
    queryFn: () => apiFetch(`/api/analytics/passive-archive-status?window=${windowSel}`),
    refetchInterval: 30_000,
  });

  const d = resp?.data;

  const universeLabel = (u: string) => {
    // B-OHLC-FRAME-GUARD (A5): the server has sent the xstock_* names since B69 and crypto_perp since
    // P19-B-PERPFEED; this mapped only the old equity_* names, so three of the four rows printed raw names.
    if (u === 'xstock_spot') return 'xStocks (spot)';
    if (u === 'xstock_perp') return 'xStock perps';
    if (u === 'crypto_spot') return 'Crypto pairs';
    if (u === 'crypto_perp') return 'Crypto perps';
    return u;
  };

  const statusBadge = (status: PassiveArchiveUniverseStatsUI['status'], reason: PassiveArchiveUniverseStatsUI['countUnknownReason'], silent: number | null = null, total = 0) => {
    switch (status) {
      case 'OK': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">OK</span>;
      case 'NO_OHLC_DATA': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500">NO OHLC</span>;
      case 'NO_TICKER_DATA': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500">NO TICKER</span>;
      case 'DISCONNECTED': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">DISCONNECTED</span>;
      case 'STARTING': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">STARTING</span>;
      case 'COUNT_UNKNOWN': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500">COUNT UNKNOWN{reason ? ` · ${reason}` : ''}</span>;
      case 'DATA_SILENT': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">DATA SILENT{silent != null ? ` · ${silent} of ${total}` : ''}</span>;
      case 'LIVENESS_UNKNOWN': return <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500">LIVENESS UNKNOWN</span>;
      // A status this build does not know must still show, never render as a blank cell.
      default: return <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{String(status)}</span>;
    }
  };

  const fmtN = (n: number | null) => n != null ? n.toLocaleString() : '—';
  const fmtPct = (f: number | null) => f != null ? `${(f * 100).toFixed(0)}%` : '—';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Passive Archive Capture
            <span className="text-xs font-normal text-muted-foreground">(B74 — equity + crypto data accumulation)</span>
          </span>
          <div className="flex items-center gap-2">
            {(['rolling_24h', 'rolling_7d', 'rolling_30d', 'cohort_latest'] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWindowSel(w)}
                className={`px-3 py-1 text-xs rounded-md border ${
                  windowSel === w ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                }`}
              >
                {w.replace('rolling_', '').replace('cohort_', 'Since ').replace('_', ' ')}
              </button>
            ))}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="text-sm text-muted-foreground">Loading...</div>}
        {error && <div className="text-sm text-red-500">Error: {String((error as Error).message)}</div>}
        {d && (
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground">
              Window: <span className="font-mono">{d.window.replace('rolling_', '')}</span>
              · PID started: <span className="font-mono">{new Date(d.pidStartedAt).toISOString().slice(0, 19)}Z</span>
              <span className="ml-2 text-[10px]">(cumulative-scanned counters reset at PID start)</span>
              <span className="ml-2 font-semibold text-foreground">· Total disk: {d.totalDiskPretty}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/50">
                  <tr className="text-left">
                    <th className="px-2 py-2">Universe</th>
                    <th className="px-2 py-2 text-right">Configured</th>
                    <th className="px-2 py-2 text-right">Active in window</th>
                    <th className="px-2 py-2 text-right" colSpan={4}>OHLC (1-min bars)</th>
                    <th className="px-2 py-2 text-right" colSpan={3}>Ticker snapshots</th>
                    <th className="px-2 py-2 text-right">Disk</th>
                    <th className="px-2 py-2">Status</th>
                  </tr>
                  <tr className="text-left text-[10px] text-muted-foreground">
                    <th className="px-2 py-1"></th>
                    <th className="px-2 py-1 text-right">syms</th>
                    <th className="px-2 py-1 text-right">syms</th>
                    <th className="px-2 py-1 text-right">stored (window)</th>
                    <th className="px-2 py-1 text-right">scanned (since PID)</th>
                    <th className="px-2 py-1 text-right">store %</th>
                    <th className="px-2 py-1 text-right">skipped (since PID)</th>
                    <th className="px-2 py-1 text-right">stored (window)</th>
                    <th className="px-2 py-1 text-right">scanned (since PID)</th>
                    <th className="px-2 py-1 text-right">store %</th>
                    <th className="px-2 py-1 text-right">all partitions</th>
                    <th className="px-2 py-1"></th>
                  </tr>
                </thead>
                <tbody>
                  {d.universes.map((u) => (
                    <tr key={u.universe} className="border-t border-border">
                      <td className="px-2 py-2 font-medium">{universeLabel(u.universe)}</td>
                      <td className="px-2 py-2 text-right font-mono">{fmtN(u.configuredSymbols)}</td>
                      <td className="px-2 py-2 text-right font-mono">{fmtN(u.activeSymbolsInWindow)}</td>
                      <td className="px-2 py-2 text-right font-mono">{fmtN(u.ohlcRowsInWindow)}</td>
                      <td className="px-2 py-2 text-right font-mono text-muted-foreground">{fmtN(u.cumulativeOhlcScanned)}</td>
                      <td className="px-2 py-2 text-right font-mono text-[10px]">{fmtPct(u.ohlcStoreFraction)}</td>
                      <td className={`px-2 py-2 text-right font-mono ${u.ohlcFramesSkipped > 0 ? 'text-amber-700 dark:text-amber-500' : 'text-muted-foreground'}`}>{fmtN(u.ohlcFramesSkipped)}</td>
                      <td className="px-2 py-2 text-right font-mono">{fmtN(u.tickerRowsInWindow)}</td>
                      <td className="px-2 py-2 text-right font-mono text-muted-foreground">{fmtN(u.cumulativeTickerScanned)}</td>
                      <td className="px-2 py-2 text-right font-mono text-[10px]">{fmtPct(u.tickerStoreFraction)}</td>
                      <td className="px-2 py-2 text-right font-mono">{u.diskPretty}</td>
                      <td className="px-2 py-2">
                        {statusBadge(u.status, u.countUnknownReason, u.dataSilentConnections, u.connectionLiveness?.length ?? 0)}
                        {/* Socket state BESIDE data liveness, per connection (B-CRYPTO-FEED-WATCHDOG objective 4). */}
                        {u.connectionLiveness && u.connectionLiveness.length > 0 && (
                          <div className="text-[10px] text-muted-foreground font-mono mt-0.5 whitespace-nowrap">
                            {u.connectionLiveness.map((c) => `${c.key.split(':').pop()}: socket ${c.socketOpen ? 'open' : 'down'} · data ${c.dataLive}`).join(' | ')}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>
                <strong>Reading:</strong> "Configured" = symbols in archiver universe at startup. "Active in window" = distinct symbols with ≥1 row in the selected time window. "Stored (window)" = rows persisted to DB in the window — the canonical capture metric. "Scanned (since PID)" = in-process cumulative counter incremented on every WS message received since the current PM2 process started — useful for spotting silent drops between WS receive and DB write. "Store %" = stored ÷ scanned, ideally close to 100% (drift below indicates insert errors, partition-routing failures, or batch drops). "Skipped (since PID)" = one-minute bars the frame guard refused because a price, volume or time was missing or malformed; they are counted here and not stored. On the perp rows a refused bar is looked at again every minute until a newer one is accepted, so a burst of refusals inflates "scanned" and drags "store %" down: check "skipped" before reading a low store % as a feed collapse.
              </div>
              <div>
                <strong>Status:</strong> OK = data flowing. NO OHLC = WS connected but no OHLC bars received (e.g., feed-name mismatch). NO TICKER = WS connected but no ticker updates. DISCONNECTED = WS down. DATA SILENT = every WS is open but a connection has had no data inside its silence threshold (the suffix says how many of how many) — an open socket is not a live feed. LIVENESS UNKNOWN = a connection's silence threshold could not be read, so live cannot be decided. STARTING = archiver still initializing, or a connection is open and still waiting for its first data. Under each badge: every connection's socket state beside its data liveness (xStock spot is not graded by this check). COUNT UNKNOWN = WS connected, but a stored-rows count for the window could not be read, so the counts show "—" (unknown), not 0. The suffix says why: timeout = the count took longer than its 4-second limit (load), error = the query failed, shape = the database answered in an unexpected form.
              </div>
              <div>
                <strong>Reset note:</strong> "Scanned" counters are in-process and reset on PM2 restart. "Stored" counts come from DB queries and persist across restarts.
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// B70 — Data Archive Section (added 2026-05-05 per Kyle).
// Surfaces row counts per archive table + in-process batch-writer stats so
// Kyle can confirm capture is healthy at a glance.

interface DataArchiveTableStat {
  name: string;
  rowsInWindow: number;
  totalRows: number;
  diskBytes: number;
  diskPretty: string;
  lastWriteAt: string | null;
  timedOut: boolean;
  /** B-DB-SIZE-RELIEF OBJ-2: the table's hot window in days, or null when the server could not read it. */
  hotHorizonDays: number | null;
  /** True when the selected window reaches past the hot window, so the count covers only the hot days. */
  windowPartial: boolean | null;
  /** B-DB-SIZE-RELIEF Step-9 (KD-80): how each count was obtained. Absent on an older server = exact. */
  rowsInWindowKind?: 'exact' | 'estimate' | 'lower_bound' | 'unavailable';
  totalRowsKind?: 'exact' | 'estimate' | 'lower_bound' | 'unavailable';
  /** the excluded or lagging partitions behind a non-exact count */
  countNote?: string | null;
}

/** B-DB-SIZE-RELIEF Step-9 (KD-80): a count is never shown bare unless it is exact (Langston D/E). */
export function fmtArchiveCount(n: number, kind: DataArchiveTableStat['rowsInWindowKind'], timedOut: boolean): string {
  if (timedOut || kind === 'unavailable') return timedOut ? '—' : 'estimate unavailable';
  const v = n.toLocaleString();
  if (kind === 'estimate') return `≈ ${v}`;
  if (kind === 'lower_bound') return `≥ ${v}`;
  return v;
}

interface DataArchiveBatchWriterStat {
  bufferDepth: number;
  overflowDrops: number;
  totalFlushed: number;
  /** B-NETEV-REFUSAL-INSTRUMENT P-4: rows lost to a failed INSERT. On the panel since row 120 (Langston C-1). */
  flushFailedRows: number;
  /** Row 120 (#1078): flushes that waited too long for a write slot. Each kept its rows, so this counts events, not loss. */
  slotTimeouts: number;
  lastFlushAt: number | null;
  lastError: string | null;
}

interface DataArchiveResponse {
  window: 'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest';
  windowStart: string;
  windowEnd: string;
  tables: DataArchiveTableStat[];
  totalDiskBytes: number;
  totalDiskPretty: string;
  batchWriter: Record<string, DataArchiveBatchWriterStat>;
  config: {
    pairScanEnabled: boolean;
    signalEvalEnabled: boolean;
    signalEvalPreFilterEnabled: boolean;
    exitDecisionEnabled: boolean;
    macroFeedEnabled: boolean;
    parquetExportEnabled: boolean;
    retentionDays: number;
    archiveWriterQueueMax: number;
  };
  currentMode: 'vts' | 'paper_sim' | 'live';
}

function DataArchiveSection() {
  const [windowSel, setWindowSel] = useState<
    'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest'
  >('rolling_24h');
  const { data: resp, isLoading, error } = useQuery<{ ok: boolean; data: DataArchiveResponse }>({
    queryKey: ['/api/analytics/data-archive-status', windowSel],
    queryFn: () => apiFetch(`/api/analytics/data-archive-status?window=${windowSel}`),
    refetchInterval: 30_000,
  });

  const d = resp?.data;
  const fmtN = (n: number) => n.toLocaleString();
  const fmtTimeAgo = (iso: string | null): string => {
    if (!iso) return '—';
    const ms = Date.now() - new Date(iso).getTime();
    if (ms < 60_000) return `${Math.floor(ms / 1000)}s ago`;
    if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m ago`;
    if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)}h ago`;
    return `${Math.floor(ms / 86_400_000)}d ago`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Data Archive Capture
            <span className="text-xs font-normal text-muted-foreground">
              (B70 — pair-scan + signal-eval + exit-decision + macro-feed)
            </span>
          </span>
          <div className="flex items-center gap-2">
            {(['rolling_24h', 'rolling_7d', 'rolling_30d', 'cohort_latest'] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWindowSel(w)}
                className={`px-3 py-1 text-xs rounded-md border ${
                  windowSel === w
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                }`}
              >
                {w.replace('rolling_', '').replace('cohort_', 'Since ').replace('_', ' ')}
              </button>
            ))}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="text-sm text-muted-foreground">Loading...</div>}
        {error && <div className="text-sm text-red-500">Failed to load: {String(error)}</div>}
        {d && (
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground">
              Current mode:{' '}
              <span className="font-mono font-semibold text-foreground">{d.currentMode}</span> &middot;
              Retention {d.config.retentionDays}d &middot; Queue max {fmtN(d.config.archiveWriterQueueMax)} &middot;
              Pre-filter capture: {d.config.signalEvalPreFilterEnabled ? 'on' : 'off'} &middot;
              <span className="font-semibold text-foreground"> Total disk: {d.totalDiskPretty}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4">Table</th>
                    <th className="text-right py-2 pr-4">Rows in window</th>
                    <th
                      className="text-right py-2 pr-4"
                      title="Rows in the live database only. Each table keeps its last N days there; older rows are in the archive tier and are not counted."
                    >
                      Total rows (hot)
                    </th>
                    <th className="text-right py-2 pr-4">Disk</th>
                    <th className="text-right py-2 pr-4">Last write</th>
                    <th className="text-right py-2 pr-4">Buffer depth</th>
                    <th className="text-right py-2 pr-4">Total flushed</th>
                    <th className="text-right py-2 pr-4">Drops</th>
                    <th
                      className="text-right py-2 pr-4"
                      title="Rows lost because a database write failed. Counted since the last restart."
                    >
                      Failed writes
                    </th>
                    <th
                      className="text-right py-2 pr-4"
                      title="Flushes that waited too long for a write slot. No rows are lost: they stay buffered for the next flush. Counted since the last restart."
                    >
                      Slot waits
                    </th>
                    <th className="text-left py-2 pr-4">Last error</th>
                  </tr>
                </thead>
                <tbody>
                  {d.tables.map((t) => {
                    const bw = d.batchWriter[t.name];
                    return (
                      <tr key={t.name} className="border-b last:border-0">
                        <td className="py-2 pr-4 font-mono">
                          {t.name}
                          {t.timedOut && (
                            <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700">
                              QUERY TIMEOUT
                            </span>
                          )}
                          {/* Never beside a count that was not taken: a timed-out row's 0 is not a 15-day count (gate 2 C-1). */}
                          {!t.timedOut && t.windowPartial === true && (
                            <span
                              className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900/30 text-sky-700"
                              title={`The live database holds only the last ${t.hotHorizonDays} days of this table; older rows are in the archive tier, so this count covers ${t.hotHorizonDays} days, not the whole window.`}
                            >
                              PARTIAL — hot holds {t.hotHorizonDays} d
                            </span>
                          )}
                          {t.windowPartial === null && (
                            <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground" title="The table's hot window could not be read, so whether this count covers the whole window is unknown.">
                              HOT WINDOW UNKNOWN
                            </span>
                          )}
                        </td>
                        <td
                          className="text-right py-2 pr-4"
                          title={t.rowsInWindowKind && t.rowsInWindowKind !== 'exact' ? `≈ = the database's own row estimate; ≥ = at least this many (a named partition is left out). ${t.countNote ?? ''}`.trim() : undefined}
                        >
                          {fmtArchiveCount(t.rowsInWindow, t.rowsInWindowKind, t.timedOut)}
                        </td>
                        <td
                          className="text-right py-2 pr-4"
                          title={[
                            t.hotHorizonDays != null ? `The last ${t.hotHorizonDays} days held in the live database; older rows are in the archive tier.` : '',
                            t.totalRowsKind && t.totalRowsKind !== 'exact' ? `≈ = the database's own row estimate; ≥ = at least this many. ${t.countNote ?? ''}` : '',
                          ].filter(Boolean).join(' ') || undefined}
                        >
                          {fmtArchiveCount(t.totalRows, t.totalRowsKind, t.timedOut)}
                        </td>
                        <td className="text-right py-2 pr-4">{t.diskPretty}</td>
                        <td className="text-right py-2 pr-4">{fmtTimeAgo(t.lastWriteAt)}</td>
                        <td className="text-right py-2 pr-4">{bw ? fmtN(bw.bufferDepth) : '—'}</td>
                        <td className="text-right py-2 pr-4">{bw ? fmtN(bw.totalFlushed) : '—'}</td>
                        <td
                          className={`text-right py-2 pr-4 ${
                            bw && bw.overflowDrops > 0
                              ? 'text-red-500 font-semibold'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {bw ? fmtN(bw.overflowDrops) : '—'}
                        </td>
                        <td
                          className={`text-right py-2 pr-4 ${
                            bw && bw.flushFailedRows > 0
                              ? 'text-red-500 font-semibold'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {bw ? fmtN(bw.flushFailedRows) : '—'}
                        </td>
                        <td
                          className={`text-right py-2 pr-4 ${
                            bw && bw.slotTimeouts > 0 ? 'text-amber-600' : 'text-muted-foreground'
                          }`}
                        >
                          {bw ? fmtN(bw.slotTimeouts) : '—'}
                        </td>
                        <td className="py-2 pr-4 text-red-500 truncate max-w-xs">
                          {bw?.lastError ?? '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// B67 — Factor Calibration analysis panel (added 2026-04-30 per Kyle).
//
// Sibling to AblationComparisonSection but answers a DIFFERENT question:
// does each lever ADD PREDICTIVE VALUE? Three views per factor:
//   1. Confidence-shift distribution (avg / max abs |REAL - ALT|)
//   2. Tertile WR analysis on REAL confidence (low/mid/high buckets)
//   3. Per-factor predictive lift (REAL spread minus ALT spread)
//
// Works pre-B67.5 — no consumer gating needed; analysis is on captured data.
// Decision-grade once n >= 150 per tertile per factor (Langston cc-inbox #856).

interface TertileBucketUI {
  n: number;
  avgConfidence: number;
  avgPnlFraction: number | null;
  winRatePct: number;
}

interface FactorCalibrationStatsUI {
  factorName: string;
  nReplayed: number;
  avgRealConfidence: number;
  avgAltConfidence: number;
  avgConfidenceShift: number;
  avgAbsConfidenceShift: number;
  maxAbsConfidenceShift: number;
  shiftIsZeroFraction: number;
  realTertileLow: TertileBucketUI;
  realTertileMid: TertileBucketUI;
  realTertileHigh: TertileBucketUI;
  realSpreadPP: number;
  altTertileLow: TertileBucketUI;
  altTertileMid: TertileBucketUI;
  altTertileHigh: TertileBucketUI;
  altSpreadPP: number;
  predictiveLiftPP: number;
  isDecisionGrade: boolean;
  readinessNote: string;
}

interface FactorCalibrationData {
  window: 'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest';
  windowStart: string;
  windowEnd: string;
  factors: FactorCalibrationStatsUI[];
  minNPerBucket: number;
  totalReplayed: number;
  scoredRows: number;
  excludedNoResultRows: number;
}

// B79.0i.b: exported + accepts optional endpointBase prop so xstocks-tab can
// reuse this section by passing endpointBase='/api/xstocks/factor-calibration'.
// Default is the existing crypto endpoint — unchanged behavior for crypto consumers.
// BATCH_82 (2026-05-14): assetClass is REQUIRED for empty-state human-readable
// copy. Pre-B82 the empty-state read "No replayed factor rows in this window
// yet" — generic. Post-B82: "No <DisplayName> data yet — accumulating. Panel
// populates as the factor replay pipeline evaluates new signals."
// Caller passes assetClass explicitly (NOT URL-string-parsed — per Langston
// B82 design review concur Q3 rev). All callers updated in same commit.
export function FactorCalibrationSection({
  endpointBase = '/api/analytics/factor-calibration',
  assetClass,
}: { endpointBase?: string; assetClass: AssetClass }) {
  const displayName = ASSET_CLASS_REGISTRY[assetClass].displayName;
  const [windowSel, setWindowSel] = useState<'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest'>('rolling_7d');
  const { data: resp, isLoading, error } = useQuery<{ ok: boolean; data: FactorCalibrationData }>({
    queryKey: [endpointBase, windowSel],
    queryFn: () => apiFetch(`${endpointBase}?window=${windowSel}`),
    refetchInterval: 60_000,
  });

  const d = resp?.data;

  // Color helpers
  const liftColor = (pp: number) => {
    if (pp >= 7) return 'text-emerald-600 dark:text-emerald-400 font-semibold';
    if (pp >= 3) return 'text-emerald-500 dark:text-emerald-300';
    if (pp <= -3) return 'text-red-500';
    return 'text-muted-foreground';
  };
  const shiftColor = (s: number) => {
    if (Math.abs(s) >= 0.05) return 'text-foreground font-medium';
    if (Math.abs(s) >= 0.01) return 'text-foreground';
    return 'text-muted-foreground';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Factor Calibration
            <span className="text-xs font-normal text-muted-foreground">(B67 — does each lever add predictive value?)</span>
          </span>
          <div className="flex items-center gap-2">
            {(['rolling_24h', 'rolling_7d', 'rolling_30d', 'cohort_latest'] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWindowSel(w)}
                className={`px-3 py-1 text-xs rounded-md border ${
                  windowSel === w ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                }`}
              >
                {w.replace('rolling_', '').replace('cohort_', 'Since ').replace('_', ' ')}
              </button>
            ))}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="text-sm text-muted-foreground">Loading...</div>}
        {error && <div className="text-sm text-red-500">Error: {String((error as Error).message)}</div>}
        {d && (!d.factors || d.factors.length === 0) && d.totalReplayed === 0 && (
          <div className="text-sm text-muted-foreground p-4 bg-muted/30 rounded-md" data-testid="factor-calibration-empty-state">
            <div className="font-medium mb-2">No {displayName} data yet — accumulating.</div>
            <div className="text-xs">
              Panel populates as the factor replay pipeline evaluates new signals. Calibration analysis requires closed VTS trades that have been joined to ablation alternates by replay-ablation. As trades close and the nightly cron runs (or ad-hoc invocation), this panel will populate per-factor calibration statistics.
            </div>
          </div>
        )}
        {d && d.factors.length === 0 && d.totalReplayed > 0 && (
          <div className="text-sm text-muted-foreground p-4 bg-muted/30 rounded-md" data-testid="factor-calibration-no-result-state">
            <div className="font-medium mb-2">{d.totalReplayed} replayed rows in this window, none with a trade result yet.</div>
            <div className="text-xs">
              Rows whose trade could not be scored ({d.excludedNoResultRows}) are counted here and left out of the analysis.
            </div>
          </div>
        )}
        {d && d.factors.length > 0 && (
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground">
              Window: <span className="font-mono">{d.window.replace('rolling_', '')}</span> · Replayed factor rows: <span className="font-mono">{d.totalReplayed}</span> · With a trade result (analysed): <span className="font-mono" data-testid="factor-calibration-scored">{d.scoredRows}</span> · No result (left out): <span className="font-mono" data-testid="factor-calibration-excluded">{d.excludedNoResultRows}</span> · Decision-grade threshold: n ≥ <span className="font-mono">{d.minNPerBucket}</span> per tertile bucket
            </div>

            {/* View 1: Confidence shift distribution */}
            <div>
              <div className="text-xs font-semibold mb-1">Confidence shift per factor (REAL with all factors vs ALT with this factor disabled)</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50">
                    <tr className="text-left">
                      <th className="px-2 py-2">Factor</th>
                      <th className="px-2 py-2 text-right">n</th>
                      <th className="px-2 py-2 text-right">avg REAL conf</th>
                      <th className="px-2 py-2 text-right">avg ALT conf</th>
                      <th className="px-2 py-2 text-right">avg shift (REAL − ALT)</th>
                      <th className="px-2 py-2 text-right">avg |shift|</th>
                      <th className="px-2 py-2 text-right">max |shift|</th>
                      <th className="px-2 py-2 text-right">% trades shift = 0</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.factors.map((f) => (
                      <tr key={f.factorName} className="border-t border-border">
                        <td className="px-2 py-2 font-mono text-[11px]">{f.factorName}</td>
                        <td className="px-2 py-2 text-right">{f.nReplayed}</td>
                        <td className="px-2 py-2 text-right font-mono">{f.avgRealConfidence.toFixed(3)}</td>
                        <td className="px-2 py-2 text-right font-mono">{f.avgAltConfidence.toFixed(3)}</td>
                        <td className={`px-2 py-2 text-right font-mono ${shiftColor(f.avgConfidenceShift)}`}>{f.avgConfidenceShift >= 0 ? '+' : ''}{f.avgConfidenceShift.toFixed(4)}</td>
                        <td className="px-2 py-2 text-right font-mono">{f.avgAbsConfidenceShift.toFixed(4)}</td>
                        <td className="px-2 py-2 text-right font-mono">{f.maxAbsConfidenceShift.toFixed(4)}</td>
                        <td className="px-2 py-2 text-right text-muted-foreground">{(f.shiftIsZeroFraction * 100).toFixed(0)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* View 2 + 3: Tertile WR + predictive lift */}
            <div>
              <div className="text-xs font-semibold mb-1">Tertile win-rate analysis + predictive lift per factor</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50">
                    <tr className="text-left">
                      <th className="px-2 py-2">Factor</th>
                      <th className="px-2 py-2 text-right" colSpan={3}>REAL conf tertile WR (low / mid / high)</th>
                      <th className="px-2 py-2 text-right">REAL spread (high − low)</th>
                      <th className="px-2 py-2 text-right" colSpan={3}>ALT conf tertile WR (low / mid / high)</th>
                      <th className="px-2 py-2 text-right">ALT spread</th>
                      <th className="px-2 py-2 text-right">Predictive lift</th>
                      <th className="px-2 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.factors.map((f) => (
                      <tr key={f.factorName} className="border-t border-border">
                        <td className="px-2 py-2 font-mono text-[11px]">{f.factorName}</td>
                        <td className="px-2 py-2 text-right font-mono">{f.realTertileLow.winRatePct.toFixed(1)}% (n={f.realTertileLow.n})</td>
                        <td className="px-2 py-2 text-right font-mono">{f.realTertileMid.winRatePct.toFixed(1)}%</td>
                        <td className="px-2 py-2 text-right font-mono">{f.realTertileHigh.winRatePct.toFixed(1)}% (n={f.realTertileHigh.n})</td>
                        <td className={`px-2 py-2 text-right font-mono ${liftColor(f.realSpreadPP)}`}>{f.realSpreadPP >= 0 ? '+' : ''}{f.realSpreadPP.toFixed(1)}pp</td>
                        <td className="px-2 py-2 text-right font-mono text-muted-foreground">{f.altTertileLow.winRatePct.toFixed(1)}%</td>
                        <td className="px-2 py-2 text-right font-mono text-muted-foreground">{f.altTertileMid.winRatePct.toFixed(1)}%</td>
                        <td className="px-2 py-2 text-right font-mono text-muted-foreground">{f.altTertileHigh.winRatePct.toFixed(1)}%</td>
                        <td className="px-2 py-2 text-right font-mono text-muted-foreground">{f.altSpreadPP >= 0 ? '+' : ''}{f.altSpreadPP.toFixed(1)}pp</td>
                        <td className={`px-2 py-2 text-right font-mono ${liftColor(f.predictiveLiftPP)}`}>{f.predictiveLiftPP >= 0 ? '+' : ''}{f.predictiveLiftPP.toFixed(1)}pp</td>
                        <td className="px-2 py-2 text-[10px] text-muted-foreground">
                          {f.isDecisionGrade
                            ? <span className="text-emerald-600 dark:text-emerald-400">READY</span>
                            : <span className="text-amber-600 dark:text-amber-500">ACCUMULATING</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <div>
                <strong>How to read:</strong> Tertile WR splits trades into 3 equal-size buckets by confidence. If high-bucket WR &gt; low-bucket WR (positive spread), confidence is predictive of outcomes. <strong>Predictive lift = REAL spread − ALT spread.</strong> If positive, removing this factor degrades predictive separation → factor adds value. If ≈ 0, factor is decorative. If negative, factor is actively misleading. Decision-grade gate: n ≥ {d.minNPerBucket} per tertile bucket per Langston cc-inbox #856 calibration check threshold.
              </div>
              <div>
                <strong>What to expect:</strong> Today's 14-day window starts when the B67.4 cheap-tier bundle ships. Pre-B67.5 the panel collects evidence; the GO/NO-GO call on whether to wire confidence into Kelly sizing depends on these spreads + lifts crossing thresholds.
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AblationComparisonSection() {
  const [windowSel, setWindowSel] = useState<'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest'>('rolling_24h');
  const { data: resp, isLoading, error } = useQuery<{ ok: boolean; data: AblationComparisonData }>({
    queryKey: ['/api/analytics/ablation-comparison', windowSel],
    queryFn: () => apiFetch(`/api/analytics/ablation-comparison?window=${windowSel}`),
    refetchInterval: 60_000,
  });

  const d = resp?.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Factor Ablation Comparison
            <span className="text-xs font-normal text-muted-foreground">(B67.0)</span>
            <span
              className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border"
              title="Pre-B67.5 substrate: confidence isn't gating any consumer yet, so admission flips are always 0. Decision-grade per-factor analysis lives in the Factor Calibration panel above."
            >
              SUBSTRATE
            </span>
          </span>
          <div className="flex items-center gap-2">
            {(['rolling_24h', 'rolling_7d', 'rolling_30d', 'cohort_latest'] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWindowSel(w)}
                className={`px-3 py-1 text-xs rounded-md border ${
                  windowSel === w ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                }`}
              >
                {w.replace('rolling_', '').replace('cohort_', 'Since ').replace('_', ' ')}
              </button>
            ))}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="text-sm text-muted-foreground">Loading...</div>}
        {error && <div className="text-sm text-red-500">Error: {String((error as Error).message)}</div>}
        {d && d.totalRows === 0 && (
          <div className="text-sm text-muted-foreground p-4 bg-muted/30 rounded-md">
            <div className="font-medium mb-2">No ablation rows in this window yet.</div>
            <div className="text-xs">
              The replay-ablation framework (B67.0) is wired and listening, but no factor producers (B67.1 macro modifier, B67.2 phase dimension, B67.4 outcome feedback, B68.x) have shipped yet. Once they begin emitting alternates, this panel will populate automatically with per-factor counterfactual statistics.
            </div>
          </div>
        )}
        {d && d.totalRows > 0 && (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground">
              Window: {d.window} · Total alternate rows: <span className="font-mono">{d.totalRows}</span> · Replayed: <span className="font-mono">{d.factors.reduce((s, f) => s + f.replayed, 0)}</span> · Pending: <span className="font-mono">{d.factors.reduce((s, f) => s + f.pendingReplay, 0)}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/50">
                  <tr className="text-left">
                    <th className="px-2 py-2">Factor</th>
                    <th className="px-2 py-2 text-right">Total</th>
                    <th className="px-2 py-2 text-right">Replayed</th>
                    <th className="px-2 py-2 text-right">Pending</th>
                    <th className="px-2 py-2 text-right">Both Admit</th>
                    <th className="px-2 py-2 text-right">Real Admit / Alt Reject</th>
                    <th className="px-2 py-2 text-right">Avg $ Saved if Alt Active</th>
                    <th className="px-2 py-2 text-right">Unscorable</th>
                  </tr>
                </thead>
                <tbody>
                  {d.factors.map((f) => (
                    <tr key={f.factorName} className="border-t border-border">
                      <td className="px-2 py-2 font-mono text-[11px]">{f.factorName}</td>
                      <td className="px-2 py-2 text-right">{f.totalRows}</td>
                      <td className="px-2 py-2 text-right">{f.replayed}</td>
                      <td className="px-2 py-2 text-right text-muted-foreground">{f.pendingReplay}</td>
                      <td className="px-2 py-2 text-right">{f.bothAdmitCount}</td>
                      <td className="px-2 py-2 text-right">{f.realAdmitAltRejectCount}</td>
                      <td className="px-2 py-2 text-right">
                        {f.realAdmitAltRejectAvgPnlUsdLost != null
                          ? `$${f.realAdmitAltRejectAvgPnlUsdLost.toFixed(2)}`
                          : '—'}
                      </td>
                      <td className="px-2 py-2 text-right text-muted-foreground" title="Replayed, but no result could be scored: no matching trade, never filled, closed without a price, or result unavailable">
                        {f.unreplayable}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>
                <strong>Reading:</strong> "Real Admit / Alt Reject" = how many trades the alternate would have prevented; "$ Saved if Alt Active" = average loss avoided per such trade. "Unscorable" = rows the replay finished but could not score (no matching trade, never filled, closed without a price, or result unavailable).
              </div>
              <div className="text-amber-600 dark:text-amber-500">
                <strong>Pre-B67.5 note:</strong> No downstream consumer gates on confidence value yet, so the alternate decision admits the same trades as reality. So "Both Admit" counts every replayed row that has a scored result, and the replayed rows with no result to score are counted under "Unscorable" instead; this holds until Kelly sizing and admission gates wire on confidence (B67.5). This panel is collecting substrate data — the per-factor predictive analysis (does each lever add lift?) lives in the <strong>Factor Calibration</strong> panel above.
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// B73 — Exit Strategy Ablation panel.
// Sibling to AblationComparisonSection but for exit-strategy variants instead
// of regime-confidence factors. Reads /api/analytics/exit-strategy-ablation
// (exit_strategy_alternates table). 12 variants ranked by Sharpe-like score
// (paired-diff vs Variant A baseline). Empty until first VTS trade closes
// post-deploy of B73 (commit a747b646, PM2 #115).
interface ExitStrategyVariantStats {
  variantId: string;
  variantName: string;
  n: number;
  meanPnlPct: number | null;
  stdPnlPct: number | null;
  meanDiffVsBaseline: number | null;
  stdDiffVsBaseline: number | null;
  sharpeScore: number | null;
  winRatePct: number | null;
  exitReasonBreakdown: Record<string, number>;
  meanDurationMin: number | null;
  // B-VPNL-WRITER-BOUND P5/P6 — optional so a response from a server older than the batch
  // still renders (as N/A), never as 0.
  medianPnlPct?: number | null;
  beatVsBaseline?: number;
  tieVsBaseline?: number;
  loseVsBaseline?: number;
  medianNonTiedDiff?: number | null;
  excludedNullPnl?: number;
  validityCounts?: Record<string, number>;
  windowGap?: { p50S: number | null; p90S: number | null; p99S: number | null; gapKnown: number; gapUnknown: number; coverageBelowOneShare: number | null };
}

interface ExitStrategyAblationData {
  window: string;
  windowStart: string;
  windowEnd: string;
  regimeFilter: string | null;
  totalTrades: number;
  totalRows: number;
  variants: ExitStrategyVariantStats[];
  minNTotal: number | null;
  minNPerRegime: number | null;
  ready: boolean | null;
  readinessUnknownReason?: string | null;
  excludedRows?: { total: number; byValidity: Record<string, number>; byExitReason: Record<string, number> };
}

// #938 / B-VPNL-WRITER-BOUND P6: a missing figure renders N/A, never 0.
const fmtSigned = (v: number | null | undefined, digits = 3) =>
  v == null || !Number.isFinite(v) ? 'N/A' : `${v >= 0 ? '+' : ''}${v.toFixed(digits)}`;
const fmtCount = (v: number | null | undefined) => (v == null ? 'N/A' : String(v));

// B79.0i.b: exported + accepts optional endpointBase prop for xstocks-tab reuse.
// BATCH_82 (2026-05-14): assetClass REQUIRED for empty-state human-readable copy.
// Empty-state copy: "No <DisplayName> data yet — accumulating. Panel populates
// as closed trades complete the ablation replay window."
export function ExitStrategyAblationSection({
  endpointBase = '/api/analytics/exit-strategy-ablation',
  assetClass,
}: { endpointBase?: string; assetClass: AssetClass }) {
  const displayName = ASSET_CLASS_REGISTRY[assetClass].displayName;
  const [windowSel, setWindowSel] = useState<'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest'>('rolling_7d');
  const [regimeSel, setRegimeSel] = useState<string>('*');

  const queryUrl = `${endpointBase}?window=${windowSel}${regimeSel !== '*' ? `&regime=${regimeSel}` : ''}`;
  const { data: resp, isLoading, error } = useQuery<{ ok: boolean; data: ExitStrategyAblationData }>({
    queryKey: [endpointBase, windowSel, regimeSel],
    queryFn: () => apiFetch(queryUrl),
    refetchInterval: 60_000,
  });

  const d = resp?.data;
  const sortedByDiff = d ? [...d.variants].sort((a, b) =>
    (b.meanDiffVsBaseline ?? -Infinity) - (a.meanDiffVsBaseline ?? -Infinity),
  ) : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between flex-wrap gap-2">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Exit Strategy Ablation
            <span className="text-xs font-normal text-muted-foreground">(B73)</span>
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={regimeSel}
              onChange={(e) => setRegimeSel(e.target.value)}
              className="px-2 py-1 text-xs rounded-md border border-border bg-muted text-muted-foreground"
              data-testid="select-regime"
            >
              <option value="*">All regimes</option>
              <option value="TREND_FRIENDLY_STABLE">TFS</option>
              <option value="HIGH_VOLATILITY_UNSTABLE">HVU</option>
              <option value="RANGE_BOUND_STABLE">RBS</option>
              <option value="IMPULSE_EXPANSION">IE</option>
              <option value="STRUCTURAL_TRANSITION">ST</option>
            </select>
            {(['rolling_24h', 'rolling_7d', 'rolling_30d', 'cohort_latest'] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWindowSel(w)}
                className={`px-3 py-1 text-xs rounded-md border ${
                  windowSel === w ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                }`}
                data-testid={`button-window-${w}`}
              >
                {w.replace('rolling_', '').replace('cohort_', 'Since ').replace('_', ' ')}
              </button>
            ))}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="text-sm text-muted-foreground">Loading...</div>}
        {error && <div className="text-sm text-red-500">Error: {String((error as Error).message)}</div>}
        {d && d.totalTrades === 0 && (!d.variants || d.variants.length === 0) && (
          <div className="text-sm text-muted-foreground p-4 bg-muted/30 rounded-md" data-testid="exit-ablation-empty-state">
            <div className="font-medium mb-2">No {displayName} data yet — accumulating.</div>
            <div className="text-xs">
              Panel populates as closed trades complete the ablation replay window. The framework is wired and listening — each VTS trade close populates 12 variant rows automatically. If this stays empty, check that {displayName} VTS is closing trades and that <code className="text-[11px]">originalStopPrice</code> is populated on new closures.
            </div>
          </div>
        )}
        {d && d.totalRows > 0 && (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground flex items-center gap-3 flex-wrap">
              <span>Window: <span className="font-mono">{d.window}</span></span>
              <span>Trades: <span className="font-mono">{d.totalTrades}</span></span>
              <span>Variant rows: <span className="font-mono">{d.totalRows}</span></span>
              <span>min n: <span className="font-mono">{fmtCount(d.regimeFilter && d.regimeFilter !== '*' ? d.minNPerRegime : d.minNTotal)}</span></span>
              {d.excludedRows && (
                <span title={Object.entries(d.excludedRows.byValidity).map(([k, n]) => `${k}:${n}`).join(', ')} data-testid="exit-ablation-excluded">
                  Excluded (no P&L): <span className="font-mono">{d.excludedRows.total}</span>
                </span>
              )}
              {d.ready == null ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-500/20 text-red-700" title={d.readinessUnknownReason ?? ''} data-testid="exit-ablation-readiness">
                  READINESS UNKNOWN{d.readinessUnknownReason ? ` — ${d.readinessUnknownReason}` : ''}
                </span>
              ) : (
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${d.ready ? 'bg-emerald-500/20 text-emerald-700' : 'bg-amber-500/20 text-amber-700'}`} data-testid="exit-ablation-readiness">
                  {d.ready ? 'READY (n threshold met)' : 'ACCUMULATING'}
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/50">
                  <tr className="text-left">
                    <th className="px-2 py-2">ID</th>
                    <th className="px-2 py-2">Variant</th>
                    <th className="px-2 py-2 text-right">n</th>
                    <th className="px-2 py-2 text-right">Mean P&L %</th>
                    <th className="px-2 py-2 text-right">Median P&L %</th>
                    <th className="px-2 py-2 text-right" title="trades where this variant beat / tied / lost to Variant A on the same trade">Beat / Tie / Lose vs A</th>
                    <th className="px-2 py-2 text-right" title="median of the paired differences that are not ties">Median Δ (non-tied) %</th>
                    <th className="px-2 py-2 text-right">Mean Δ vs A %</th>
                    <th className="px-2 py-2 text-right" title="(mean_diff / std_diff) × √n — MEAN-BASED; no exit decision rests on it alone">Score (mean-based)</th>
                    <th className="px-2 py-2 text-right" title="rows left out because their P&L could not be stored or replayed">Excl.</th>
                    <th className="px-2 py-2 text-right">Win %</th>
                    <th className="px-2 py-2 text-right">Avg Dur (min)</th>
                    <th className="px-2 py-2">Top exit reasons</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedByDiff.map((v) => {
                    const isBaseline = v.variantId === 'A';
                    const sharpeColor = v.sharpeScore == null
                      ? 'text-muted-foreground'
                      : v.sharpeScore > 1.0 ? 'text-emerald-600 font-semibold'
                      : v.sharpeScore > 0.5 ? 'text-emerald-500'
                      : v.sharpeScore < -0.5 ? 'text-red-500'
                      : 'text-foreground';
                    const topReasons = Object.entries(v.exitReasonBreakdown)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 3)
                      .map(([r, n]) => `${r}:${n}`)
                      .join(', ');
                    return (
                      <tr key={v.variantId} className={`border-t border-border ${isBaseline ? 'bg-muted/30' : ''}`}>
                        <td className="px-2 py-2 font-mono font-bold">{v.variantId}</td>
                        <td className="px-2 py-2 font-mono text-[11px]">
                          {v.variantName}
                          {isBaseline && <span className="ml-1 text-[10px] text-muted-foreground">(baseline)</span>}
                        </td>
                        <td className="px-2 py-2 text-right">{v.n}</td>
                        <td className="px-2 py-2 text-right font-mono">{fmtSigned(v.meanPnlPct)}</td>
                        <td className="px-2 py-2 text-right font-mono" data-testid={`exit-ablation-median-${v.variantId}`}>{fmtSigned(v.medianPnlPct)}</td>
                        <td className="px-2 py-2 text-right font-mono" data-testid={`exit-ablation-btl-${v.variantId}`}>
                          {isBaseline ? '—' : (v.beatVsBaseline == null || v.tieVsBaseline == null || v.loseVsBaseline == null
                            ? 'N/A'
                            : `${v.beatVsBaseline} / ${v.tieVsBaseline} / ${v.loseVsBaseline}`)}
                        </td>
                        <td className="px-2 py-2 text-right font-mono">{isBaseline ? '—' : fmtSigned(v.medianNonTiedDiff)}</td>
                        <td className="px-2 py-2 text-right font-mono">{isBaseline ? '—' : fmtSigned(v.meanDiffVsBaseline)}</td>
                        <td className={`px-2 py-2 text-right font-mono ${sharpeColor}`}>
                          {isBaseline ? '—' : fmtSigned(v.sharpeScore, 2)}
                        </td>
                        <td className="px-2 py-2 text-right" title={v.validityCounts ? Object.entries(v.validityCounts).map(([k, n]) => `${k}:${n}`).join(', ') : ''}>
                          {fmtCount(v.excludedNullPnl)}
                        </td>
                        <td className="px-2 py-2 text-right">
                          {v.winRatePct != null ? `${v.winRatePct.toFixed(1)}%` : 'N/A'}
                        </td>
                        <td className="px-2 py-2 text-right">
                          {v.meanDurationMin != null ? Math.round(v.meanDurationMin) : 'N/A'}
                        </td>
                        <td className="px-2 py-2 text-[10px] text-muted-foreground max-w-[300px] truncate" title={topReasons}>
                          {topReasons || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="text-xs text-muted-foreground">
              <strong>Reading:</strong> Variant A (baseline) is the current BE-stop logic. <em>Beat / Tie / Lose vs A</em> = on how many trades this variant did better than, the same as, or worse than Variant A on the same trade — the robust figure; a variant that never fires ties A, so ties are common. <em>Median Δ (non-tied)</em> = the typical gap on the trades where they differ. <em>Mean Δ vs A</em> = average paired difference (this variant's P&L − Variant A's P&L on the same trade). <em>Score (mean-based)</em> = the pre-registered metric (mean_diff ÷ std_diff) × √n; one extreme trade can move it, so no exit decision rests on it alone. Variants ranked by mean Δ vs A (descending). <em>Excl.</em> = rows left out because their P&L could not be replayed or stored. Missing figures show N/A. Per-regime breakdown via the regime filter (drop-down). Variants: A=current / B=ATR-padded BE+ / C=higher BE trigger / D=trailing instead of BE / E=vol-conditional skip / F=NO BE / G=baseline trail / H=tighter trail / I=looser trail / J=no trailing / K=NO BE+NO trail / L=BE+pad and looser trail.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface CalibrationScoreboardRow {
  id: string;
  sub_batch: string;
  planned_sub_batch: string | null;
  asset_class: string;
  setting_key: string;
  scope: string;
  category: string;
  metric_label: string;
  current_value: string | null;
  current_result_num: string | number | null;
  current_result_den: string | number | null;
  planned_value: string | null;
  planned_result_num: string | number | null;
  planned_result_den: string | number | null;
  status: string;
  decision_grade: boolean;
  notes: string | null;
}

// B-CALSCORE: read-only Calibration Scoreboard. One row per calibrated setting —
// current value + result vs planned value + result, every result a rate WITH its
// raw counts (num/den is SSOT; pct derived via fmtCalibrationResult — Number()-
// coerced for pg string returns). No win/loss (Phase 25). Additive; mirrors the
// ExitStrategyAblationSection layout, deliberately no selectors (static ledger).
export function CalibrationScoreboardSection({
  endpointBase = '/api/analytics/calibration-scoreboard',
  assetClass = 'xstock_spot',
}: { endpointBase?: string; assetClass?: string }) {
  const { data: resp, isLoading, error } = useQuery<{ ok: boolean; data: { rows: CalibrationScoreboardRow[]; count: number } }>({
    queryKey: [endpointBase, assetClass],
    queryFn: () => apiFetch(`${endpointBase}?asset_class=${assetClass}`),
    refetchInterval: 60_000,
  });
  const rows = resp?.data?.rows ?? [];

  const statusColor = (s: string) =>
    s === 'applied' ? 'bg-emerald-500/20 text-emerald-700'
    : s === 'proposed' ? 'bg-blue-500/20 text-blue-700'
    : s === 'provisional' ? 'bg-amber-500/20 text-amber-700'
    : 'bg-muted text-muted-foreground';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between flex-wrap gap-2">
          <span className="flex items-center gap-2">
            <Gauge className="w-5 h-5" /> Calibration Scoreboard
            <span className="text-xs font-normal text-muted-foreground">(B-CALSCORE · {assetClass})</span>
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="text-sm text-muted-foreground">Loading...</div>}
        {error && <div className="text-sm text-red-500">Error: {String((error as Error).message)}</div>}
        {!isLoading && !error && rows.length === 0 && (
          <div className="text-sm text-muted-foreground p-4 bg-muted/30 rounded-md" data-testid="calscore-empty-state">
            No calibration rows for <span className="font-mono">{assetClass}</span> yet. Each calibration sub-batch seeds its settings here as it runs.
          </div>
        )}
        {rows.length > 0 && (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground">
              One row per calibrated setting: its current value + result, and the planned value + result a calibration sub-batch will fill. Every result shows the rate with its raw counts. No win/loss (that arrives in Phase 25).
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs" data-testid="calscore-table">
                <thead className="bg-muted/50">
                  <tr className="text-left">
                    <th className="px-2 py-2">Setting</th>
                    <th className="px-2 py-2">Scope</th>
                    <th className="px-2 py-2">Metric</th>
                    <th className="px-2 py-2 text-right">Current value</th>
                    <th className="px-2 py-2 text-right">Current result</th>
                    <th className="px-2 py-2 text-right">Planned value</th>
                    <th className="px-2 py-2 text-right">Planned result</th>
                    <th className="px-2 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.reduce((acc: any[], r, i) => {
                    const prevCat = i > 0 ? rows[i - 1].category : null;
                    if (r.category && r.category !== prevCat) {
                      acc.push(
                        <tr key={`cat-${r.category}`} className="bg-muted/70">
                          <td colSpan={8} className="px-2 py-1.5 font-semibold text-[11px] text-foreground">{r.category}</td>
                        </tr>
                      );
                    }
                    acc.push(
                      <tr key={r.id} className="border-t border-border align-top" title={r.notes ?? ''} data-testid={`calscore-row-${r.setting_key}-${r.scope}`}>
                        <td className="px-2 py-2 font-mono">{r.setting_key}</td>
                        <td className="px-2 py-2 font-mono text-[11px] text-muted-foreground">{r.scope}</td>
                        <td className="px-2 py-2 text-[11px] text-muted-foreground max-w-[260px]">{r.metric_label}</td>
                        <td className="px-2 py-2 text-right font-mono">{r.current_value ?? '—'}</td>
                        <td className="px-2 py-2 text-right font-mono">{fmtCalibrationResult(r.current_result_num, r.current_result_den)}</td>
                        <td className="px-2 py-2 text-right font-mono">
                          {r.planned_value ?? '—'}
                          {r.planned_sub_batch ? <span className="ml-1 text-[10px] text-muted-foreground">({r.planned_sub_batch})</span> : null}
                        </td>
                        <td className="px-2 py-2 text-right font-mono">{fmtCalibrationResult(r.planned_result_num, r.planned_result_den)}</td>
                        <td className="px-2 py-2"><span className={`px-2 py-0.5 rounded-full text-[10px] ${statusColor(r.status)}`}>{r.status}</span></td>
                      </tr>
                    );
                    return acc;
                  }, [])}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MappingDriftSection() {
  const [syncing, setSyncing] = useState(false);

  const { data: driftData, isLoading: driftLoading, refetch: refetchDrift } = useQuery<MappingDriftData>({
    queryKey: ['/api/system/mapping-drift'],
    queryFn: () => apiFetch('/api/system/mapping-drift'),
    refetchInterval: 30000,
  });

  const { data: canonicalData, isLoading: canonicalLoading } = useQuery<CanonicalMapData>({
    queryKey: ['/api/system/canonical-map'],
    queryFn: () => apiFetch('/api/system/canonical-map'),
  });

  const handleForceSync = async () => {
    setSyncing(true);
    try {
      await apiFetch('/api/system/force-sync-canonical', { method: 'POST' });
      await refetchDrift();
    } catch (err) {
      console.error('Force sync failed:', err);
    } finally {
      setSyncing(false);
    }
  };

  const getDriftColor = (score: number) => {
    if (score <= 0.5) return 'text-green-400';
    if (score <= 0.8) return 'text-lime-400';
    if (score <= 1.5) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getDriftBg = (score: number) => {
    if (score <= 0.5) return 'bg-green-500/20';
    if (score <= 0.8) return 'bg-lime-500/20';
    if (score <= 1.5) return 'bg-yellow-500/20';
    return 'bg-red-500/20';
  };

  const getDriftLabel = (score: number) => {
    if (score <= 0.5) return 'Aligned';
    if (score <= 0.8) return 'Minor Drift';
    if (score <= 1.5) return 'Moderate Drift';
    return 'Significant Drift';
  };

  if (driftLoading || canonicalLoading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const schemaVersion = canonicalData?._schema || 'Unknown';
  const lastUpdated = canonicalData?._metadata?.updatedAt || 'Unknown';

  return (
    <div className="space-y-6">
      <Card className="bg-purple-500/10 border-purple-500/30">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <GitBranch className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-purple-300 mb-1">About Mapping Drift</p>
              <p className="text-muted-foreground">
                This panel monitors how well each trading strategy aligns with its designated market regime. Each strategy 
                is designed for specific market conditions (e.g., "Mean Reversion" for choppy markets). <strong>Drift Score</strong> 
                measures deviation from ideal conditions — <span className="text-green-400">green</span> means the strategy 
                is operating in its optimal environment, while <span className="text-red-400">red</span> suggests conditions 
                have shifted and the strategy may underperform.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Schema: <Badge variant="outline">{schemaVersion}</Badge>
            <span className="ml-4">Map Updated: {lastUpdated}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open('/api/system/mapping-drift/export', '_blank')}
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleForceSync}
            disabled={syncing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Force Sync Canonical'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Drift Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${getDriftColor(driftData?.driftScore || 0)}`}>
              {driftData?.driftScore?.toFixed(3) || '0.000'}
            </div>
            <Badge className={`mt-2 ${getDriftBg(driftData?.driftScore || 0)}`}>
              {getDriftLabel(driftData?.driftScore || 0)}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Canonical Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {((driftData?.canonicalCoverage || 0) * 100).toFixed(1)}%
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {driftData?.validPairs || 0} pairs analyzed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            {!driftData?.minSamplesMet ? (
              <Badge variant="secondary">Insufficient Samples</Badge>
            ) : driftData?.isDrifted ? (
              <Badge variant="destructive">Drift Detected</Badge>
            ) : (
              <Badge className="bg-green-500/20 text-green-400">Aligned</Badge>
            )}
            {driftData?.extraEmpirical && driftData.extraEmpirical.length > 0 && (
              <p className="text-xs text-red-400 mt-2">
                Unknown regimes: {driftData.extraEmpirical.join(', ')}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Regime Distribution</CardTitle>
          <CardDescription>Empirical regime distribution from active telemetry</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(driftData?.normalizedDistribution || {}).map(([regime, count]) => {
              const total = driftData?.validPairs || 1;
              const pct = (count / total) * 100;
              return (
                <div key={regime} className="flex items-center gap-4">
                  <span className="w-32 text-sm font-medium">{regime}</span>
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div
                      className="bg-primary rounded-full h-2"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <span className="w-16 text-sm text-right">{pct.toFixed(1)}%</span>
                  <span className="w-12 text-sm text-muted-foreground text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {driftData?.recommendations && driftData.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {driftData.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Detailed Strategy Drift Scores</CardTitle>
          <CardDescription>
            Per-regime-strategy DriftScores computed using weighted Euclidean distance from ideal Z-score targets
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!driftData?.minSamplesMet ? (
            <div className="flex items-center justify-center p-8 text-muted-foreground">
              <Clock className="w-5 h-5 mr-2" />
              Waiting for {'\u2265'}30 samples to populate drift data ({driftData?.validPairs || 0}/30)
            </div>
          ) : !driftData?.hasZScoreData ? (
            <div className="flex items-center justify-center p-8 text-muted-foreground">
              <RefreshCw className="w-5 h-5 mr-2" />
              Collecting Z-score data for drift computation...
            </div>
          ) : driftData?.driftScores && Object.keys(driftData.driftScores).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(driftData.driftScores).map(([regime, strategies]) => (
                <div key={regime} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Badge className={getRegimeBadgeColor(regime)}>{regime}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {Object.keys(strategies).length} strategies
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {Object.entries(strategies).map(([strategy, result]) => (
                      <div 
                        key={strategy} 
                        className={`p-2 rounded border ${
                          result.score <= 0.5 ? 'border-green-500/30 bg-green-500/5' :
                          result.score <= 0.8 ? 'border-lime-500/30 bg-lime-500/5' :
                          result.score <= 1.5 ? 'border-yellow-500/30 bg-yellow-500/5' :
                          'border-red-500/30 bg-red-500/5'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium truncate">{strategy}</span>
                          <span className={`text-xs font-bold ${getDriftColor(result.score)}`}>
                            {result.score.toFixed(2)}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          volZ: {result.actualVolZ.toFixed(2)} | trendZ: {result.actualTrendZ.toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center p-8 text-muted-foreground">
              No drift data available yet
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Canonical Regime–Strategy Mapping</CardTitle>
          <CardDescription>
            Mapping below is sourced directly from the canonical regime-strategy file (schema {schemaVersion}). 
            Any realignment updates are reflected automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {canonicalData && Object.entries(canonicalData)
              .filter(([key]) => !key.startsWith('_') && key !== 'ok' && key !== 'timestamp')
              .map(([regime, data]: [string, any]) => (
                <div key={regime} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={getRegimeBadgeColor(regime)}>{regime}</Badge>
                    <span className="text-sm text-muted-foreground">
                      Risk: {data.riskMultiplier}× | Min Conf: {data.minConfidence}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {data.favoredStrategies?.map((strategy: string) => (
                      <Badge key={strategy} variant="outline" className="text-xs">
                        {strategy}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

const FILTER_DESCRIPTIONS: Record<string, string> = {
  macroFilter: "Blocks trades during macroeconomic instability (VIX > 30, BTC correlation > 0.8)",
  volatilityFilter: "Pauses signals when realized volatility exceeds 1.5σ of regime baseline",
  confidenceGate: "Requires predictive confidence ≥ configured threshold (default 0.65)",
  riskScreen: "Blocks entries exceeding 1.2× mean risk ratio over 7-day rolling window",
  liquidityFilter: "Ensures sufficient market depth for position sizing",
  trendFilter: "Validates trend alignment with regime expectations",
  momentumFilter: "Confirms momentum strength meets minimum thresholds",
  regimeFilter: "Ensures market regime matches strategy requirements"
};

const WEIGHT_LABELS: Record<string, string> = {
  volZ: 'Volatility Z-Score',
  trendZ: 'Trend Z-Score',
  adx: 'ADX Strength',
  momentum: 'Momentum'
};

function getFilterStatusIcon(status: string) {
  switch (status) {
    case 'PASS': return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'BLOCKED': return <XCircle className="w-4 h-4 text-red-500" />;
    case 'SKIPPED': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    case 'DRIFT': return <AlertCircle className="w-4 h-4 text-orange-500" />;
    default: return <Info className="w-4 h-4 text-muted-foreground" />;
  }
}

function getFilterStatusColor(status: string) {
  switch (status) {
    case 'PASS': return 'bg-green-500/20 text-green-400 border-green-500/30';
    case 'BLOCKED': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'SKIPPED': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    case 'DRIFT': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getDriftGaugeColor(drift: number) {
  if (drift <= 0.3) return 'bg-green-500';
  if (drift <= 0.6) return 'bg-lime-500';
  if (drift <= 1.0) return 'bg-yellow-500';
  return 'bg-red-500';
}

interface PassiveDecision {
  timestamp: string;
  symbol: string;
  signalType: string;
  strategy: string;
  regime: string;
  outcome: 'ACCEPTED' | 'REJECTED';
  reason: string;
  expectedReturn: number | null;
  finalScore: number | null;
  netEV: number | null;
}

interface PassiveDecisionsData {
  decisions: PassiveDecision[];
  summary: {
    total: number;
    accepted: number;
    rejected: number;
    byReason: Record<string, number>;
  };
  meta: {
    date: string;
    isPassiveMode: boolean;
    schema: string;
  };
}

function PredictiveDiagnosticsSection() {
  const { isPaper } = useTradingMode();
  const { data: diagnosticsData, isLoading, refetch } = useQuery<PredictiveDiagnosticsData>({
    queryKey: ['/api/system/predictive-diagnostics'],
    queryFn: () => apiFetch('/api/system/predictive-diagnostics'),
    refetchInterval: 15000,
  });
  
  const { data: passiveDecisions, isLoading: passiveLoading, refetch: refetchPassive } = useQuery<PassiveDecisionsData>({
    queryKey: ['/api/vts/passive-decisions'],
    queryFn: () => apiFetch('/api/vts/passive-decisions?limit=100'),
    refetchInterval: 30000,
    enabled: isPaper,
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const models = diagnosticsData?.predictiveModels || {};
  const filters = diagnosticsData?.filters || {};
  const decisions = diagnosticsData?.recentDecisions || [];
  const stats = diagnosticsData?.telemetryStats || { totalSignalsProcessed: 0, passRate: 0, avgConfidence: 0, driftWarnings: 0 };

  return (
    <div className="space-y-6">
      <Card className="bg-blue-500/10 border-blue-500/30">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-blue-300 mb-1">About Predictive Diagnostics</p>
              <p className="text-muted-foreground">
                This panel shows how the system's machine learning models are performing. <strong>Calibration Drift</strong> measures 
                how far the model's predictions have shifted from their training baseline — lower is better. <strong>Pass Rate</strong> 
                shows what percentage of trading signals pass quality filters. <strong>Decision Traceback</strong> below lets you 
                trace exactly why specific signals were approved or blocked.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Schema: <Badge variant="outline">{diagnosticsData?.schema || 'Unknown'}</Badge>
            <span className="ml-4">Last Update: {diagnosticsData?.timestamp ? formatDistanceToNow(new Date(diagnosticsData.timestamp), { addSuffix: true }) : 'Unknown'}</span>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Signals Processed</div>
            <div className="text-2xl font-bold">{stats.totalSignalsProcessed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Pass Rate</div>
            <div className="text-2xl font-bold text-green-500">{(stats.passRate * 100).toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Avg Confidence</div>
            <div className="text-2xl font-bold">{(stats.avgConfidence * 100).toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Drift Warnings</div>
            <div className={`text-2xl font-bold ${stats.driftWarnings > 0 ? 'text-orange-500' : 'text-green-500'}`}>{stats.driftWarnings}</div>
          </CardContent>
        </Card>
      </div>

      {/* B59: Placeholder data warning — Model Diagnostics and Filter Logic show hardcoded defaults, not real telemetry */}
      <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-700 p-3 text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <div>
          <span className="font-medium">Placeholder Data</span> — Model Diagnostics (accuracy, confidence, drift, weight contributions) and Filter Logic values below are default seed values, not computed from real trading telemetry. These will be wired to live pipeline data in a future batch.
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Model Diagnostics
          </CardTitle>
          <CardDescription>Calibration drift, accuracy, and weight contributions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(models).map(([modelId, model]) => (
            <div key={modelId} className="p-4 rounded-lg bg-muted/50 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">{modelId}</span>
                <div className="flex items-center gap-4">
                  <div className="text-sm">
                    <span className="text-muted-foreground">7-Day Accuracy:</span>
                    <span className="ml-2 font-mono font-bold text-green-500">{(model.accuracy7d * 100).toFixed(1)}%</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Mean Confidence:</span>
                    <span className="ml-2 font-mono">{(model.meanConfidence * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Calibration Drift</span>
                  <span className={`font-mono text-sm ${model.calibrationDrift > 1 ? 'text-orange-500' : 'text-green-500'}`}>
                    {model.calibrationDrift.toFixed(3)}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all ${getDriftGaugeColor(model.calibrationDrift)}`}
                    style={{ width: `${Math.min(model.calibrationDrift * 33.3, 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-2">Weight Contribution (%)</div>
                <div className="space-y-2">
                  {Object.entries(model.weightContribution).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-xs w-24 truncate">{WEIGHT_LABELS[key] || key}</span>
                      <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500/70"
                          style={{ width: `${value * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono w-12 text-right">{(value * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter Logic
          </CardTitle>
          <CardDescription>Current filter states with pass/fail status and reasoning</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {Object.entries(filters).map(([filterName, filter]) => (
              <div key={filterName} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                {getFilterStatusIcon(filter.status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{filterName.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <Badge variant="outline" className={`text-xs ${getFilterStatusColor(filter.status)}`}>
                      {filter.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{filter.reason}</p>
                  {filter.confidence !== undefined && (
                    <p className="text-xs text-muted-foreground">Confidence: {(filter.confidence * 100).toFixed(0)}% (threshold: {((filter.threshold || 0.65) * 100).toFixed(0)}%)</p>
                  )}
                  {filter.riskRatio !== undefined && (
                    <p className="text-xs text-muted-foreground">Risk Ratio: {filter.riskRatio.toFixed(2)}</p>
                  )}
                </div>
                <div className="group relative">
                  <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                  <div className="absolute right-0 top-6 z-50 hidden group-hover:block w-64 p-2 text-xs bg-popover border rounded-md shadow-lg">
                    {FILTER_DESCRIPTIONS[filterName] || 'No description available'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="w-5 h-5" />
            Decision Traceback
            {isPaper && (
              <Badge variant="outline" className="ml-2 text-xs bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                Passive Learning
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            {isPaper 
              ? `Passive Learning — Pre-Execution Decisions (${passiveDecisions?.decisions?.length || 0}/100)`
              : `Recent trade decisions with full decision path (${decisions.length}/100 max)`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isPaper ? (
            passiveLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (passiveDecisions?.decisions?.length || 0) === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No passive decisions recorded today</p>
                <p className="text-sm">VTS decisions will appear as signals are evaluated</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                  <p className="text-xs text-blue-300">
                    <strong>Note:</strong> These are pre-execution evaluations. No trade was placed unless marked Accepted. 
                    This does not represent live execution logic.
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-2 text-sm">
                  <Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/30">
                    Accepted: {passiveDecisions?.summary?.accepted || 0}
                  </Badge>
                  <Badge variant="outline" className="bg-red-500/20 text-red-400 border-red-500/30">
                    Rejected: {passiveDecisions?.summary?.rejected || 0}
                  </Badge>
                  {passiveDecisions?.summary?.byReason && Object.entries(passiveDecisions.summary.byReason).slice(0, 4).map(([reason, count]) => (
                    <Badge key={reason} variant="outline" className="text-xs bg-muted/50 text-muted-foreground">
                      {reason}: {count as number}
                    </Badge>
                  ))}
                </div>
                
                <ScrollArea className="h-[280px]">
                  <div className="space-y-2">
                    {passiveDecisions?.decisions?.slice(0, 50).map((decision, idx) => (
                      <Collapsible key={idx}>
                        <CollapsibleTrigger className="w-full">
                          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className={decision.outcome === 'ACCEPTED' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                                {decision.outcome}
                              </Badge>
                              <span className="font-mono font-medium text-sm">{decision.symbol}</span>
                              <Badge variant="secondary" className="text-xs">{decision.signalType}</Badge>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{(decision.regime || '').replace(/BULL_STABLE/g, 'TREND_FRIENDLY_STABLE').replace(/BEAR_VOLATILE/g, 'HIGH_VOLATILITY_UNSTABLE').replace(/LOW_VOL_CHOP/g, 'RANGE_BOUND_STABLE').replace(/HIGH_VOL_IMPULSE/g, 'IMPULSE_EXPANSION').replace(/^TRANSITION$/g, 'STRUCTURAL_TRANSITION')}</span>
                              <ChevronDown className="w-4 h-4" />
                            </div>
                          </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="mt-2 p-3 bg-muted/30 rounded-lg space-y-2 text-sm">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-muted-foreground">Strategy:</span>
                                <span className="ml-2 font-mono">{decision.strategy}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Reason:</span>
                                <span className="ml-2">{decision.reason}</span>
                              </div>
                              {decision.expectedReturn !== null && (
                                <div>
                                  <span className="text-muted-foreground">Expected ROI:</span>
                                  <span className="ml-2">{(decision.expectedReturn * 100).toFixed(2)}%</span>
                                </div>
                              )}
                              {decision.finalScore !== null && (
                                <div>
                                  <span className="text-muted-foreground">Final Score:</span>
                                  <span className="ml-2">{decision.finalScore.toFixed(3)}</span>
                                </div>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(decision.timestamp), 'PPpp')}
                            </div>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    ))}
                  </div>
                </ScrollArea>
                
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" onClick={() => refetchPassive()}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </div>
            )
          ) : decisions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No recent decisions recorded</p>
              <p className="text-sm">Decisions will appear as signals are processed</p>
            </div>
          ) : (
            <ScrollArea className="h-[300px]">
              <div className="space-y-3">
                {decisions.slice(-20).reverse().map((decision, idx) => (
                  <Collapsible key={idx}>
                    <CollapsibleTrigger className="w-full">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className={decision.decision === 'APPROVED' ? 'bg-green-500/20 text-green-400' : decision.decision === 'BLOCKED' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}>
                            {decision.decision}
                          </Badge>
                          <span className="font-mono font-medium">{decision.pair}</span>
                          <Badge variant="secondary" className="text-xs">{decision.signalType}</Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{decision.predictedRegime}</span>
                          <ChevronDown className="w-4 h-4" />
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="mt-2 p-3 bg-muted/30 rounded-lg space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">Model:</span>
                          <span className="font-mono">{decision.modelUsed}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">Trace Path:</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {decision.tracePath.map((step, stepIdx) => (
                            <div key={stepIdx} className="flex items-center">
                              <Badge variant="outline" className="text-xs">{step}</Badge>
                              {stepIdx < decision.tracePath.length - 1 && <span className="mx-1 text-muted-foreground">→</span>}
                            </div>
                          ))}
                        </div>
                        {decision.timestamp && (
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(decision.timestamp), 'PPpp')}
                          </div>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Learning System Status
          </CardTitle>
          <CardDescription>Status of all machine learning subsystems</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">ML Calibration</span>
              </div>
              <Badge variant="outline" className="text-xs bg-green-500/20 text-green-400 border-green-500/30">
                Active (Learning)
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Telemetry Aggregator</span>
              </div>
              <Badge variant="outline" className="text-xs bg-green-500/20 text-green-400 border-green-500/30">
                Active (Learning)
              </Badge>
            </div>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-help">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-gray-500/50" />
                      <span className="text-sm font-medium text-muted-foreground">Heuristic Trader</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-gray-500/20 text-gray-400 border-gray-500/30">
                      Inactive — By Design
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs" side="bottom">
                  <p className="text-xs">Designed for behavioral adaptation (UI patterns), not trade outcomes. Uses database behavioral logs which are separate from VTS simulation data.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-help">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-gray-500/50" />
                      <span className="text-sm font-medium text-muted-foreground">Signal Weight Optimizer</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-gray-500/20 text-gray-400 border-gray-500/30">
                      Inactive — By Design
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs" side="bottom">
                  <p className="text-xs">Designed for live prediction tracking. Uses database prediction outcomes which require live trading data, not VTS simulation.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-help">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-gray-500/50" />
                      <span className="text-sm font-medium text-muted-foreground">Cognitive Weight Adjuster</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-gray-500/20 text-gray-400 border-gray-500/30">
                      Inactive — By Design
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs" side="bottom">
                  <p className="text-xs">Requires user-curated learning sources from the database. VTS trades are not user-labeled and cannot drive this system.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-help">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-gray-500/50" />
                      <span className="text-sm font-medium text-muted-foreground">Adaptive Guardrails</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-gray-500/20 text-gray-400 border-gray-500/30">
                      Inactive — By Design
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs" side="bottom">
                  <p className="text-xs">Behavioral adaptation system that learns from UI actions and session patterns, not from trade outcomes or VTS data.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-help">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-blue-500/50" />
                      <span className="text-sm font-medium text-muted-foreground">QUANT Strategy Calibration</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-blue-500/20 text-blue-400 border-blue-500/30">
                      Future (Not Implemented)
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs" side="bottom">
                  <p className="text-xs">Planned separate calibration service for QUANT trades. QUANT trades lack pattern data and require different learning objectives than HYBRID trades.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AnalyticsPage() {
  const { mode } = useTradingMode();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Directive 11.4H.6E: Authenticated query with dynamic cache-bypass
  // apiFetch() includes credentials, authorization, and x-app-mode headers
  const { data: indicatorsData, isLoading: indicatorsLoading, error: indicatorsError, refetch: refetchIndicators } = useQuery<MarketIndicatorsData>({
    queryKey: ['/api/market-indicators'],
    queryFn: async () => {
      return apiFetch(`/api/market-indicators?t=${Date.now()}`);
    },
    refetchInterval: 60 * 1000, // 60 seconds per Directive 11.4H.6
    refetchOnWindowFocus: true,
    staleTime: 0, // Always treat data as stale to force refetch
  });
  
  // HF6: Log indicator errors without blocking the full page.
  // MarketOverviewSection handles missing data gracefully (returns null).
  // Other tabs (Governance, Predictive, etc.) remain accessible regardless.
  if (indicatorsError) {
    console.error('[11.4H.6E][Overview] API error:', indicatorsError);
  }
  
  // Directive 11.4H.6D Task 1B: Reactive effect to log updates when favored arrays change
  useEffect(() => {
    if (indicatorsData?.data?.favoredStrategies || indicatorsData?.data?.favoredSignalTypes) {
      console.debug('[11.4H.6D][Overview] Updated favored strategies/signals:', {
        strategies: indicatorsData.data.favoredStrategies,
        signals: indicatorsData.data.favoredSignalTypes,
      });
    }
  }, [indicatorsData?.data?.favoredStrategies, indicatorsData?.data?.favoredSignalTypes]);
  
  const { data: narrativeData, isLoading: narrativeLoading, refetch: refetchNarrative } = useQuery<NarrativeFeedData>({
    queryKey: ['/api/narrative-feed?limit=50'],
    refetchInterval: 10000,
  });
  
  const handleRefresh = () => {
    refetchIndicators();
    refetchNarrative();
  };
  
  return (
    <div className="flex flex-col h-full">
      <FrozenHeader indicators={indicatorsData} isLoading={indicatorsLoading} />
      
      <div className="flex-1 p-4 sm:p-6 space-y-6 overflow-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Analytics & Diagnostics</h1>
            <p className="text-muted-foreground">Real-time market intelligence and trading activity log</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex flex-wrap h-auto w-full gap-1 max-w-6xl">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="governance" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Governance
            </TabsTrigger>
            <TabsTrigger value="predictive" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Predictive
            </TabsTrigger>
            <TabsTrigger value="mapping-drift" className="flex items-center gap-2">
              <GitBranch className="w-4 h-4" />
              Mapping Drift
            </TabsTrigger>
            <TabsTrigger value="drift" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Drift Dashboard
            </TabsTrigger>
            <TabsTrigger value="calscore" className="flex items-center gap-2">
              <Gauge className="w-4 h-4" />
              xStock Calibration
            </TabsTrigger>
            <TabsTrigger value="top-batch" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              Top Pairs
            </TabsTrigger>
            <TabsTrigger value="activities" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Events
            </TabsTrigger>
            <TabsTrigger value="benchmark" className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              Benchmark
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* B-5 AMR: per-class weather panel (Kyle 2026-06-11 — visible home
                for the AMR read; descriptions templated from live DB dials). */}
            <AmrWeatherSection />
            <MarketOverviewSection indicators={indicatorsData} error={indicatorsError} onRetry={refetchIndicators} />
          </TabsContent>

          <TabsContent value="governance" className="mt-6">
            <GovernanceSection />
          </TabsContent>

          <TabsContent value="predictive" className="mt-6">
            <PredictiveDiagnosticsSection />
          </TabsContent>
          
          <TabsContent value="mapping-drift" className="mt-6">
            <MappingDriftSection />
          </TabsContent>

          <TabsContent value="drift" className="mt-6">
            <div className="space-y-6">
              <DriftDashboardSection />
              {/* BATCH_82 (2026-05-14): assetClass='crypto_spot' explicit. Drift tab is the
                  crypto-side rendering surface; xstock-side renders in xstocks-tab.tsx. */}
              <FactorCalibrationSection assetClass="crypto_spot" />
              <AblationComparisonSection />
              <ExitStrategyAblationSection assetClass="crypto_spot" />
              <PassiveArchiveSection />
              <DataArchiveSection />
            </div>
          </TabsContent>

          <TabsContent value="calscore" className="mt-6">
            <CalibrationScoreboardSection assetClass="xstock_spot" />
          </TabsContent>
          
          <TabsContent value="top-batch" className="mt-6">
            <TopBatch />
          </TabsContent>
          
          <TabsContent value="activities" className="mt-6">
            <TradingActivitiesSection feedData={narrativeData} isLoading={narrativeLoading} />
          </TabsContent>
          
          <TabsContent value="benchmark" className="mt-6">
            <BenchmarkList />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
