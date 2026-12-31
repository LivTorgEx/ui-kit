const WINDOW = 240;

/** Rolling frame interval and mascot CPU time: averages plus 95th percentiles, no allocations. */
export class FrameStats {
  frameMs = 0;
  cpuMs = 0;
  private readonly frames = new Float64Array(WINDOW);
  private readonly cpu = new Float64Array(WINDOW);
  private readonly scratch = new Float64Array(WINDOW);
  private frameCount = 0;
  private frameIndex = 0;
  private cpuCount = 0;
  private cpuIndex = 0;

  /** Interval between two animation frames (the page's cadence), ms. */
  recordFrame(ms: number): void {
    this.frameMs = this.frameMs === 0 ? ms : this.frameMs * 0.92 + ms * 0.08;
    this.frames[this.frameIndex] = ms;
    this.frameIndex = (this.frameIndex + 1) % WINDOW;
    if (this.frameCount < WINDOW) this.frameCount += 1;
  }

  /** Main-thread time the mascot spent in one rendered frame, ms. */
  recordCpu(ms: number): void {
    this.cpuMs = this.cpuMs === 0 ? ms : this.cpuMs * 0.92 + ms * 0.08;
    this.cpu[this.cpuIndex] = ms;
    this.cpuIndex = (this.cpuIndex + 1) % WINDOW;
    if (this.cpuCount < WINDOW) this.cpuCount += 1;
  }

  frameP95(): number {
    return this.percentile(this.frames, this.frameCount, 0.95);
  }

  cpuP95(): number {
    return this.percentile(this.cpu, this.cpuCount, 0.95);
  }

  reset(): void {
    this.frameMs = 0;
    this.cpuMs = 0;
    this.frameCount = 0;
    this.frameIndex = 0;
    this.cpuCount = 0;
    this.cpuIndex = 0;
  }

  private percentile(source: Float64Array, count: number, q: number): number {
    if (count === 0) return 0;
    const view = this.scratch.subarray(0, count);
    view.set(source.subarray(0, count));
    view.sort();
    return view[Math.min(count - 1, Math.floor(q * (count - 1) + 0.5))];
  }
}
