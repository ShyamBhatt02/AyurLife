<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'site_name', 'value' => 'AyurLife', 'type' => 'string', 'group' => 'general'],
            ['key' => 'site_tagline', 'value' => 'Ayurveda for Modern Living', 'type' => 'string', 'group' => 'general'],
            ['key' => 'support_email', 'value' => 'support@ayurlife.com', 'type' => 'string', 'group' => 'general'],
            ['key' => 'support_phone', 'value' => '+91-1800-123-4567', 'type' => 'string', 'group' => 'general'],
            ['key' => 'address', 'value' => '221 Wellness Avenue, Bengaluru, Karnataka 560001, India', 'type' => 'string', 'group' => 'general'],
            ['key' => 'free_shipping_threshold', 'value' => '599', 'type' => 'number', 'group' => 'shipping'],
            ['key' => 'default_shipping_charge', 'value' => '49', 'type' => 'number', 'group' => 'shipping'],
            ['key' => 'tax_percentage', 'value' => '5', 'type' => 'number', 'group' => 'tax'],
            ['key' => 'cod_enabled', 'value' => '1', 'type' => 'boolean', 'group' => 'payment'],
            ['key' => 'social_facebook', 'value' => 'https://facebook.com/ayurlife', 'type' => 'string', 'group' => 'social'],
            ['key' => 'social_instagram', 'value' => 'https://instagram.com/ayurlife', 'type' => 'string', 'group' => 'social'],
            ['key' => 'social_twitter', 'value' => 'https://twitter.com/ayurlife', 'type' => 'string', 'group' => 'social'],
        ];

        foreach ($settings as $setting) {
            Setting::firstOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
