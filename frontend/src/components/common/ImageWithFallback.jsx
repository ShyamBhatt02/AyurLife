import { useState } from 'react';

const STORAGE_URL = import.meta.env.VITE_STORAGE_URL || 'http://localhost:8000/storage';

export default function ImageWithFallback({
  src,
  fallback = '/placeholder-product.svg',
  alt = '',
  className = '',
  loading = 'lazy',
  ...props
}) {
  const [errored, setErrored] = useState(false);

  const resolved = !src || errored ? fallback : src.startsWith('http') ? src : `${STORAGE_URL}/${src}`;

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
      onError={() => setErrored(true)}
      {...props}
    />
  );
}
