export default function Table({ columns, children }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-herb-100 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-herb-50 text-herb-600">
          <tr>
            {columns.map((col) => (
              <th key={col} className="whitespace-nowrap px-4 py-3 font-semibold">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-herb-50">{children}</tbody>
      </table>
    </div>
  );
}
