<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $superAdmin = User::firstOrCreate(
            ['email' => 'admin@ayurlife.com'],
            [
                'name' => 'AyurLife Super Admin',
                'password' => Hash::make('Admin@12345'),
                'phone' => '9999999999',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $superAdmin->syncRoles(['super-admin']);

        $manager = User::firstOrCreate(
            ['email' => 'manager@ayurlife.com'],
            [
                'name' => 'AyurLife Manager',
                'password' => Hash::make('Manager@12345'),
                'phone' => '9999999998',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $manager->syncRoles(['manager']);

        $customer = User::firstOrCreate(
            ['email' => 'customer@ayurlife.com'],
            [
                'name' => 'Demo Customer',
                'password' => Hash::make('Customer@12345'),
                'phone' => '9999999997',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $customer->syncRoles(['customer']);
    }
}
