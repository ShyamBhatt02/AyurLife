<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartCheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    protected function customer(): User
    {
        $user = User::factory()->create();
        $user->assignRole('customer');

        return $user;
    }

    public function test_customer_can_add_product_to_cart(): void
    {
        $user = $this->customer();
        $product = Product::factory()->create(['status' => 'active', 'stock' => 10, 'price' => 200]);

        $response = $this->actingAs($user)->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $response->assertStatus(201)->assertJsonPath('data.items_count', 2);
    }

    public function test_adding_more_than_available_stock_fails(): void
    {
        $user = $this->customer();
        $product = Product::factory()->create(['status' => 'active', 'stock' => 1]);

        $response = $this->actingAs($user)->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 5,
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors('quantity');
    }

    public function test_customer_can_checkout_with_cash_on_delivery(): void
    {
        $user = $this->customer();
        $product = Product::factory()->create(['status' => 'active', 'stock' => 10, 'price' => 500]);

        $this->actingAs($user)->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ])->assertStatus(201);

        $response = $this->actingAs($user)->postJson('/api/v1/orders', [
            'shipping_address' => [
                'full_name' => 'Jane Doe',
                'phone' => '9999999999',
                'address_line1' => '123 Main St',
                'city' => 'Bengaluru',
                'state' => 'Karnataka',
                'postal_code' => '560001',
                'country' => 'India',
            ],
            'payment_method' => 'cod',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.order.payment_method', 'cod')
            ->assertJsonPath('data.order.status', 'pending');

        $this->assertDatabaseHas('orders', ['user_id' => $user->id, 'payment_method' => 'cod']);
        $this->assertEquals(8, $product->fresh()->stock);

        // Cart should be cleared after successful checkout.
        $this->actingAs($user)->getJson('/api/v1/cart')->assertJsonPath('data.items_count', 0);
    }

    public function test_checkout_fails_with_empty_cart(): void
    {
        $user = $this->customer();

        $response = $this->actingAs($user)->postJson('/api/v1/orders', [
            'shipping_address' => [
                'full_name' => 'Jane Doe',
                'phone' => '9999999999',
                'address_line1' => '123 Main St',
                'city' => 'Bengaluru',
                'state' => 'Karnataka',
                'postal_code' => '560001',
                'country' => 'India',
            ],
            'payment_method' => 'cod',
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors('cart');
    }
}
