import { SkeletonBase } from "./SkeletonBase";

export function SkeletonRow({ cols = 4 }: { cols?: number }) {
  return (
    <tr className="border-b border-gray-800/50">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <SkeletonBase className="h-3 w-full" />
        </td>
      ))}
    </tr>
  );
}
