import { toast } from 'react-toastify';
import { FaCheck, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import { useGetContactMessagesQuery, useMarkMessageRepliedMutation, useDeleteMessageMutation } from '../features/misc/miscApi';

export default function ContactMessages() {
  const { data, isLoading } = useGetContactMessagesQuery({ per_page: 50 });
  const [markReplied] = useMarkMessageRepliedMutation();
  const [deleteMessage] = useDeleteMessageMutation();

  const messages = data?.data?.data || [];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Contact Messages</h1>
      {isLoading ? <Loader /> : (
        <Table columns={['Name', 'Email', 'Subject', 'Message', 'Status', 'Actions']}>
          {messages.map((m) => (
            <tr key={m.id}>
              <td className="px-4 py-3 text-herb-900">{m.name}</td>
              <td className="px-4 py-3 text-herb-500">{m.email}</td>
              <td className="px-4 py-3 text-herb-500">{m.subject}</td>
              <td className="px-4 py-3 max-w-xs truncate text-herb-500">{m.message}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${m.status === 'replied' ? 'bg-herb-100 text-herb-700' : m.status === 'new' ? 'bg-turmeric-100 text-turmeric-700' : 'bg-gray-100 text-gray-600'}`}>{m.status}</span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  {m.status !== 'replied' && (
                    <button onClick={async () => { await markReplied(m.id); toast.success('Marked as replied.'); }} className="text-herb-600 hover:text-herb-800"><FaCheck /></button>
                  )}
                  <button onClick={async () => { if (confirm('Delete this message?')) { await deleteMessage(m.id); toast.success('Message deleted.'); } }} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
