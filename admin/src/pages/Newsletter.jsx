import { toast } from 'react-toastify';
import { FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import { useGetNewsletterSubscribersQuery, useDeleteSubscriberMutation } from '../features/misc/miscApi';

export default function Newsletter() {
  const { data, isLoading } = useGetNewsletterSubscribersQuery({ per_page: 50 });
  const [deleteSubscriber] = useDeleteSubscriberMutation();

  const subscribers = data?.data?.data || [];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Newsletter Subscribers</h1>
      {isLoading ? <Loader /> : (
        <Table columns={['Email', 'Status', 'Subscribed On', 'Actions']}>
          {subscribers.map((s) => (
            <tr key={s.id}>
              <td className="px-4 py-3 text-herb-900">{s.email}</td>
              <td className="px-4 py-3 capitalize text-herb-500">{s.status}</td>
              <td className="px-4 py-3 text-herb-500">{new Date(s.created_at).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <button onClick={async () => { await deleteSubscriber(s.id); toast.success('Subscriber removed.'); }} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
