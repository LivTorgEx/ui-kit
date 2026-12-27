import { SkeletonBase } from "./SkeletonBase";

/** Square corners by design (first release): no `rounded-*` on the card. */
export function SkeletonCard({ lines = 2 }: { lines?: number }) {
  return (
    <div className="bg-gray-900 p-5 border border-gray-800 space-y-3">
      <SkeletonBase className="h-4 w-1/3" />
      <SkeletonBase className="h-7 w-2/3" />
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <SkeletonBase key={i} className="h-3 w-1/2" />
      ))}
    </div>
  );
}
