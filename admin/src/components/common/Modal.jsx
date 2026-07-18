import { FaTimes } from 'react-icons/fa';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className={`max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl bg-white p-6`}>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-semibold text-herb-900">{title}</p>
          <button onClick={onClose} className="text-herb-400 hover:text-herb-700"><FaTimes /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
