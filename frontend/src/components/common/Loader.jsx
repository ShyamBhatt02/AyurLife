export default function Loader({ className = '' }) {
  return (
    <div className={`flex items-center justify-center py-16 ${className}`}>
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-herb-200 border-t-herb-600" />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-herb-100 bg-white p-3">
      <div className="skeleton mb-3 aspect-square w-full rounded-xl" />
      <div className="skeleton mb-2 h-4 w-3/4 rounded" />
      <div className="skeleton h-4 w-1/2 rounded" />
    </div>
  );
}
