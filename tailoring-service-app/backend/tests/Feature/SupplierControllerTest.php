<?php

namespace Tests\Feature;

use App\Models\Fabric;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class SupplierControllerTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function createTailorWithToken(): array
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $token = JWTAuth::fromUser($tailor);
        return ['user' => $tailor, 'token' => $token];
    }

    protected function createCustomerWithToken(): array
    {
        $customer = User::factory()->create(['user_type' => 'customer']);
        $token = JWTAuth::fromUser($customer);
        return ['user' => $customer, 'token' => $token];
    }

    // ============================================
    // List Suppliers Tests
    // ============================================

    public function test_tailor_can_list_their_suppliers(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        // Create suppliers for this tailor
        $supplier1 = Supplier::factory()->create([
            'tailor_id' => $tailor->id,
            'name' => 'Supplier A',
        ]);

        $supplier2 = Supplier::factory()->create([
            'tailor_id' => $tailor->id,
            'name' => 'Supplier B',
        ]);

        // Create fabrics for suppliers
        Fabric::factory()->count(3)->create(['supplier_id' => $supplier1->id]);
        Fabric::factory()->count(2)->create(['supplier_id' => $supplier2->id]);

        // Create supplier for another tailor (should not appear)
        $otherTailor = User::factory()->create(['user_type' => 'tailor']);
        Supplier::factory()->create(['tailor_id' => $otherTailor->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/suppliers');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'suppliers' => [
                    '*' => [
                        'id',
                        'name',
                        'contact_person',
                        'email',
                        'phone',
                        'address',
                        'website',
                        'notes',
                        'fabrics_count',
                        'created_at',
                        'updated_at',
                    ]
                ],
                'total',
            ])
            ->assertJsonCount(2, 'suppliers')
            ->assertJsonPath('total', 2);

        // Verify fabric counts
        $supplier1Data = collect($response->json('suppliers'))
            ->firstWhere('id', $supplier1->id);
        $this->assertEquals(3, $supplier1Data['fabrics_count']);

        $supplier2Data = collect($response->json('suppliers'))
            ->firstWhere('id', $supplier2->id);
        $this->assertEquals(2, $supplier2Data['fabrics_count']);
    }

    public function test_tailor_sees_empty_list_when_no_suppliers(): void
    {
        $tailorData = $this->createTailorWithToken();
        $token = $tailorData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/suppliers');

        $response->assertStatus(200)
            ->assertJsonCount(0, 'suppliers')
            ->assertJsonPath('total', 0);
    }

    public function test_customer_cannot_list_suppliers(): void
    {
        $customerData = $this->createCustomerWithToken();
        $token = $customerData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/suppliers');

        $response->assertStatus(403)
            ->assertJson(['error' => 'Only tailors can access suppliers']);
    }

    public function test_unauthenticated_user_cannot_list_suppliers(): void
    {
        $response = $this->getJson('/api/suppliers');
        $response->assertStatus(401);
    }

    // ============================================
    // Create Supplier Tests
    // ============================================

    public function test_tailor_can_create_supplier(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $supplierData = [
            'name' => 'New Supplier',
            'contact_person' => 'John Doe',
            'email' => 'john@newsupplier.com',
            'phone' => '+1234567890',
            'address' => '123 Main St, City, Country',
            'website' => 'https://newsupplier.com',
            'notes' => 'Reliable supplier for cotton fabrics',
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/suppliers', $supplierData);

        $response->assertStatus(201)
            ->assertJsonPath('message', 'Supplier created successfully')
            ->assertJsonPath('supplier.name', 'New Supplier')
            ->assertJsonPath('supplier.contact_person', 'John Doe')
            ->assertJsonPath('supplier.email', 'john@newsupplier.com')
            ->assertJsonPath('supplier.tailor_id', $tailor->id);

        $this->assertDatabaseHas('suppliers', [
            'tailor_id' => $tailor->id,
            'name' => 'New Supplier',
            'email' => 'john@newsupplier.com',
        ]);
    }

    public function test_create_supplier_requires_name(): void
    {
        $tailorData = $this->createTailorWithToken();
        $token = $tailorData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/suppliers', [
            'contact_person' => 'John Doe',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_create_supplier_validates_email_format(): void
    {
        $tailorData = $this->createTailorWithToken();
        $token = $tailorData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/suppliers', [
            'name' => 'Test Supplier',
            'email' => 'invalid-email',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_create_supplier_validates_website_format(): void
    {
        $tailorData = $this->createTailorWithToken();
        $token = $tailorData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/suppliers', [
            'name' => 'Test Supplier',
            'website' => 'not-a-url',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['website']);
    }

    public function test_create_supplier_with_only_required_fields(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/suppliers', [
            'name' => 'Minimal Supplier',
        ]);

        $response->assertStatus(201);

        $this->assertDatabaseHas('suppliers', [
            'tailor_id' => $tailor->id,
            'name' => 'Minimal Supplier',
        ]);
    }

    public function test_customer_cannot_create_supplier(): void
    {
        $customerData = $this->createCustomerWithToken();
        $token = $customerData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/suppliers', [
            'name' => 'Test Supplier',
        ]);

        $response->assertStatus(403)
            ->assertJson(['error' => 'Only tailors can create suppliers']);
    }

    // ============================================
    // View Supplier Details Tests
    // ============================================

    public function test_tailor_can_view_supplier_details(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $supplier = Supplier::factory()->create([
            'tailor_id' => $tailor->id,
            'name' => 'Test Supplier',
            'email' => 'test@supplier.com',
        ]);

        $fabric1 = Fabric::factory()->create(['supplier_id' => $supplier->id, 'name' => 'Cotton']);
        $fabric2 = Fabric::factory()->create(['supplier_id' => $supplier->id, 'name' => 'Silk']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson("/api/suppliers/{$supplier->id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'supplier' => [
                    'id',
                    'name',
                    'contact_person',
                    'email',
                    'phone',
                    'address',
                    'website',
                    'notes',
                    'created_at',
                    'updated_at',
                ],
                'fabrics' => [
                    '*' => ['id', 'name', 'description', 'image_url', 'is_active']
                ],
                'fabrics_count',
            ])
            ->assertJsonPath('supplier.id', $supplier->id)
            ->assertJsonPath('supplier.name', 'Test Supplier')
            ->assertJsonPath('fabrics_count', 2)
            ->assertJsonCount(2, 'fabrics');
    }

    public function test_tailor_cannot_view_another_tailors_supplier(): void
    {
        $tailor1Data = $this->createTailorWithToken();
        $tailor1 = $tailor1Data['user'];
        $tailor1Token = $tailor1Data['token'];

        $tailor2 = User::factory()->create(['user_type' => 'tailor']);
        $supplier = Supplier::factory()->create(['tailor_id' => $tailor2->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $tailor1Token,
        ])->getJson("/api/suppliers/{$supplier->id}");

        $response->assertStatus(404);
    }

    public function test_view_supplier_returns_404_for_nonexistent_supplier(): void
    {
        $tailorData = $this->createTailorWithToken();
        $token = $tailorData['token'];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson("/api/suppliers/999999");

        $response->assertStatus(404);
    }

    public function test_customer_cannot_view_supplier_details(): void
    {
        $customerData = $this->createCustomerWithToken();
        $token = $customerData['token'];

        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $supplier = Supplier::factory()->create(['tailor_id' => $tailor->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson("/api/suppliers/{$supplier->id}");

        $response->assertStatus(403)
            ->assertJson(['error' => 'Only tailors can view supplier details']);
    }

    // ============================================
    // Update Supplier Tests
    // ============================================

    public function test_tailor_can_update_supplier(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $supplier = Supplier::factory()->create([
            'tailor_id' => $tailor->id,
            'name' => 'Old Name',
            'email' => 'old@email.com',
        ]);

        $updateData = [
            'name' => 'Updated Name',
            'email' => 'updated@email.com',
            'phone' => '+9876543210',
            'notes' => 'Updated notes',
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->putJson("/api/suppliers/{$supplier->id}", $updateData);

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Supplier updated successfully')
            ->assertJsonPath('supplier.name', 'Updated Name')
            ->assertJsonPath('supplier.email', 'updated@email.com');

        $this->assertDatabaseHas('suppliers', [
            'id' => $supplier->id,
            'name' => 'Updated Name',
            'email' => 'updated@email.com',
        ]);
    }

    public function test_tailor_can_partially_update_supplier(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $supplier = Supplier::factory()->create([
            'tailor_id' => $tailor->id,
            'name' => 'Original Name',
            'email' => 'original@email.com',
            'phone' => '1234567890',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->putJson("/api/suppliers/{$supplier->id}", [
            'phone' => '0987654321',
        ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('suppliers', [
            'id' => $supplier->id,
            'name' => 'Original Name',
            'email' => 'original@email.com',
            'phone' => '0987654321',
        ]);
    }

    public function test_tailor_cannot_update_another_tailors_supplier(): void
    {
        $tailor1Data = $this->createTailorWithToken();
        $tailor1Token = $tailor1Data['token'];

        $tailor2 = User::factory()->create(['user_type' => 'tailor']);
        $supplier = Supplier::factory()->create(['tailor_id' => $tailor2->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $tailor1Token,
        ])->putJson("/api/suppliers/{$supplier->id}", [
            'name' => 'Hacked Name',
        ]);

        $response->assertStatus(404);
    }

    public function test_update_supplier_validates_email_format(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $supplier = Supplier::factory()->create(['tailor_id' => $tailor->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->putJson("/api/suppliers/{$supplier->id}", [
            'email' => 'invalid-email',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_customer_cannot_update_supplier(): void
    {
        $customerData = $this->createCustomerWithToken();
        $token = $customerData['token'];

        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $supplier = Supplier::factory()->create(['tailor_id' => $tailor->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->putJson("/api/suppliers/{$supplier->id}", [
            'name' => 'Updated Name',
        ]);

        $response->assertStatus(403)
            ->assertJson(['error' => 'Only tailors can update suppliers']);
    }

    // ============================================
    // Delete Supplier Tests
    // ============================================

    public function test_tailor_can_delete_supplier(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $supplier = Supplier::factory()->create(['tailor_id' => $tailor->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->deleteJson("/api/suppliers/{$supplier->id}");

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Supplier deleted successfully');

        $this->assertDatabaseMissing('suppliers', [
            'id' => $supplier->id,
        ]);
    }

    public function test_deleting_supplier_sets_fabric_supplier_id_to_null(): void
    {
        $tailorData = $this->createTailorWithToken();
        $tailor = $tailorData['user'];
        $token = $tailorData['token'];

        $supplier = Supplier::factory()->create(['tailor_id' => $tailor->id]);
        $fabric = Fabric::factory()->create(['supplier_id' => $supplier->id]);

        $this->assertDatabaseHas('fabrics', [
            'id' => $fabric->id,
            'supplier_id' => $supplier->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->deleteJson("/api/suppliers/{$supplier->id}");

        $response->assertStatus(200);

        // Fabric should still exist but supplier_id should be null
        $this->assertDatabaseHas('fabrics', [
            'id' => $fabric->id,
            'supplier_id' => null,
        ]);
    }

    public function test_tailor_cannot_delete_another_tailors_supplier(): void
    {
        $tailor1Data = $this->createTailorWithToken();
        $tailor1Token = $tailor1Data['token'];

        $tailor2 = User::factory()->create(['user_type' => 'tailor']);
        $supplier = Supplier::factory()->create(['tailor_id' => $tailor2->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $tailor1Token,
        ])->deleteJson("/api/suppliers/{$supplier->id}");

        $response->assertStatus(404);

        // Supplier should still exist
        $this->assertDatabaseHas('suppliers', [
            'id' => $supplier->id,
        ]);
    }

    public function test_customer_cannot_delete_supplier(): void
    {
        $customerData = $this->createCustomerWithToken();
        $token = $customerData['token'];

        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $supplier = Supplier::factory()->create(['tailor_id' => $tailor->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->deleteJson("/api/suppliers/{$supplier->id}");

        $response->assertStatus(403)
            ->assertJson(['error' => 'Only tailors can delete suppliers']);
    }

    // ============================================
    // Tailor Isolation Tests
    // ============================================

    public function test_suppliers_are_isolated_per_tailor(): void
    {
        $tailor1Data = $this->createTailorWithToken();
        $tailor1 = $tailor1Data['user'];
        $tailor1Token = $tailor1Data['token'];

        $tailor2 = User::factory()->create(['user_type' => 'tailor']);

        // Create suppliers for both tailors
        Supplier::factory()->count(3)->create(['tailor_id' => $tailor1->id]);
        Supplier::factory()->count(2)->create(['tailor_id' => $tailor2->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $tailor1Token,
        ])->getJson('/api/suppliers');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'suppliers')
            ->assertJsonPath('total', 3);

        // Verify all suppliers belong to tailor1
        $suppliers = collect($response->json('suppliers'));
        $suppliers->each(function ($supplier) use ($tailor1) {
            $this->assertDatabaseHas('suppliers', [
                'id' => $supplier['id'],
                'tailor_id' => $tailor1->id,
            ]);
        });
    }
}
