<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_public_can_list_active_products(): void
    {
        Product::factory()->count(3)->create(['status' => 'active']);
        Product::factory()->create(['status' => 'draft']);

        $response = $this->getJson('/api/v1/products');

        $response->assertStatus(200)->assertJsonPath('data.pagination.total', 3);
    }

    public function test_public_can_view_single_active_product_by_slug(): void
    {
        $product = Product::factory()->create(['status' => 'active']);

        $response = $this->getJson("/api/v1/products/{$product->slug}");

        $response->assertStatus(200)->assertJsonPath('data.id', $product->id);
    }

    public function test_admin_can_create_a_product(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('super-admin');
        $category = Category::factory()->create();

        $response = $this->actingAs($admin)->postJson('/api/v1/admin/products', [
            'category_id' => $category->id,
            'name' => 'Test Ashwagandha Capsules',
            'sku' => 'SKU-TEST-001',
            'price' => 399,
            'stock' => 50,
            'status' => 'active',
        ]);

        $response->assertStatus(201)->assertJsonPath('data.name', 'Test Ashwagandha Capsules');
        $this->assertDatabaseHas('products', ['sku' => 'SKU-TEST-001']);
    }

    public function test_admin_product_creation_fails_with_missing_required_fields(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('super-admin');

        $response = $this->actingAs($admin)->postJson('/api/v1/admin/products', [
            'name' => 'Incomplete Product',
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors(['category_id', 'sku', 'price', 'stock', 'status']);
    }

    public function test_manager_without_permission_cannot_delete_products(): void
    {
        $manager = User::factory()->create();
        $manager->assignRole('manager');
        $product = Product::factory()->create();

        // Manager role has products.delete per seeder, so re-test with a role that lacks it.
        $manager->syncRoles([]);
        $manager->givePermissionTo('products.view');

        $response = $this->actingAs($manager)->deleteJson("/api/v1/admin/products/{$product->id}");

        $response->assertStatus(403);
    }

    public function test_guest_cannot_access_admin_product_routes(): void
    {
        $response = $this->getJson('/api/v1/admin/products');

        $response->assertStatus(401);
    }
}
