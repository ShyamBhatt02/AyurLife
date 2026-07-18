<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    /**
     * Modules that get the full view/create/edit/delete permission set.
     */
    protected array $crudModules = [
        'products',
        'categories',
        'brands',
        'orders',
        'customers',
        'reviews',
        'coupons',
        'banners',
        'blogs',
        'roles',
    ];

    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [];

        foreach ($this->crudModules as $module) {
            foreach (['view', 'create', 'edit', 'delete'] as $action) {
                $permissions[] = "{$module}.{$action}";
            }
        }

        $permissions = array_merge($permissions, [
            'newsletter.view',
            'newsletter.delete',
            'contact-messages.view',
            'contact-messages.reply',
            'contact-messages.delete',
            'settings.view',
            'settings.edit',
            'dashboard.view',
        ]);

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        $superAdmin = Role::firstOrCreate(['name' => 'super-admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions(Permission::all());

        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $admin->syncPermissions(
            Permission::whereNotIn('name', [
                'settings.view',
                'settings.edit',
                'roles.view',
                'roles.create',
                'roles.edit',
                'roles.delete',
            ])->get()
        );

        $manager = Role::firstOrCreate(['name' => 'manager', 'guard_name' => 'web']);
        $manager->syncPermissions([
            'dashboard.view',
            'products.view', 'products.create', 'products.edit', 'products.delete',
            'categories.view', 'categories.create', 'categories.edit',
            'brands.view', 'brands.create', 'brands.edit',
            'orders.view', 'orders.edit',
            'coupons.view', 'coupons.create', 'coupons.edit',
            'reviews.view', 'reviews.edit', 'reviews.delete',
        ]);

        Role::firstOrCreate(['name' => 'customer', 'guard_name' => 'web']);
    }
}
