import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaCheck, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import { useGetReviewsQuery, useApproveReviewMutation, useDeleteReviewMutation } from '../features/misc/miscApi';

export default function Reviews() {
  const [status, setStatus] = useState('');
  const { data, isLoading } = useGetReviewsQuery({ status: status || undefined, per_page: 20 });
  const [approveReview] = useApproveReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();

  const items = data?.data?.items || [];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Reviews</h1>

      <select value={status} onChange={(e) => setStatus(e.target.value)} className="mb-4 rounded-lg border border-herb-200 px-3 py-2 text-sm">
        <option value="">All Reviews</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
      </select>

      {isLoading ? <Loader /> : (
        <Table columns={['User', 'Rating', 'Title', 'Comment', 'Status', 'Actions']}>
          {items.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 text-herb-700">{r.user_name}</td>
              <td className="px-4 py-3 text-herb-700">{r.rating} ★</td>
              <td className="px-4 py-3 text-herb-700">{r.title}</td>
              <td className="px-4 py-3 max-w-xs truncate text-herb-500">{r.comment}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${r.is_approved ? 'bg-herb-100 text-herb-700' : 'bg-turmeric-100 text-turmeric-700'}`}>
                  {r.is_approved ? 'Approved' : 'Pending'}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  {!r.is_approved && (
                    <button onClick={async () => { await approveReview(r.id); toast.success('Review approved.'); }} className="text-herb-600 hover:text-herb-800"><FaCheck /></button>
                  )}
                  <button onClick={async () => { if (confirm('Delete this review?')) { await deleteReview(r.id); toast.success('Review deleted.'); } }} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
