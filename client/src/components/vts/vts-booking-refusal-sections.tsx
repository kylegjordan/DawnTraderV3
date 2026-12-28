/**
 * `B-VTS-BOOKING-REFUSAL-VISIBILITY` (#1130) P6 — the Booking refusals and Twin outcomes sections of the Filter
 * Diagnostics tab.
 *
 * Both sit OUTSIDE the Setup Nulls table and its Section Total (`groupDefs`): a booking refusal is a post-signal
 * rejection (the strategy fired), so counting it inside the Setup Nulls total would push that total past 100%.
 * The two answer `#596` together and never alone: a booking refusal stops the whole trade before any twin exists; a
 * twin outcome is one leg of a trade that opened.
 *
 * Paper and live receive the same endpoint payload as the VTS tab (all six tabs fetch one endpoint per class), so the
 * VTS counts are PRESENT in `data` there and are withheld ON PURPOSE: the active path's booking refusals are not counted
 * yet (row 8a, `#1083`), and the twin exists only on the VTS. Kyle's binding clause: the same tracked metrics on every
 * tab — so the sections render with an explicit state, never a 0 or a `--`.
 */
import React from 'react';
import type { FilterDiagnosticsData } from './vts-shared';
import { DiagTableCard } from './vts-filter-diagnostics-panel';
import type { VtsBookingVisibilityWindow } from '@shared/vts-booking-visibility';

export const BOOKING_REFUSALS_NOT_INSTRUMENTED = 'NOT INSTRUMENTED — not counted on this path yet, row 8a (#1083)';
export const TWIN_OUTCOMES_NOT_APPLICABLE = 'not applicable: the twin exists only on the VTS';

const fmt = (n: number) => n.toLocaleString();
const pct = (n: number, d: number) => (d > 0 ? `${((n / d) * 100).toFixed(1)}%` : '—');

export function windowLabel(w: VtsBookingVisibilityWindow | undefined): string {
  return w === 'since_process_start' ? 'since process start (resets on restart)' : 'rolling 24 h';
}

function denominatorNote(assetClass: 'crypto_spot' | 'xstock_spot'): string {
  return assetClass === 'xstock_spot'
    ? 'Share of the lane\u2019s post-signal rejections (five refusal sites, two of them booking).'
    : 'Share of the lane\u2019s post-signal rejections (the twelve post-signal reasons: EV gate, capacity, and the six booking refusals).';
}

const TWIN_ORDER = (k: string): number =>
  k === 'attempted' ? 0 : k === 'opened' ? 1 : k === 'disabled' ? 2 : k.startsWith('skip:') ? 3 : k.startsWith('failed:') ? 4 : 5;

export function BookingRefusalAndTwinSections({ data, modeTail, assetClass = 'crypto_spot' }: {
  data: FilterDiagnosticsData | null | undefined;
  modeTail: 'paper' | 'live' | null;
  assetClass?: 'crypto_spot' | 'xstock_spot';
}) {
  if (modeTail) {
    // Paper / live: the VTS counts ARE in `data` and are deliberately not shown — they are not this path's numbers.
    return (
      <>
        <DiagTableCard theme="rolling" title="Booking refusals" subtitle={`${modeTail === 'paper' ? 'Paper' : 'Live'}`} testId="fd-booking-refusals">
          <div className="p-3 text-sm text-muted-foreground" data-testid="fd-booking-refusals-state">{BOOKING_REFUSALS_NOT_INSTRUMENTED}</div>
        </DiagTableCard>
        <DiagTableCard theme="rolling" title="Twin outcomes" subtitle={`${modeTail === 'paper' ? 'Paper' : 'Live'}`} testId="fd-twin-outcomes">
          <div className="p-3 text-sm text-muted-foreground" data-testid="fd-twin-outcomes-state">{TWIN_OUTCOMES_NOT_APPLICABLE}</div>
        </DiagTableCard>
      </>
    );
  }

  const br = data?.bookingRefusals;
  const tw = data?.twinOutcomes;
  const brWin = windowLabel(br?.window);
  const twWin = windowLabel(tw?.window);
  const brKeys = Array.from(new Set([...Object.keys(br?.windowed?.byReason ?? {}), ...Object.keys(br?.lastCycle?.byReason ?? {})]))
    .sort((a, b) => (br?.windowed?.byReason?.[b] ?? 0) - (br?.windowed?.byReason?.[a] ?? 0) || a.localeCompare(b));
  const twKeys = Array.from(new Set([...Object.keys(tw?.windowed ?? {}), ...Object.keys(tw?.lastCycle ?? {})]))
    .sort((a, b) => TWIN_ORDER(a) - TWIN_ORDER(b) || a.localeCompare(b));
  const twAttempted = tw?.windowed?.attempted ?? 0;
  const twTerminal = Object.entries(tw?.windowed ?? {}).reduce((s, [k, v]) => (k === 'attempted' ? s : s + v), 0);

  return (
    <>
      <DiagTableCard theme="rolling" title="Booking refusals" subtitle={`VTS — a signal fired, then the booking was refused · ${brWin}`} testId="fd-booking-refusals">
        {!br ? (
          <div className="p-3 text-sm text-muted-foreground" data-testid="fd-booking-refusals-state">No VTS cycle recorded yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-2 font-medium">Reason</th>
                <th className="text-right p-2 font-medium">Last cycle</th>
                <th className="text-right p-2 font-medium">{brWin}</th>
              </tr>
            </thead>
            <tbody>
              {brKeys.length === 0 && (
                <tr className="border-b"><td className="p-2 text-muted-foreground" colSpan={3}>None recorded in this window.</td></tr>
              )}
              {brKeys.map((k) => (
                <tr key={k} className="border-b hover:bg-muted/30" data-testid={`fd-booking-refusal-${k}`}>
                  <td className="p-2">{br.labels?.[k] ?? k}</td>
                  <td className="p-2 text-right">{fmt(br.lastCycle?.byReason?.[k] ?? 0)}</td>
                  <td className="p-2 text-right">{fmt(br.windowed?.byReason?.[k] ?? 0)}</td>
                </tr>
              ))}
              <tr className="border-b bg-muted/30 font-semibold">
                <td className="p-2">Total booking refusals</td>
                <td className="p-2 text-right" data-testid="fd-booking-refusals-total-last">{fmt(br.lastCycle?.total ?? 0)}</td>
                <td className="p-2 text-right" data-testid="fd-booking-refusals-total">{fmt(br.windowed?.total ?? 0)}</td>
              </tr>
              <tr className="border-b">
                <td className="p-2 text-xs text-muted-foreground">Post-signal rejections (the denominator)</td>
                <td className="p-2 text-right text-xs">{fmt(br.lastCycle?.denominator ?? 0)}</td>
                <td className="p-2 text-right text-xs">{fmt(br.windowed?.denominator ?? 0)}</td>
              </tr>
              <tr>
                <td className="p-2 text-xs text-muted-foreground">Share of post-signal rejections</td>
                <td className="p-2 text-right text-xs">{pct(br.lastCycle?.total ?? 0, br.lastCycle?.denominator ?? 0)}</td>
                <td className="p-2 text-right text-xs">{pct(br.windowed?.total ?? 0, br.windowed?.denominator ?? 0)}</td>
              </tr>
            </tbody>
          </table>
        )}
        <div className="p-2 text-[11px] text-muted-foreground border-t">
          {denominatorNote(assetClass)} Read with Twin outcomes below: together they answer #596 — a booking refusal stops the whole trade, a twin outcome is one leg of a trade that opened.
        </div>
      </DiagTableCard>

      <DiagTableCard theme="rolling" title="Twin outcomes" subtitle={`VTS — what happened to each twin attempt · ${twWin}`} testId="fd-twin-outcomes">
        {!tw ? (
          <div className="p-3 text-sm text-muted-foreground" data-testid="fd-twin-outcomes-state">No VTS cycle recorded yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-2 font-medium">Outcome</th>
                <th className="text-right p-2 font-medium">Last cycle</th>
                <th className="text-right p-2 font-medium">{twWin}</th>
                <th className="text-right p-2 font-medium">Share of attempts</th>
              </tr>
            </thead>
            <tbody>
              {twKeys.length === 0 && (
                <tr className="border-b"><td className="p-2 text-muted-foreground" colSpan={4}>None recorded in this window.</td></tr>
              )}
              {twKeys.map((k) => (
                <tr key={k} className={`border-b hover:bg-muted/30 ${k === 'attempted' ? 'font-semibold' : ''}`} data-testid={`fd-twin-outcome-${k}`}>
                  <td className={`p-2 ${k === 'attempted' ? '' : 'pl-6'}`}>{tw.labels?.[k] ?? k}</td>
                  <td className="p-2 text-right">{fmt(tw.lastCycle?.[k] ?? 0)}</td>
                  <td className="p-2 text-right">{fmt(tw.windowed?.[k] ?? 0)}</td>
                  <td className="p-2 text-right text-xs">{k === 'attempted' ? '' : pct(tw.windowed?.[k] ?? 0, twAttempted)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tw && twAttempted !== twTerminal && (
          <div className="p-2 text-[11px] text-amber-600 border-t" data-testid="fd-twin-outcomes-mismatch">
            The outcomes ({fmt(twTerminal)}) do not add up to the attempts ({fmt(twAttempted)}) in this window. Snapshots from before this count existed can cause a small gap right after a deploy.
          </div>
        )}
      </DiagTableCard>
    </>
  );
}
