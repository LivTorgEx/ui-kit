import { useEffect, useState } from "react";
import { Text } from "../../components/Text/Text";
import type { MascotStats } from "../engine/types";
import { useMascotRuntime } from "../useMascotRuntime";

/** The readout refreshes twice a second, ms. */
const REFRESH_MS = 500;

/** The runtime's stats, read again every `REFRESH_MS`. */
function useDemoStats(): MascotStats {
  const runtime = useMascotRuntime();
  const [stats, setStats] = useState(runtime.getStats);
  useEffect(() => {
    const timer = setInterval(() => setStats(runtime.getStats()), REFRESH_MS);
    return () => clearInterval(timer);
  }, [runtime]);
  return stats;
}

function ms(value: number | null): string {
  return value === null ? "n/a" : `${value.toFixed(2)} ms`;
}

/** Frame cadence and mascot CPU time (average and p95), refreshed twice a second. */
export function DemoFrameReadout() {
  const stats = useDemoStats();
  const fps = stats.frameMs > 0 ? 1000 / stats.frameMs : 0;
  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-1"
      data-testid="mascot-frame-readout"
      data-renderer={stats.renderer}
      data-frame-ms={stats.frameMs.toFixed(2)}
      data-frame-p95-ms={stats.frameP95Ms.toFixed(2)}
      data-cpu-ms={stats.cpuMs.toFixed(3)}
      data-cpu-p95-ms={stats.cpuP95Ms.toFixed(3)}
      data-gpu-ms={stats.gpuMs === null ? "" : stats.gpuMs.toFixed(3)}
      data-reduced-motion={stats.reducedMotion ? "true" : "false"}
      data-context-lost={stats.contextLost ? "true" : "false"}
      data-throttled={stats.throttled ? "true" : "false"}
      data-paused={stats.paused ? "true" : "false"}
      data-control-scans={stats.controlScans}
    >
      <Text as="span" variant="caption" tone="muted">
        renderer {stats.renderer}
        {stats.contextLost ? " · context lost" : ""}
        {stats.reducedMotion ? " · reduced motion" : ""}
        {stats.throttled ? " · throttled" : ""}
      </Text>
      <Text as="span" variant="metric" tone="muted">
        frame {ms(stats.frameMs)} · p95 {ms(stats.frameP95Ms)} ({fps.toFixed(0)} fps)
      </Text>
      <Text as="span" variant="metric" tone="muted">
        cpu {ms(stats.cpuMs)} · p95 {ms(stats.cpuP95Ms)}
      </Text>
      <Text as="span" variant="metric" tone="muted">
        gpu {ms(stats.gpuMs)} · {(stats.pixels / 1e6).toFixed(2)} MP
        {stats.drawCalls === null ? "" : ` · ${stats.drawCalls} draws`}
      </Text>
    </div>
  );
}
