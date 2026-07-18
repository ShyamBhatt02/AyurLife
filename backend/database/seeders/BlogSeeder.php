<?php

namespace Database\Seeders;

use App\Models\Blog;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BlogSeeder extends Seeder
{
    public function run(): void
    {
        $author = User::where('email', 'admin@ayurlife.com')->first();

        $posts = [
            [
                'title' => 'Understanding Your Dosha: A Beginner\'s Guide to Ayurvedic Body Types',
                'excerpt' => 'Learn how Vata, Pitta, and Kapha shape your physical and mental constitution — and how to eat and live in balance with your dosha.',
                'content' => "Ayurveda, the 5,000-year-old science of life, teaches that every person is made up of a unique combination of three doshas: Vata, Pitta, and Kapha. Understanding your dominant dosha is the first step toward personalized wellness.\n\nVata governs movement and is associated with air and space. People with a Vata-dominant constitution tend to be energetic, creative, and quick-thinking, but may be prone to anxiety and digestive irregularity when out of balance.\n\nPitta governs transformation and is associated with fire and water. Pitta types are typically driven, focused, and have strong digestion, but can experience irritability and inflammation when imbalanced.\n\nKapha governs structure and is associated with earth and water. Kapha-dominant individuals are grounded, calm, and nurturing, though they may struggle with sluggishness or weight gain when out of balance.\n\nMost people are a combination of two doshas, with one usually dominant. Simple lifestyle adjustments — from your daily routine to the foods you eat — can help keep your doshas in harmony, which is the foundation of Ayurvedic wellness.",
                'category' => 'Ayurveda Basics',
                'tags' => ['dosha', 'ayurveda basics', 'wellness'],
            ],
            [
                'title' => '5 Ayurvedic Herbs to Boost Immunity Naturally',
                'excerpt' => 'From Ashwagandha to Giloy, discover the time-tested herbs Ayurveda recommends for building resilient immunity.',
                'content' => "As seasons change, supporting your immune system becomes a priority. Ayurveda offers several powerful herbs that have been used for centuries to build natural resilience.\n\n1. Ashwagandha — An adaptogen that helps the body manage stress, which in turn supports immune function.\n\n2. Giloy (Guduchi) — Known as 'Amrita' or the root of immortality, Giloy is prized for its immune-modulating properties.\n\n3. Tulsi (Holy Basil) — A revered herb with antimicrobial and anti-inflammatory properties, commonly taken as tea.\n\n4. Amla (Indian Gooseberry) — One of the richest natural sources of Vitamin C, supporting overall immune health.\n\n5. Turmeric — Its active compound curcumin has well-documented anti-inflammatory and antioxidant effects.\n\nIncorporating these herbs through capsules, powders, or teas — alongside a balanced diet and good sleep — can help your body stay resilient through the seasons.",
                'category' => 'Immunity',
                'tags' => ['immunity', 'herbs', 'ashwagandha'],
            ],
            [
                'title' => 'Ayurvedic Skincare Routine for Glowing Skin',
                'excerpt' => 'A simple, dosha-balanced skincare ritual using natural ingredients like Neem, Turmeric, and Aloe Vera.',
                'content' => "Ayurveda views skin health as a reflection of internal balance. A consistent, natural skincare routine can help most skin types achieve a healthy glow without harsh chemicals.\n\nStep 1: Cleanse — Use a gentle, herbal face wash with Neem and Tulsi to remove impurities without stripping natural oils.\n\nStep 2: Exfoliate — A weekly scrub with ground lentils or oats mixed with rosewater helps remove dead skin cells gently.\n\nStep 3: Tone — Rosewater or cucumber-based toners help balance skin pH and tighten pores.\n\nStep 4: Nourish — Apply a lightweight, herb-infused moisturizer with ingredients like Aloe Vera and Sandalwood suited to your skin type.\n\nStep 5: Protect — During the day, use products with natural SPF properties and avoid excess sun exposure.\n\nConsistency matters more than complexity — a simple daily ritual, practiced regularly, yields the best long-term results for skin health.",
                'category' => 'Skin Care',
                'tags' => ['skincare', 'natural beauty', 'neem'],
            ],
            [
                'title' => 'The Ayurvedic Approach to Better Digestion',
                'excerpt' => 'Why Ayurveda considers Agni, or digestive fire, the cornerstone of good health — and how to strengthen it.',
                'content' => "In Ayurveda, Agni (digestive fire) is considered central to overall health. When Agni is strong, food is properly digested and absorbed; when it's weak, undigested toxins (Ama) accumulate and can lead to various imbalances.\n\nHere are a few Ayurvedic principles to support healthy digestion:\n\n1. Eat your largest meal at midday, when digestive fire is naturally strongest.\n\n2. Favor warm, freshly cooked meals over cold or raw foods, especially in cooler months.\n\n3. Sip warm water or ginger tea through the day to kindle Agni.\n\n4. Avoid drinking large amounts of cold water with meals, as it can dampen digestive fire.\n\n5. Herbal formulations containing Triphala, ginger, and cumin are traditionally used to support healthy digestion and regular elimination.\n\nSmall, consistent changes to eating habits — rather than drastic diets — are the Ayurvedic path to sustained digestive wellness.",
                'category' => 'Digestive Care',
                'tags' => ['digestion', 'agni', 'triphala'],
            ],
        ];

        foreach ($posts as $post) {
            Blog::firstOrCreate(
                ['slug' => Str::slug($post['title'])],
                [
                    'user_id' => $author?->id,
                    'title' => $post['title'],
                    'excerpt' => $post['excerpt'],
                    'content' => $post['content'],
                    'category' => $post['category'],
                    'tags' => $post['tags'],
                    'seo_title' => Str::limit($post['title'], 58, ''),
                    'seo_description' => Str::limit($post['excerpt'], 155, ''),
                    'status' => 'published',
                    'published_at' => now()->subDays(random_int(1, 30)),
                ]
            );
        }
    }
}
