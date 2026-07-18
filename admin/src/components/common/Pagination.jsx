export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.last_page <= 1) return null;

  return (
    <div className="mt-4 flex justify-center gap-2">
      {Array.from({ length: pagination.last_page }).map((_, i) => (
        <button
          key={i}
          onClick={() => onPageChange(i + 1)}
          className={`h-8 w-8 rounded-lg text-sm font-medium ${pagination.current_page === i + 1 ? 'bg-herb-600 text-white' : 'bg-herb-50 text-herb-700 hover:bg-herb-100'}`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
