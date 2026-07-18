import { useParams, Link } from 'react-router-dom';
import Container from '../components/common/Container';
import ProductCard from '../components/product/ProductCard';
import { ProductCardSkeleton } from '../components/common/Loader';
import ImageWithFallback from '../components/common/ImageWithFallback';
import Loader from '../components/common/Loader';
import { useGetCategoryQuery } from '../features/catalog/catalogApi';
import { useGetProductsQuery } from '../features/catalog/catalogApi';

export default function CategoryPage() {
  const { slug } = useParams();
  const { data: categoryResp, isLoading: categoryLoading } = useGetCategoryQuery(slug);
  const { data, isLoading } = useGetProductsQuery({ category: slug, per_page: 24 });

  const category = categoryResp?.data;
  const items = data?.data?.items || [];

  if (categoryLoading) {
    return <Loader className="py-32" />;
  }

  if (!category) {
    return (
      <Container className="py-20 text-center">
        <p className="text-herb-600">Category not found.</p>
        <Link to="/shop" className="mt-4 inline-block text-herb-700 underline">Browse all products</Link>
      </Container>
    );
  }

  return (
    <div>
      <div className="relative h-48 overflow-hidden bg-herb-100 md:h-64">
        <ImageWithFallback src={category.image} alt={category.name} loading="eager" className="h-full w-full object-cover" />
        <div className="absolute inset-0 flex items-center bg-gradient-to-r from-herb-900/80 via-herb-900/40 to-transparent">
          <Container>
            <h1 className="font-serif text-3xl font-bold text-white md:text-4xl">{category.name}</h1>
          </Container>
        </div>
      </div>

      <Container className="py-10">
        <nav className="mb-4 text-sm text-herb-500">
          <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span className="text-herb-800">{category.name}</span>
        </nav>
        {category.description && <p className="mb-8 max-w-2xl text-herb-600">{category.description}</p>}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>

        {!isLoading && items.length === 0 && (
          <p className="py-12 text-center text-herb-500">No products in this category yet.</p>
        )}
      </Container>
    </div>
  );
}
