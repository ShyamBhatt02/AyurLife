export default function Loader({ className = '' }) {
  return (
    <div className={`flex items-center justify-center py-16 ${className}`}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-herb-200 border-t-herb-600" />
    </div>
  );
}
