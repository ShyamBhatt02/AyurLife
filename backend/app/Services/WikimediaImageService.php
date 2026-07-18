<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * Sources real, freely-licensed photography from Wikimedia Commons' public
 * search API (no API key required) and stores an optimized local copy.
 *
 * Only images under a commercial-use-compatible license (CC0, Public Domain,
 * CC BY, CC BY-SA) are accepted — anything non-commercial, no-derivatives,
 * or unlicensed is rejected.
 */
class WikimediaImageService
{
    protected const USER_AGENT = 'AyurLifeDemoStore/1.0 (educational e-commerce demo; contact: admin@ayurlife.example)';

    protected const ALLOWED_LICENSE_PATTERN = '/^(cc0|public domain|pd|cc[\s-]?by(?:[\s-]?sa)?)/i';

    protected const REJECTED_LICENSE_PATTERN = '/non[\s-]?commercial|no[\s-]?derivatives|\bnc\b|\bnd\b|all rights reserved/i';

    /**
     * Search Commons for candidate images matching a query, ranked by relevance.
     *
     * @return array<int, array{title:string,url:string,width:int,height:int,mime:string,license:string}>
     */
    public function search(string $query, int $limit = 6): array
    {
        $url = 'https://commons.wikimedia.org/w/api.php?'.http_build_query([
            'action' => 'query',
            'generator' => 'search',
            'gsrsearch' => $query,
            'gsrnamespace' => 6,
            'gsrlimit' => $limit,
            'prop' => 'imageinfo',
            'iiprop' => 'url|size|mime|extmetadata',
            'iiurlwidth' => 1200,
            'format' => 'json',
        ]);

        $body = $this->httpGet($url);
        if (! $body) {
            return [];
        }

        $data = json_decode($body, true);
        $pages = $data['query']['pages'] ?? [];

        $results = [];
        foreach ($pages as $page) {
            $info = $page['imageinfo'][0] ?? null;
            if (! $info) {
                continue;
            }

            $license = $info['extmetadata']['LicenseShortName']['value'] ?? '';
            $mime = $info['mime'] ?? '';
            $width = (int) ($info['width'] ?? 0);
            $height = (int) ($info['height'] ?? 0);

            if (! in_array($mime, ['image/jpeg', 'image/png'], true)) {
                continue;
            }
            if ($width < 500 || $height < 400) {
                continue;
            }
            if (preg_match(self::REJECTED_LICENSE_PATTERN, $license)) {
                continue;
            }
            if (! preg_match(self::ALLOWED_LICENSE_PATTERN, trim($license))) {
                continue;
            }

            $results[] = [
                'title' => $page['title'] ?? '',
                'url' => $info['thumburl'] ?? $info['url'],
                'width' => $width,
                'height' => $height,
                'mime' => $mime,
                'license' => $license,
            ];
        }

        return $results;
    }

    /**
     * Search, pick the best candidate, download, optimize, and store it on the
     * public disk at the given relative path. Returns true on success.
     *
     * $query may be a single string or an ordered array of fallback queries —
     * the first query that yields a usable, storable image wins.
     */
    public function fetchAndStore(string|array $query, string $diskPath, int $maxWidth = 1000): bool
    {
        $queries = is_array($query) ? $query : [$query];

        foreach ($queries as $q) {
            $candidates = $this->search($q);

            foreach ($candidates as $candidate) {
                $binary = $this->httpGet($candidate['url']);
                if (! $binary) {
                    continue;
                }

                $optimized = $this->optimize($binary, $maxWidth);
                if (! $optimized) {
                    continue;
                }

                Storage::disk('public')->put($diskPath, $optimized);
                Log::info("WikimediaImageService: stored {$diskPath} from \"{$candidate['title']}\" ({$candidate['license']}) via query \"{$q}\"");

                return true;
            }
        }

        Log::warning('WikimediaImageService: no usable image found for query "'.implode('" / "', $queries)."\" ({$diskPath})");

        return false;
    }

    protected function optimize(string $binary, int $maxWidth): ?string
    {
        $image = @imagecreatefromstring($binary);
        if (! $image) {
            return null;
        }

        $width = imagesx($image);
        $height = imagesy($image);

        if ($width > $maxWidth) {
            $newWidth = $maxWidth;
            $newHeight = (int) round($height * ($maxWidth / $width));
            $resized = imagecreatetruecolor($newWidth, $newHeight);
            imagecopyresampled($resized, $image, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
            imagedestroy($image);
            $image = $resized;
        }

        ob_start();
        imagejpeg($image, null, 82);
        $output = ob_get_clean();
        imagedestroy($image);

        return $output ?: null;
    }

    protected function httpGet(string $url): ?string
    {
        $context = stream_context_create([
            'http' => [
                'header' => "User-Agent: ".self::USER_AGENT."\r\n",
                'timeout' => 20,
                'follow_location' => 1,
            ],
        ]);

        $result = @file_get_contents($url, false, $context);

        return $result !== false ? $result : null;
    }
}
