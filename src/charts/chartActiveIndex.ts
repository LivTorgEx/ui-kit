/**
 * The data point under the tooltip. recharts 3 gives the tooltip `activeIndex` as the data index
 * in a string (`"3"`), or `null` / `undefined` when nothing is active.
 */
export function pointAt<Point>(
  points: readonly Point[],
  activeIndex: string | null | undefined,
): Point | undefined {
  if (activeIndex === null || activeIndex === undefined || activeIndex === "") return undefined;
  const index = Number(activeIndex);
  if (!Number.isInteger(index) || index < 0 || index >= points.length) return undefined;
  return points[index];
}
