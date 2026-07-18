import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { FaLeaf, FaShieldAlt, FaTruck, FaHeadset, FaInstagram, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Container from '../components/common/Container';
import ProductCard from '../components/product/ProductCard';
import { ProductCardSkeleton } from '../components/common/Loader';
import StarRating from '../components/common/StarRating';
import ImageWithFallback from '../components/common/ImageWithFallback';
import {
  useGetBannersQuery,
  useGetProductsQuery,
  useGetCategoriesQuery,
  useGetBlogsQuery,
} from '../features/catalog/catalogApi';

const SLIDE_DURATION = 5500;

function HeroSlider() {
  const { data } = useGetBannersQuery('hero');
  const banners = data?.data || [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback(
    (next) => {
      setDirection(next > index || (index === banners.length - 1 && next === 0) ? 1 : -1);
      setIndex(next);
    },
    [index, banners.length]
  );

  useEffect(() => {
    if (!banners.length || paused) return;
    const id = setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % banners.length);
    }, SLIDE_DURATION);
    return () => clearInterval(id);
  }, [banners.length, paused]);

  if (!banners.length) {
    return (
      <div className="flex min-h-[360px] items-center justify-center bg-gradient-to-br from-herb-100 via-cream-100 to-turmeric-100 px-4 sm:min-h-[420px]">
        <div className="text-center">
          <h1 className="font-serif text-4xl font-bold text-herb-800 md:text-5xl">Ayurveda for Modern Living</h1>
          <p className="mx-auto mt-4 max-w-xl text-herb-600">Authentic Ayurvedic wellness, delivered to your door.</p>
          <Link to="/shop" className="mt-6 inline-block rounded-full bg-herb-600 px-6 py-3 font-semibold text-white hover:bg-herb-700">
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  const banner = banners[index];

  return (
    <div
      className="group relative h-[360px] overflow-hidden bg-herb-900 sm:h-[420px] md:h-[520px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={banner.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -60 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <ImageWithFallback
            src={banner.image}
            alt={banner.title}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-herb-900/90 via-herb-900/50 to-transparent" />
          <Container className="relative flex h-full items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="max-w-lg text-white"
            >
              <h1 className="font-serif text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">{banner.title}</h1>
              <p className="mt-4 text-base text-herb-100 sm:text-lg">{banner.subtitle}</p>
              {banner.link && (
                <Link
                  to={banner.link}
                  className="mt-6 inline-block rounded-full bg-turmeric-400 px-7 py-3 font-semibold text-herb-900 shadow-lg transition-transform hover:scale-105 hover:bg-turmeric-300"
                >
                  {banner.button_text || 'Shop Now'}
                </Link>
              )}
            </motion.div>
          </Container>
        </motion.div>
      </AnimatePresence>

      {banners.length > 1 && (
        <>
          <button
            onClick={() => goTo((index - 1 + banners.length) % banners.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white opacity-100 backdrop-blur transition-opacity hover:bg-white/30 lg:opacity-0 lg:group-hover:opacity-100 md:left-6"
          >
            <FaChevronLeft />
          </button>
          <button
            onClick={() => goTo((index + 1) % banners.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white opacity-100 backdrop-blur transition-opacity hover:bg-white/30 lg:opacity-0 lg:group-hover:opacity-100 md:right-6"
          >
            <FaChevronRight />
          </button>

          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {banners.map((b, i) => (
              <button
                key={b.id}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className="relative h-1.5 w-8 overflow-hidden rounded-full bg-white/30"
              >
                {i === index && !paused && (
                  <motion.span
                    key={`${banner.id}-progress`}
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: SLIDE_DURATION / 1000, ease: 'linear' }}
                    className="absolute inset-y-0 left-0 bg-turmeric-400"
                  />
                )}
                {i === index && paused && <span className="absolute inset-0 bg-turmeric-400" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ProductRow({ title, subtitle, queryParams }) {
  const { data, isLoading } = useGetProductsQuery({ per_page: 4, ...queryParams });
  const items = data?.data?.items || [];

  return (
    <section className="py-12">
      <Container>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-herb-900 md:text-3xl">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-herb-500">{subtitle}</p>}
          </div>
          <Link to="/shop" className="text-sm font-semibold text-herb-700 hover:underline">
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </Container>
    </section>
  );
}

function CategoriesSection() {
  const { data } = useGetCategoriesQuery();
  const categories = (data?.data || []).slice(0, 12);

  return (
    <section className="bg-herb-50 py-14">
      <Container>
        <h2 className="mb-6 text-center font-serif text-2xl font-bold text-herb-900 md:text-3xl">Shop by Category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((cat) => (
            <motion.div key={cat.id} whileHover={{ y: -3 }}>
              <Link
                to={`/category/${cat.slug}`}
                className="group flex flex-col items-center overflow-hidden rounded-2xl bg-white text-center shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="aspect-square w-full overflow-hidden bg-herb-100">
                  <ImageWithFallback
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <span className="w-full px-2 py-2.5 text-xs font-medium text-herb-800">{cat.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function PromoBannerStrip() {
  const { data } = useGetBannersQuery('promo');
  const banner = data?.data?.[0];
  if (!banner) return null;

  return (
    <section className="py-8">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl"
        >
          <ImageWithFallback src={banner.image} alt={banner.title} className="h-40 w-full object-cover md:h-56" />
          <div className="absolute inset-0 flex items-center bg-gradient-to-r from-herb-900/80 via-herb-900/30 to-transparent">
            <div className="px-5 text-white sm:px-8 md:px-12">
              <p className="font-serif text-xl font-bold md:text-2xl">{banner.title}</p>
              <p className="mt-1 text-sm text-herb-100 md:text-base">{banner.subtitle}</p>
              {banner.link && (
                <Link
                  to={banner.link}
                  className="mt-3 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-herb-800 hover:bg-turmeric-100"
                >
                  {banner.button_text || 'Explore'}
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

const whyChooseUs = [
  { icon: FaLeaf, title: '100% Authentic Ayurveda', desc: 'Formulated using time-tested classical texts and quality-tested herbs.' },
  { icon: FaShieldAlt, title: 'Lab Tested & Safe', desc: 'Every batch is tested for purity, potency, and safety before it reaches you.' },
  { icon: FaTruck, title: 'Fast, Reliable Delivery', desc: 'Pan-India shipping with COD available, and free shipping above ₹599.' },
  { icon: FaHeadset, title: 'Wellness Support', desc: 'Our team is here to help you choose the right products for your needs.' },
];

function WhyChooseUs() {
  return (
    <section className="py-12">
      <Container>
        <h2 className="mb-8 text-center font-serif text-2xl font-bold text-herb-900 md:text-3xl">Why Choose AyurLife</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseUs.map((item) => (
            <motion.div
              key={item.title}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-herb-100 bg-white p-6 text-center shadow-sm"
            >
              <item.icon className="mx-auto mb-3 text-3xl text-herb-600" />
              <p className="mb-2 font-semibold text-herb-900">{item.title}</p>
              <p className="text-sm text-herb-500">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

const testimonials = [
  { name: 'Priya S.', text: 'The Ashwagandha capsules have genuinely helped me feel calmer during stressful weeks. Great quality and fast shipping.', rating: 5 },
  { name: 'Rahul M.', text: 'Been using the Triphala churna for two months now — noticeable difference in digestion. Will reorder.', rating: 5 },
  { name: 'Ananya K.', text: 'Love the Kumkumadi face oil, my skin feels so much brighter. Packaging is beautiful too.', rating: 4 },
];

function Testimonials() {
  return (
    <section className="bg-herb-50 py-12">
      <Container>
        <h2 className="mb-8 text-center font-serif text-2xl font-bold text-herb-900 md:text-3xl">What Our Customers Say</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl bg-white p-6 shadow-sm">
              <StarRating rating={t.rating} />
              <p className="mt-3 text-sm text-herb-600">"{t.text}"</p>
              <p className="mt-4 text-sm font-semibold text-herb-900">— {t.name}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function BlogsSection() {
  const { data } = useGetBlogsQuery({ per_page: 3 });
  const posts = data?.data?.items || [];
  if (!posts.length) return null;

  return (
    <section className="py-12">
      <Container>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-serif text-2xl font-bold text-herb-900 md:text-3xl">From the Blog</h2>
          <Link to="/blog" className="text-sm font-semibold text-herb-700 hover:underline">View All →</Link>
        </div>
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
                <p className="line-clamp-2 text-sm text-herb-500">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

const faqs = [
  { q: 'Do you offer Cash on Delivery?', a: 'Yes, COD is available across India for all orders.' },
  { q: 'Can I return an opened Ayurvedic product?', a: 'For hygiene and safety reasons, opened consumable products cannot be returned unless defective. See our Return Policy for full details.' },
  { q: 'Are your products lab tested?', a: 'Yes, every batch is tested for purity, heavy metals, and microbial safety before release.' },
];

function FaqSection() {
  return (
    <section className="bg-herb-50 py-12">
      <Container className="max-w-3xl">
        <h2 className="mb-8 text-center font-serif text-2xl font-bold text-herb-900 md:text-3xl">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="rounded-xl border border-herb-100 bg-white p-4">
              <summary className="cursor-pointer font-semibold text-herb-900">{f.q}</summary>
              <p className="mt-2 text-sm text-herb-600">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link to="/faq" className="text-sm font-semibold text-herb-700 hover:underline">View all FAQs →</Link>
        </div>
      </Container>
    </section>
  );
}

function InstagramGallery() {
  const tiles = [
    { icon: FaLeaf }, { icon: FaShieldAlt }, { icon: FaTruck },
    { icon: FaHeadset }, { icon: FaLeaf }, { icon: FaShieldAlt },
  ];

  return (
    <section className="py-12">
      <Container>
        <h2 className="mb-6 text-center font-serif text-2xl font-bold text-herb-900 md:text-3xl">
          <FaInstagram className="mr-2 inline" /> @AyurLife
        </h2>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
          {tiles.map((tile, i) => (
            <div
              key={i}
              className="flex aspect-square items-center justify-center rounded-xl bg-gradient-to-br from-herb-200 via-herb-100 to-turmeric-200 text-2xl text-herb-600/70 transition-transform hover:scale-105"
            >
              <tile.icon />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ContactCta() {
  return (
    <section className="bg-herb-800 py-12 text-center text-white">
      <Container>
        <h2 className="font-serif text-2xl font-bold md:text-3xl">Have Questions About Your Wellness Journey?</h2>
        <p className="mx-auto mt-2 max-w-xl text-herb-100">Our team is happy to help you choose the right Ayurvedic products for you.</p>
        <Link to="/contact" className="mt-6 inline-block rounded-full bg-turmeric-400 px-6 py-3 font-semibold text-herb-900 hover:bg-turmeric-300">
          Contact Us
        </Link>
      </Container>
    </section>
  );
}

export default function Home() {
  return (
    <div>
      <HeroSlider />
      <ProductRow title="Featured Products" subtitle="Hand-picked wellness essentials" queryParams={{ featured: 1 }} />
      <CategoriesSection />
      <PromoBannerStrip />
      <ProductRow title="Trending Now" subtitle="What our customers love this week" queryParams={{ trending: 1 }} />
      <WhyChooseUs />
      <ProductRow title="Best Sellers" subtitle="Our most-loved formulations" queryParams={{ best_seller: 1 }} />
      <Testimonials />
      <ProductRow title="New Arrivals" subtitle="Freshly added to our catalog" queryParams={{ new_arrival: 1 }} />
      <BlogsSection />
      <FaqSection />
      <InstagramGallery />
      <ContactCta />
    </div>
  );
}
