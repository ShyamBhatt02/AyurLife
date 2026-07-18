import { Link } from 'react-router-dom';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { useGetBlogsQuery } from '../features/catalog/catalogApi';
import { formatDate } from '../utils/format';

export default function Blog() {
  const { data, isLoading } = useGetBlogsQuery({ per_page: 9 });

  if (isLoading) return <Loader className="py-32" />;

  const posts = data?.data?.items || [];

  return (
    <Container className="py-14">
      <h1 className="mb-2 font-serif text-3xl font-bold text-herb-900">AyurLife Blog</h1>
      <p className="mb-10 max-w-xl text-herb-600">Wellness tips, Ayurvedic wisdom, and everything in between.</p>

      <div className="grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.id} to={`/blog/${post.slug}`} className="group overflow-hidden rounded-2xl border border-herb-100 bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className="aspect-video overflow-hidden bg-herb-100">
              <ImageWithFallback
                src={post.featured_image}
                alt={post.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <p className="mb-1 text-xs font-semibold uppercase text-turmeric-600">{post.category}</p>
              <p className="mb-2 line-clamp-2 font-semibold text-herb-900 group-hover:text-herb-700">{post.title}</p>
              <p className="mb-2 line-clamp-2 text-sm text-herb-500">{post.excerpt}</p>
              <p className="text-xs text-herb-400">{formatDate(post.published_at)}</p>
            </div>
          </Link>
        ))}
      </div>

      {posts.length === 0 && <p className="text-herb-500">No blog posts published yet.</p>}
    </Container>
  );
}
