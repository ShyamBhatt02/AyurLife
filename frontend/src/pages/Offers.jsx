import Container from '../components/common/Container';
import ProductCard from '../components/product/ProductCard';
import { ProductCardSkeleton } from '../components/common/Loader';
import { useGetProductsQuery } from '../features/catalog/catalogApi';

export default function Offers() {
  const { data, isLoading } = useGetProductsQuery({ per_page: 24, sort: 'price_asc' });
  const items = (data?.data?.items || []).filter((p) => p.discount_price);

  return (
    <Container className="py-14">
      <h1 className="mb-2 font-serif text-3xl font-bold text-herb-900">Offers & Discounts</h1>
      <p className="mb-10 text-herb-600">Save on your favorite Ayurvedic essentials — updated regularly.</p>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>

      {!isLoading && items.length === 0 && <p className="text-herb-500">No active offers right now — check back soon!</p>}
    </Container>
  );
}
