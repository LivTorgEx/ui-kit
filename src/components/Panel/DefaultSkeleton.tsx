export function DefaultSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-4 w-1/3 animate-pulse bg-gray-800 rounded" />
      <div className="h-3 w-2/3 animate-pulse bg-gray-800 rounded" />
      <div className="h-3 w-1/2 animate-pulse bg-gray-800 rounded" />
    </div>
  );
}
