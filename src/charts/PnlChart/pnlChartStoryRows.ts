import type { PnlChartBucket } from "./pnlChartTypes";

const HOUR_MS = 3_600_000;

/** The last whole hour when the stories load; generated rows end there. */
const END_HOUR = Math.floor(Date.now() / HOUR_MS) * HOUR_MS;

/** A fixed pseudo-random sequence in [-1, 1): the same values on every load. */
function sequence(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 2 ** 31 - 1;
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export type StoryRowsOptions = {
  /** Number of buckets, one per `stepHours`, ending at the current hour. */
  count: number;
  seed: number;
  /** Mean PnL change of the first bucket. */
  drift: number;
  /** Mean PnL change of the last bucket; the mean moves linearly in between. Default `drift`. */
  driftEnd?: number;
  /** Largest deviation of a bucket's change from its mean. */
  spread: number;
  /** Hours between buckets. Default 1. */
  stepHours?: number;
  /** Adds funding fees. */
  withFunding?: boolean;
  /** Splits the PnL into long and short PnL. */
  withSides?: boolean;
};

/** Deterministic PnL change buckets for the stories (sample data, not real trading). */
export function storyRows({
  count,
  seed,
  drift,
  driftEnd = drift,
  spread,
  stepHours = 1,
  withFunding = false,
  withSides = false,
}: StoryRowsOptions): PnlChartBucket[] {
  const next = sequence(seed);
  return Array.from({ length: count }, (_, index) => {
    const mean = count > 1 ? drift + ((driftEnd - drift) * index) / (count - 1) : drift;
    const pnl = round2(mean + spread * next());
    const swing = round2(Math.abs(spread * next()) / 2);
    const longShare = (next() + 1) / 2;
    return {
      time: END_HOUR - (count - 1 - index) * stepHours * HOUR_MS,
      pnl,
      min_pnl: round2(Math.min(0, pnl) - swing),
      max_pnl: round2(Math.max(0, pnl) + swing),
      fee: round2(0.02 + 0.03 * Math.abs(next())),
      funding_fee: withFunding ? round2(0.01 * next()) : 0,
      volume: round2(400 + 300 * Math.abs(next())),
      long_pnl: withSides ? round2(pnl * longShare) : 0,
      short_pnl: withSides ? round2(pnl - round2(pnl * longShare)) : 0,
    };
  });
}

/** Buckets with only a time and a PnL change, as on the leader and dashboard pages. */
export function storyPnlOnlyRows(options: StoryRowsOptions): PnlChartBucket[] {
  return storyRows(options).map(({ time, pnl }) => ({ time, pnl }));
}

export type StoryWaveRowsOptions = {
  /** Number of hourly buckets, ending at the current hour. */
  count: number;
  seed: number;
  /** Height of the cumulative PnL wave above and below zero. */
  amplitude: number;
  /** Full waves over the buckets; each one crosses zero twice. */
  cycles: number;
  /** Largest noise added to a bucket's change. */
  spread: number;
};

/** PnL-only buckets whose cumulative PnL swings around zero, crossing it `2 * cycles` times. */
export function storyWaveRows({
  count,
  seed,
  amplitude,
  cycles,
  spread,
}: StoryWaveRowsOptions): PnlChartBucket[] {
  const next = sequence(seed);
  const wave = (index: number) =>
    amplitude * Math.sin((2 * Math.PI * cycles * (index + 1)) / count);
  return Array.from({ length: count }, (_, index) => ({
    time: END_HOUR - (count - 1 - index) * HOUR_MS,
    pnl: round2(wave(index) - (index > 0 ? wave(index - 1) : 0) + spread * next()),
  }));
}

/** PnL-only buckets that change nothing: a flat line at zero. */
export function storyFlatRows(count: number): PnlChartBucket[] {
  return Array.from({ length: count }, (_, index) => ({
    time: END_HOUR - (count - 1 - index) * HOUR_MS,
    pnl: 0,
  }));
}
