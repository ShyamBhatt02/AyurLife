<?php

namespace App\Console\Commands;

use App\Models\Banner;
use App\Models\Blog;
use App\Models\Category;
use App\Models\Product;
use App\Services\WikimediaImageService;
use Illuminate\Console\Command;

class FetchRealImages extends Command
{
    protected $signature = 'images:fetch-real {--type=all : products|categories|banners|blogs|all} {--force : Re-fetch even if already using a real photo}';

    protected $description = 'Source real, freely-licensed photography from Wikimedia Commons for products, categories, banners, and blogs.';

    /**
     * Product slug => ordered fallback chain of Commons search queries, built
     * from the product's real ingredient. Each entry tries the most specific
     * botanical/ingredient term first, then broadens if that yields nothing.
     */
    protected array $productQueries = [
        'triphala-digestive-churna' => ['triphala', 'ayurvedic herbs'],
        'ashwagandha-stress-relief-capsules' => ['ashwagandha root', 'ashwagandha plant'],
        'giloy-immunity-booster-tablets' => ['tinospora cordifolia', 'giloy plant'],
        'neem-tulsi-purifying-face-wash' => ['neem leaves', 'tulsi plant'],
        'bhringraj-hair-growth-oil' => ['hair oil', 'coconut oil bottle'],
        'shatavari-womens-wellness-capsules' => ['asparagus racemosus', 'shatavari root'],
        'gokshura-mens-vitality-capsules' => ['tribulus terrestris', 'gokshura plant'],
        'chyawanprash-immunity-jam' => ['amla fruit', 'indian gooseberry'],
        'aloe-vera-gel-moisturizer' => ['aloe vera', 'aloe gel'],
        'punarnava-kidney-care-tablets' => ['boerhavia diffusa', 'ayurvedic herbs'],
        'arjuna-heart-care-capsules' => ['terminalia arjuna', 'tree bark'],
        'garcinia-weight-management-capsules' => ['garcinia cambogia', 'tropical fruit'],
        'madhunashini-diabetes-care-tablets' => ['bitter gourd', 'karela'],
        'brahmi-memory-focus-capsules' => ['bacopa monnieri', 'brahmi plant'],
        'kumkumadi-radiance-face-oil' => ['saffron', 'face oil bottle'],
        'amla-hair-cleanser-shampoo' => ['amla fruit', 'indian gooseberry'],
        'vasaka-respiratory-support-syrup' => ['adhatoda vasica', 'herbal syrup'],
        'sandalwood-cooling-body-lotion' => ['sandalwood', 'sandalwood tree'],
        'ashoka-womens-cycle-care-tablets' => ['saraca asoca', 'ashoka tree'],
        'safed-musli-stamina-capsules' => ['chlorophytum borivilianum', 'ayurvedic root'],
        'organic-turmeric-curcumin-capsules' => ['turmeric root', 'turmeric powder'],
        'baby-massage-oil-with-coconut-almond' => ['coconut oil', 'almond oil'],
        'licorice-manjistha-skin-brightening-cream' => ['licorice root', 'skincare cream'],
        'herbal-anti-dandruff-hair-oil' => ['neem oil', 'hair oil bottle'],
        'herbal-green-tea-with-tulsi' => ['green tea', 'tulsi plant'],
        'digestive-fennel-ajwain-tablets' => ['fennel seeds', 'spice seeds'],
        'moringa-superfood-capsules' => ['moringa leaves', 'moringa tree'],
        'neem-face-pack-powder' => ['neem powder', 'neem leaves'],
        'ayurvedic-multivitamin-tablets' => ['ayurvedic herbs', 'spice assortment'],
        'cooling-rose-sandalwood-talc' => ['rose petals', 'sandalwood'],
        'liver-detox-herbal-tablets' => ['milk thistle', 'herbal tablets'],
        'kids-immunity-gummies' => ['gummy vitamins', 'colorful gummies'],
        'coriander-cumin-digestive-water-mix' => ['coriander seeds', 'cumin seeds'],
        'organic-cold-pressed-sesame-oil' => ['sesame seeds', 'sesame oil'],
        'herbal-foot-care-cream' => ['shea butter', 'skincare cream'],
        'trikatu-metabolic-support-tablets' => ['black pepper', 'ginger spice'],
        'rose-water-facial-toner' => ['rose water', 'rose petals'],
        'herbal-immunity-kadha-mix' => ['indian spices', 'cinnamon spice'],
        'herbal-anti-aging-night-cream' => ['face cream', 'skincare jar'],
        'herbal-cough-cold-lozenges' => ['honey jar', 'licorice root'],
        'herbal-detox-green-juice-powder' => ['wheatgrass', 'green juice'],
        'herbal-hand-nail-cream' => ['hand cream', 'skincare cream'],
        'herbal-sleep-relax-tea' => ['chamomile tea', 'herbal tea cup'],
        'herbal-toothpaste-with-neem-clove' => ['clove spice', 'neem leaves'],
        'herbal-eye-care-drops' => ['rose water', 'eye drops bottle'],
        'herbal-energy-vitality-tonic' => ['herbal tonic', 'ayurvedic syrup'],
        'herbal-acne-control-face-serum' => ['tea tree oil', 'face serum bottle'],
        'herbal-immunity-booster-syrup-for-kids' => ['herbal syrup', 'medicine bottle'],
        'herbal-body-wash-with-neem-aloe' => ['aloe vera', 'body wash bottle'],
        'herbal-anti-hairfall-serum' => ['hair serum', 'dropper bottle'],
        'herbal-sunscreen-lotion-spf-30' => ['sunscreen lotion', 'sunscreen bottle'],
    ];

    /** Category slug => ordered fallback chain of Commons search queries. */
    protected array $categoryQueries = [
        'ayurvedic-medicines' => ['ayurvedic herbs', 'herbal medicine'],
        'herbal-supplements' => ['herbal capsules', 'herbal supplement'],
        'immunity-boosters' => ['turmeric ginger', 'immunity herbs'],
        'digestive-care' => ['digestive herbs', 'spice assortment'],
        'skin-care' => ['skincare ingredients', 'natural skincare'],
        'hair-care' => ['hair oil', 'natural haircare'],
        'personal-care' => ['personal care', 'natural cosmetics'],
        'womens-wellness' => ['herbal tea', 'wellness flatlay'],
        'mens-wellness' => ['herbal supplement', 'wellness capsules'],
        'child-care' => ['baby care', 'baby oil'],
        'diabetes-care' => ['bitter gourd', 'herbal tablets'],
        'heart-care' => ['herbal capsules', 'heart health'],
        'weight-management' => ['herbal tea', 'green tea'],
        'liver-care' => ['milk thistle', 'herbal detox'],
        'stress-relief' => ['meditation', 'relaxation tea'],
        'organic-products' => ['organic herbs', 'organic produce'],
        'wellness-products' => ['spa wellness', 'herbal spa'],
    ];

    /** Banner title => ordered fallback chain of Commons search queries. */
    protected array $bannerQueries = [
        'Rooted in Tradition, Backed by Science' => ['ayurvedic herbs', 'spices wooden table'],
        'Immunity Season Sale' => ['turmeric ginger', 'immunity herbs'],
        'New: Stress Relief Collection' => ['meditation wellness', 'relaxation spa'],
        'Free Shipping on Orders Above ₹599' => ['herbal products', 'natural ingredients flatlay'],
    ];

    /** Blog slug => ordered fallback chain of Commons search queries. */
    protected array $blogQueries = [
        'understanding-your-dosha-a-beginners-guide-to-ayurvedic-body-types' => ['ayurveda meditation', 'yoga wellness'],
        '5-ayurvedic-herbs-to-boost-immunity-naturally' => ['turmeric ginger', 'immunity herbs'],
        'ayurvedic-skincare-routine-for-glowing-skin' => ['natural skincare', 'skincare ingredients'],
        'the-ayurvedic-approach-to-better-digestion' => ['digestive herbs', 'spice assortment'],
    ];

    public function handle(WikimediaImageService $images): int
    {
        $type = $this->option('type');
        $force = (bool) $this->option('force');

        if ($type === 'all' || $type === 'products') {
            $this->fetchProducts($images, $force);
        }
        if ($type === 'all' || $type === 'categories') {
            $this->fetchCategories($images, $force);
        }
        if ($type === 'all' || $type === 'banners') {
            $this->fetchBanners($images, $force);
        }
        if ($type === 'all' || $type === 'blogs') {
            $this->fetchBlogs($images, $force);
        }

        return self::SUCCESS;
    }

    protected function fetchProducts(WikimediaImageService $images, bool $force): void
    {
        $products = Product::withTrashed()->get();
        $bar = $this->output->createProgressBar($products->count());
        $this->info('Fetching real product images...');

        foreach ($products as $product) {
            $query = $this->productQueries[$product->slug] ?? null;
            if (! $query) {
                $bar->advance();

                continue;
            }

            $path = "products/{$product->slug}.jpg";
            if ($images->fetchAndStore($query, $path)) {
                $product->forceFill(['main_image' => $path])->saveQuietly();
            }
            usleep(300_000);
            $bar->advance();
        }
        $bar->finish();
        $this->newLine();
    }

    protected function fetchCategories(WikimediaImageService $images, bool $force): void
    {
        $this->info('Fetching real category images...');
        $bar = $this->output->createProgressBar(count($this->categoryQueries));

        foreach ($this->categoryQueries as $slug => $query) {
            $category = Category::where('slug', $slug)->first();
            if (! $category) {
                $bar->advance();

                continue;
            }

            $path = "categories/{$slug}.jpg";
            if ($images->fetchAndStore($query, $path)) {
                $category->forceFill(['image' => $path])->saveQuietly();
            }
            usleep(300_000);
            $bar->advance();
        }
        $bar->finish();
        $this->newLine();
    }

    protected function fetchBanners(WikimediaImageService $images, bool $force): void
    {
        $this->info('Fetching real banner images...');
        $banners = Banner::all();
        $bar = $this->output->createProgressBar($banners->count());

        foreach ($banners as $banner) {
            $query = $this->bannerQueries[$banner->title] ?? null;
            if (! $query) {
                $bar->advance();

                continue;
            }

            $path = 'banners/'.str($banner->title)->slug().'.jpg';
            $width = $banner->position === 'hero' ? 1600 : 1200;
            if ($images->fetchAndStore($query, $path, $width)) {
                $banner->forceFill(['image' => $path])->saveQuietly();
            }
            usleep(300_000);
            $bar->advance();
        }
        $bar->finish();
        $this->newLine();
    }

    protected function fetchBlogs(WikimediaImageService $images, bool $force): void
    {
        $this->info('Fetching real blog images...');
        $blogs = Blog::withTrashed()->get();
        $bar = $this->output->createProgressBar($blogs->count());

        foreach ($blogs as $blog) {
            $query = $this->blogQueries[$blog->slug] ?? null;
            if (! $query) {
                $bar->advance();

                continue;
            }

            $path = "blogs/{$blog->slug}.jpg";
            if ($images->fetchAndStore($query, $path, 1200)) {
                $blog->forceFill(['featured_image' => $path])->saveQuietly();
            }
            usleep(300_000);
            $bar->advance();
        }
        $bar->finish();
        $this->newLine();
    }
}
