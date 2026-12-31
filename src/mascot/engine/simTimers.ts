/** How a wait ended. */
export type MascotWaitStatus = "done" | "timeout" | "interrupted";

interface Waiter {
  /** Task id that owns the wait; 0 is never cancelled by command interruptions. */
  owner: number;
  until: number;
  predicate: (() => boolean) | null;
  resolve: (status: MascotWaitStatus) => void;
}

/**
 * Waits in simulated time. `tick` runs after every fixed step, so a wait never ends between
 * two physics states, and a hidden tab (no steps) pauses every wait.
 */
export class SimTimers {
  time = 0;
  private readonly waiters: Waiter[] = [];

  wait(owner: number, seconds: number): Promise<MascotWaitStatus> {
    return new Promise((resolve) => {
      this.waiters.push({
        owner,
        until: this.time + Math.max(0, seconds),
        predicate: null,
        resolve,
      });
    });
  }

  /** Resolves `done` on the first step where `predicate` holds, `timeout` after `seconds`. */
  until(owner: number, predicate: () => boolean, seconds: number): Promise<MascotWaitStatus> {
    if (predicate()) return Promise.resolve("done");
    return new Promise((resolve) => {
      this.waiters.push({ owner, until: this.time + Math.max(0, seconds), predicate, resolve });
    });
  }

  tick(time: number): void {
    this.time = time;
    const list = this.waiters;
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const waiter = list[i];
      let status: MascotWaitStatus | null = null;
      if (waiter.predicate !== null && waiter.predicate()) status = "done";
      else if (time >= waiter.until) status = waiter.predicate === null ? "done" : "timeout";
      if (status === null) continue;
      const last = list.pop();
      if (last !== undefined && i < list.length) list[i] = last;
      waiter.resolve(status);
    }
  }

  /** Ends every wait of `owner` as interrupted. */
  cancelOwner(owner: number): void {
    const list = this.waiters;
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const waiter = list[i];
      if (waiter.owner !== owner) continue;
      const last = list.pop();
      if (last !== undefined && i < list.length) list[i] = last;
      waiter.resolve("interrupted");
    }
  }

  cancelAll(): void {
    const list = this.waiters.splice(0);
    for (const waiter of list) waiter.resolve("interrupted");
  }

  get size(): number {
    return this.waiters.length;
  }
}
