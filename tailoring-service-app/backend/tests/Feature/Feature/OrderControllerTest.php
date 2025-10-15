<?php

namespace Tests\Feature;

use App\Models\Customization;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class OrderControllerTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected $customer;
    protected $tailor;
    protected $customerToken;
    protected $tailorToken;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer = User::factory()->create(['user_type' => 'customer']);
        $this->tailor = User::factory()->create(['user_type' => 'tailor']);

        $this->customerToken = JWTAuth::fromUser($this->customer);
        $this->tailorToken = JWTAuth::fromUser($this->tailor);
    }

    public function test_customer_can_create_order(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);

        $orderData = [
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'notes' => 'Please make it elegant',
            'due_date' => now()->addDays(14)->format('Y-m-d'),
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->postJson('/api/orders', $orderData);

        $response->assertStatus(201)
            ->assertJsonPath('customer_id', $this->customer->id)
            ->assertJsonPath('tailor_id', $this->tailor->id)
            ->assertJsonPath('customization_id', $customization->id)
            ->assertJsonPath('status', 'pending')
            ->assertJsonPath('notes', 'Please make it elegant');

        $this->assertDatabaseHas('orders', [
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);
    }

    public function test_tailor_cannot_create_order(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);

        $orderData = [
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->tailorToken,
        ])->postJson('/api/orders', $orderData);

        $response->assertStatus(403);
    }

    public function test_create_order_requires_authentication(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);

        $orderData = [
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ];

        $response = $this->postJson('/api/orders', $orderData);
        $response->assertStatus(401);
    }

    public function test_create_order_validates_required_fields(): void
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->postJson('/api/orders', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['tailor_id', 'customization_id']);
    }

    public function test_customer_can_view_their_orders(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);

        // Create orders for this customer
        Order::factory()->count(3)->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ]);

        // Create orders for another customer
        $otherCustomer = User::factory()->create(['user_type' => 'customer']);
        Order::factory()->count(2)->create([
            'customer_id' => $otherCustomer->id,
            'tailor_id' => $this->tailor->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->getJson('/api/orders');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data');

        // Verify all returned orders belong to this customer
        foreach ($response->json('data') as $order) {
            $this->assertEquals($this->customer->id, $order['customer_id']);
        }
    }

    public function test_tailor_can_view_their_orders(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);

        // Create orders for this tailor
        Order::factory()->count(3)->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ]);

        // Create orders for another tailor
        $otherTailor = User::factory()->create(['user_type' => 'tailor']);
        Order::factory()->count(2)->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $otherTailor->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->tailorToken,
        ])->getJson('/api/orders');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data');

        // Verify all returned orders belong to this tailor
        foreach ($response->json('data') as $order) {
            $this->assertEquals($this->tailor->id, $order['tailor_id']);
        }
    }

    public function test_index_filters_by_status(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);

        Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);
        Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'accepted'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->getJson('/api/orders?status=pending');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data');

        $this->assertEquals('pending', $response->json('data.0.status'));
    }

    public function test_customer_can_view_their_order(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->getJson("/api/orders/{$order->id}");

        $response->assertStatus(200)
            ->assertJsonPath('id', $order->id)
            ->assertJsonPath('customer_id', $this->customer->id);
    }

    public function test_tailor_can_view_order_assigned_to_them(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->tailorToken,
        ])->getJson("/api/orders/{$order->id}");

        $response->assertStatus(200)
            ->assertJsonPath('id', $order->id)
            ->assertJsonPath('tailor_id', $this->tailor->id);
    }

    public function test_user_cannot_view_other_users_orders(): void
    {
        $otherCustomer = User::factory()->create(['user_type' => 'customer']);
        $customization = Customization::factory()->create(['user_id' => $otherCustomer->id]);
        $order = Order::factory()->create([
            'customer_id' => $otherCustomer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->getJson("/api/orders/{$order->id}");

        $response->assertStatus(403);
    }

    public function test_tailor_can_accept_order_with_price_quote(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);

        $acceptData = [
            'quoted_price' => 250.00,
            'due_date' => now()->addDays(21)->format('Y-m-d'),
            'notes' => 'I can complete this by the due date'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->tailorToken,
        ])->postJson("/api/orders/{$order->id}/accept", $acceptData);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'accepted')
            ->assertJsonPath('quoted_price', '250.00')
            ->assertJsonPath('notes', 'I can complete this by the due date');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'accepted',
            'quoted_price' => 250.00
        ]);
    }

    public function test_tailor_can_reject_order(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);

        $rejectData = [
            'notes' => 'Unfortunately, I cannot take on this order at this time'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->tailorToken,
        ])->postJson("/api/orders/{$order->id}/reject", $rejectData);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'cancelled')
            ->assertJsonPath('notes', 'Unfortunately, I cannot take on this order at this time');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'cancelled'
        ]);
    }

    public function test_customer_can_approve_quoted_price(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'accepted',
            'quoted_price' => 250.00
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->postJson("/api/orders/{$order->id}/approve-price");

        $response->assertStatus(200)
            ->assertJsonPath('status', 'in_progress')
            ->assertJsonPath('agreed_price', '250.00');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'in_progress',
            'agreed_price' => 250.00
        ]);
    }

    public function test_customer_cannot_approve_price_unless_order_is_accepted(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->postJson("/api/orders/{$order->id}/approve-price");

        $response->assertStatus(400)
            ->assertJsonPath('message', 'Order must be in accepted status');
    }

    public function test_tailor_can_update_order_status_to_completed(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'in_progress'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->tailorToken,
        ])->putJson("/api/orders/{$order->id}", ['status' => 'completed']);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'completed')
            ->assertJsonStructure(['completed_at']);

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'completed'
        ]);

        $this->assertNotNull($order->fresh()->completed_at);
    }

    public function test_customer_can_delete_pending_order(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->deleteJson("/api/orders/{$order->id}");

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Order deleted successfully');

        $this->assertDatabaseMissing('orders', ['id' => $order->id]);
    }

    public function test_customer_cannot_delete_accepted_order(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'accepted'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->deleteJson("/api/orders/{$order->id}");

        $response->assertStatus(403);
        $this->assertDatabaseHas('orders', ['id' => $order->id]);
    }

    public function test_customer_cannot_accept_order(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);

        $acceptData = [
            'quoted_price' => 250.00,
            'due_date' => now()->addDays(21)->format('Y-m-d'),
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->postJson("/api/orders/{$order->id}/accept", $acceptData);

        $response->assertStatus(403);
    }

    public function test_order_workflow_status_progression(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);

        // Step 1: Customer creates order (pending)
        $orderData = [
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->postJson('/api/orders', $orderData);

        $orderId = $response->json('id');
        $this->assertEquals('pending', $response->json('status'));

        // Step 2: Tailor accepts order (accepted)
        // Use actingAs to work around Laravel's auth caching in tests
        $this->actingAs($this->tailor, 'api');
        $response = $this->postJson("/api/orders/{$orderId}/accept", [
            'quoted_price' => 300.00,
            'due_date' => now()->addDays(30)->format('Y-m-d'),
        ]);

        $response->assertStatus(200);
        $this->assertEquals('accepted', $response->json('status'));
        $this->assertEquals('300.00', $response->json('quoted_price'));

        // Step 3: Customer approves price (in_progress)
        $this->actingAs($this->customer, 'api');
        $response = $this->postJson("/api/orders/{$orderId}/approve-price");

        $this->assertEquals('in_progress', $response->json('status'));
        $this->assertEquals('300.00', $response->json('agreed_price'));

        // Step 4: Tailor completes order (completed)
        $this->actingAs($this->tailor, 'api');
        $response = $this->putJson("/api/orders/{$orderId}", ['status' => 'completed']);

        $this->assertEquals('completed', $response->json('status'));
        $this->assertNotNull($response->json('completed_at'));
    }

    public function test_accept_order_validates_required_fields(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
            'status' => 'pending'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->tailorToken,
        ])->postJson("/api/orders/{$order->id}/accept", []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['quoted_price', 'due_date']);
    }

    public function test_order_includes_relationships(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->customer->id]);
        $order = Order::factory()->create([
            'customer_id' => $this->customer->id,
            'tailor_id' => $this->tailor->id,
            'customization_id' => $customization->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->customerToken,
        ])->getJson("/api/orders/{$order->id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'id',
                'customer' => ['id', 'name', 'email'],
                'tailor' => ['id', 'name', 'email'],
                'customization' => ['id', 'name', 'outfit_type']
            ]);
    }
}
