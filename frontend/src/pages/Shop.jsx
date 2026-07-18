import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Container from '../components/common/Container';
import ProductCard from '../components/product/ProductCard';
import { ProductCardSkeleton } from '../components/common/Loader';
import { useGetProductsQuery, useGetCategoriesQuery, useGetBrandsQuery } from '../features/catalog/catalogApi';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);

  const filters = useMemo(
    () => ({
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      brand: searchParams.get('brand') || undefined,
      min_price: searchParams.get('min_price') || undefined,
      max_price: searchParams.get('max_price') || undefined,
      in_stock: searchParams.get('in_stock') || undefined,
      featured: searchParams.get('featured') || undefined,
      best_seller: searchParams.get('best_seller') || undefined,
      new_arrival: searchParams.get('new_arrival') || undefined,
      sort: searchParams.get('sort') || 'latest',
      page,
      per_page: 12,
    }),
    [searchParams, page]
  );

  const { data, isLoading, isFetching } = useGetProductsQuery(filters);
  const { data: categoriesResp } = useGetCategoriesQuery();
  const { data: brandsResp } = useGetBrandsQuery();

  const items = data?.data?.items || [];
  const pagination = data?.data?.pagination;
  const categories = categoriesResp?.data || [];
  const brands = brandsResp?.data || [];

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
    setPage(1);
  }

  return (
    <Container className="py-10">
      <h1 className="mb-6 font-serif text-3xl font-bold text-herb-900">
        {filters.search ? `Search Results for "${filters.search}"` : 'Shop All Products'}
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-6">
          <div>
            <p className="mb-2 font-semibold text-herb-900">Category</p>
            <div className="space-y-1">
              <button
                onClick={() => updateFilter('category', '')}
                className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm ${!filters.category ? 'bg-herb-100 font-semibold text-herb-800' : 'text-herb-600 hover:bg-herb-50'}`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => updateFilter('category', cat.slug)}
                  className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm ${filters.category === cat.slug ? 'bg-herb-100 font-semibold text-herb-800' : 'text-herb-600 hover:bg-herb-50'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 font-semibold text-herb-900">Brand</p>
            <select
              value={filters.brand || ''}
              onChange={(e) => updateFilter('brand', e.target.value)}
              className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-2 font-semibold text-herb-900">Price Range</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                defaultValue={filters.min_price}
                onBlur={(e) => updateFilter('min_price', e.target.value)}
                className="w-full rounded-lg border border-herb-200 px-2 py-1.5 text-sm"
              />
              <span className="text-herb-400">–</span>
              <input
                type="number"
                placeholder="Max"
                defaultValue={filters.max_price}
                onBlur={(e) => updateFilter('max_price', e.target.value)}
                className="w-full rounded-lg border border-herb-200 px-2 py-1.5 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-herb-700">
            <input
              type="checkbox"
              checked={Boolean(filters.in_stock)}
              onChange={(e) => updateFilter('in_stock', e.target.checked ? '1' : '')}
            />
            In Stock Only
          </label>
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-herb-500">{pagination?.total || 0} products found</p>
            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="rounded-lg border border-herb-200 px-3 py-2 text-sm"
            >
              <option value="latest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {isLoading || isFetching
              ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>

          {!isLoading && items.length === 0 && (
            <p className="py-12 text-center text-herb-500">No products match your filters.</p>
          )}

          {pagination && pagination.last_page > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: pagination.last_page }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`h-9 w-9 rounded-full text-sm font-medium ${pagination.current_page === i + 1 ? 'bg-herb-600 text-white' : 'bg-herb-50 text-herb-700 hover:bg-herb-100'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
