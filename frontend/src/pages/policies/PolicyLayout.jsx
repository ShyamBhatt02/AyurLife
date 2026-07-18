import Container from '../../components/common/Container';

export default function PolicyLayout({ title, updatedAt, children }) {
  return (
    <Container className="max-w-3xl py-14">
      <h1 className="mb-1 font-serif text-3xl font-bold text-herb-900">{title}</h1>
      <p className="mb-8 text-sm text-herb-400">Last updated: {updatedAt}</p>
      <div className="space-y-4 text-herb-700 [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-herb-900">
        {children}
      </div>
      <p className="mt-10 rounded-xl bg-turmeric-50 p-4 text-sm text-turmeric-700">
        This page is a template and does not constitute legal advice. Please have it reviewed by a qualified
        lawyer before relying on it for a live production business.
      </p>
    </Container>
  );
}
