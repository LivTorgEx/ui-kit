import { SkeletonBase } from "./SkeletonBase";

/** Square corners by design (first release): no `rounded-*` on the item. */
export function SkeletonWorkerItem() {
  return (
    <div className="bg-gray-900 p-4 border border-gray-800 flex items-center justify-between">
      <div className="space-y-2 flex-1 mr-4">
        <SkeletonBase className="h-4 w-1/3" />
        <SkeletonBase className="h-3 w-2/3" />
      </div>
      <div className="flex items-center gap-3">
        <SkeletonBase className="h-5 w-14 rounded-full" />
        <SkeletonBase className="h-7 w-14 rounded-lg" />
      </div>
    </div>
  );
}
