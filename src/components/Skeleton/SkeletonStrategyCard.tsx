import { SkeletonBase } from "./SkeletonBase";

/** Square corners by design (first release): no `rounded-*` on the card. */
export function SkeletonStrategyCard() {
  return (
    <div className="bg-gray-900 p-5 border border-gray-800 space-y-3">
      <div className="flex justify-between">
        <SkeletonBase className="h-4 w-1/2" />
        <SkeletonBase className="h-5 w-16 rounded-full" />
      </div>
      <SkeletonBase className="h-3 w-full" />
      <SkeletonBase className="h-3 w-3/4" />
      <SkeletonBase className="h-9 w-full mt-2" />
    </div>
  );
}
