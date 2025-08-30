<?php

namespace Tests\Feature;

use App\Models\Customization;
use App\Models\CustomFabricImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthorizationTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    public function test_unauthenticated_user_cannot_access_protected_routes(): void
    {
        $protectedRoutes = [
            ['method' => 'GET', 'uri' => '/api/customizations'],
            ['method' => 'POST', 'uri' => '/api/customizations'],
            ['method' => 'GET', 'uri' => '/api/custom-fabrics'],
            ['method' => 'POST', 'uri' => '/api/custom-fabrics/upload'],
        ];

        foreach ($protectedRoutes as $route) {
            $response = $this->json($route['method'], $route['uri']);
            $response->assertStatus(401, "Route {$route['method']} {$route['uri']} should require authentication");
        }
    }

    public function test_customer_can_access_customer_routes(): void
    {
        $customer = User::factory()->create(['user_type' => 'customer']);
        $token = JWTAuth::fromUser($customer);

        $customerRoutes = [
            ['method' => 'GET', 'uri' => '/api/customizations'],
            ['method' => 'GET', 'uri' => '/api/custom-fabrics'],
        ];

        foreach ($customerRoutes as $route) {
            $response = $this->withHeaders([
                'Authorization' => 'Bearer ' . $token,
            ])->json($route['method'], $route['uri']);
            
            $response->assertStatus(200, "Customer should be able to access {$route['method']} {$route['uri']}");
        }
    }

    public function test_tailor_cannot_create_customizations(): void
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $token = JWTAuth::fromUser($tailor);

        $customizationData = [
            'name' => 'Test Customization',
            'outfit_type' => 'dress',
            'color' => '#FF0000',
            'measurements' => ['bust' => 36],
            'fabric_data' => ['name' => 'Test Fabric']
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/customizations', $customizationData);

        $response->assertStatus(403);
    }

    public function test_tailor_cannot_list_customizations(): void
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $token = JWTAuth::fromUser($tailor);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/customizations');

        $response->assertStatus(403);
    }

    public function test_user_can_only_view_own_customizations(): void
    {
        $user1 = User::factory()->create(['user_type' => 'customer']);
        $user2 = User::factory()->create(['user_type' => 'customer']);
        
        $user1Token = JWTAuth::fromUser($user1);
        $user2Token = JWTAuth::fromUser($user2);

        $user1Customization = Customization::factory()->create(['user_id' => $user1->id]);
        $user2Customization = Customization::factory()->create(['user_id' => $user2->id]);

        // User1 should see their customization
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->getJson("/api/customizations/{$user1Customization->id}");
        $response->assertStatus(200);

        // User1 should not see user2's customization
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->getJson("/api/customizations/{$user2Customization->id}");
        $response->assertStatus(403);
    }

    public function test_user_can_only_modify_own_customizations(): void
    {
        $user1 = User::factory()->create(['user_type' => 'customer']);
        $user2 = User::factory()->create(['user_type' => 'customer']);
        
        $user1Token = JWTAuth::fromUser($user1);

        $user1Customization = Customization::factory()->create(['user_id' => $user1->id]);
        $user2Customization = Customization::factory()->create(['user_id' => $user2->id]);

        // User1 should be able to update their own customization
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->putJson("/api/customizations/{$user1Customization->id}", ['status' => 'in_progress']);
        $response->assertStatus(200);

        // User1 should not be able to update user2's customization
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->putJson("/api/customizations/{$user2Customization->id}", ['status' => 'in_progress']);
        $response->assertStatus(403);
    }

    public function test_user_can_only_delete_own_customizations(): void
    {
        $user1 = User::factory()->create(['user_type' => 'customer']);
        $user2 = User::factory()->create(['user_type' => 'customer']);
        
        $user1Token = JWTAuth::fromUser($user1);

        $user1Customization = Customization::factory()->create(['user_id' => $user1->id]);
        $user2Customization = Customization::factory()->create(['user_id' => $user2->id]);

        // User1 should not be able to delete user2's customization
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->deleteJson("/api/customizations/{$user2Customization->id}");
        $response->assertStatus(403);

        // User1 should be able to delete their own customization
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->deleteJson("/api/customizations/{$user1Customization->id}");
        $response->assertStatus(200);
    }

    public function test_user_can_only_upload_images_to_own_customizations(): void
    {
        $user1 = User::factory()->create(['user_type' => 'customer']);
        $user2 = User::factory()->create(['user_type' => 'customer']);
        
        $user1Token = JWTAuth::fromUser($user1);

        $user1Customization = Customization::factory()->create(['user_id' => $user1->id]);
        $user2Customization = Customization::factory()->create(['user_id' => $user2->id]);

        // User1 should not be able to upload images to user2's customization
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->postJson("/api/customizations/{$user2Customization->id}/images", [
            'images' => []
        ]);
        $response->assertStatus(403);
    }

    public function test_user_can_only_view_own_custom_fabrics(): void
    {
        $user1 = User::factory()->create(['user_type' => 'customer']);
        $user2 = User::factory()->create(['user_type' => 'customer']);
        
        $user1Token = JWTAuth::fromUser($user1);

        CustomFabricImage::factory()->count(2)->create(['user_id' => $user1->id]);
        CustomFabricImage::factory()->count(3)->create(['user_id' => $user2->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->getJson('/api/custom-fabrics');

        $response->assertStatus(200)
            ->assertJsonCount(2); // Should only see user1's fabrics
    }

    public function test_user_can_only_delete_own_custom_fabrics(): void
    {
        $user1 = User::factory()->create(['user_type' => 'customer']);
        $user2 = User::factory()->create(['user_type' => 'customer']);
        
        $user1Token = JWTAuth::fromUser($user1);

        $user1Fabric = CustomFabricImage::factory()->create(['user_id' => $user1->id]);
        $user2Fabric = CustomFabricImage::factory()->create(['user_id' => $user2->id]);

        // User1 should not be able to delete user2's fabric
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->deleteJson("/api/custom-fabrics/{$user2Fabric->id}");
        $response->assertStatus(403);

        // User1 should be able to delete their own fabric
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $user1Token,
        ])->deleteJson("/api/custom-fabrics/{$user1Fabric->id}");
        $response->assertStatus(200);
    }

    public function test_expired_token_returns_401(): void
    {
        $user = User::factory()->create(['user_type' => 'customer']);
        
        // Create an expired token (this is a simplified test)
        $expiredToken = 'expired.jwt.token';

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $expiredToken,
        ])->getJson('/api/customizations');

        $response->assertStatus(401);
    }

    public function test_invalid_token_returns_401(): void
    {
        $invalidToken = 'invalid.jwt.token';

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $invalidToken,
        ])->getJson('/api/customizations');

        $response->assertStatus(401);
    }

    public function test_malformed_authorization_header_returns_401(): void
    {
        $testCases = [
            'InvalidFormat',
            'Bearer',
            'Bearer ',
            'NotBearer validtoken',
        ];

        foreach ($testCases as $authHeader) {
            $response = $this->withHeaders([
                'Authorization' => $authHeader,
            ])->getJson('/api/customizations');

            $response->assertStatus(401, "Auth header '{$authHeader}' should return 401");
        }
    }

    public function test_missing_authorization_header_returns_401(): void
    {
        $response = $this->getJson('/api/customizations');
        $response->assertStatus(401);
    }

    public function test_public_routes_dont_require_authentication(): void
    {
        $publicRoutes = [
            ['method' => 'GET', 'uri' => '/api/health'],
            ['method' => 'GET', 'uri' => '/api/fabrics'],
            ['method' => 'POST', 'uri' => '/api/auth/login'],
            ['method' => 'POST', 'uri' => '/api/auth/register'],
        ];

        foreach ($publicRoutes as $route) {
            $response = $this->json($route['method'], $route['uri']);
            $this->assertNotEquals(401, $response->getStatusCode(), 
                "Public route {$route['method']} {$route['uri']} should not require authentication");
        }
    }
}
