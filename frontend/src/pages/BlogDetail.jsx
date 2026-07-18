import { useParams, Link } from 'react-router-dom';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { useGetBlogQuery } from '../features/catalog/catalogApi';
import { formatDate } from '../utils/format';

export default function BlogDetail() {
  const { slug } = useParams();
  const { data, isLoading } = useGetBlogQuery(slug);

  if (isLoading) return <Loader className="py-32" />;

  const post = data?.data;
  if (!post) {
    return (
      <Container className="py-24 text-center">
        <p className="text-herb-600">Blog post not found.</p>
        <Link to="/blog" className="mt-4 inline-block text-herb-700 underline">Back to Blog</Link>
      </Container>
    );
  }

  return (
    <Container className="max-w-3xl py-14">
      <nav className="mb-4 text-sm text-herb-500">
        <Link to="/blog">Blog</Link> / <span className="text-herb-800">{post.title}</span>
      </nav>
      <p className="mb-2 text-xs font-semibold uppercase text-turmeric-600">{post.category}</p>
      <h1 className="mb-2 font-serif text-3xl font-bold text-herb-900">{post.title}</h1>
      <p className="mb-8 text-sm text-herb-400">{post.author && `By ${post.author} · `}{formatDate(post.published_at)}</p>
      <div className="mb-8 aspect-video overflow-hidden rounded-2xl bg-herb-100">
        <ImageWithFallback src={post.featured_image} alt={post.title} loading="eager" className="h-full w-full object-cover" />
      </div>
      <div className="whitespace-pre-line text-herb-700 leading-relaxed">{post.content}</div>
      {post.tags?.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-herb-50 px-3 py-1 text-xs text-herb-600">{tag}</span>
          ))}
        </div>
      )}
    </Container>
  );
}
