<?php

namespace Tests\Feature;

use App\Models\Customization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class CustomizationControllerTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected $user;
    protected $token;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create([
            'user_type' => 'customer'
        ]);
        
        $this->token = JWTAuth::fromUser($this->user);
    }

    public function test_index_returns_user_customizations(): void
    {
        // Create customizations for this user and another user
        $userCustomizations = Customization::factory()->count(3)->create(['user_id' => $this->user->id]);
        $otherCustomizations = Customization::factory()->count(2)->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/customizations');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('total', 3);

        // Verify only user's customizations are returned
        $returnedIds = collect($response->json('data'))->pluck('id')->toArray();
        $expectedIds = $userCustomizations->pluck('id')->toArray();
        
        $this->assertEquals(sort($expectedIds), sort($returnedIds));
    }

    public function test_index_requires_authentication(): void
    {
        $response = $this->getJson('/api/customizations');
        $response->assertStatus(401);
    }

    public function test_store_creates_customization(): void
    {
        $customizationData = [
            'name' => 'Evening Dress',
            'outfit_type' => 'dress',
            'sleeves' => 'long',
            'neckline' => 'v-neck',
            'color' => '#FF0000',
            'measurements' => [
                'bust' => 36,
                'waist' => 28,
                'hips' => 38,
                'length' => 60
            ],
            'fabric_data' => [
                'name' => 'Silk',
                'description' => 'Elegant silk fabric',
                'tags' => ['Smooth', 'Elegant'],
                'image_link' => 'https://example.com/silk.jpg',
                'isCustom' => false
            ],
            'notes' => 'Special occasion dress'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/customizations', $customizationData);

        $response->assertStatus(201)
            ->assertJsonPath('name', 'Evening Dress')
            ->assertJsonPath('outfit_type', 'dress')
            ->assertJsonPath('user_id', $this->user->id);

        $this->assertDatabaseHas('customizations', [
            'name' => 'Evening Dress',
            'user_id' => $this->user->id
        ]);
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/customizations', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'outfit_type', 'color', 'measurements', 'fabric_data']);
    }

    public function test_store_validates_outfit_type(): void
    {
        $customizationData = [
            'name' => 'Test',
            'outfit_type' => 'invalid_type',
            'color' => '#FF0000',
            'measurements' => ['bust' => 36],
            'fabric_data' => ['name' => 'Test']
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/customizations', $customizationData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['outfit_type']);
    }

    public function test_store_validates_color_format(): void
    {
        $customizationData = [
            'name' => 'Test',
            'outfit_type' => 'dress',
            'color' => 'invalid_color',
            'measurements' => ['bust' => 36],
            'fabric_data' => ['name' => 'Test']
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/customizations', $customizationData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['color']);
    }

    public function test_show_returns_customization(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson("/api/customizations/{$customization->id}");

        $response->assertStatus(200)
            ->assertJsonPath('id', $customization->id)
            ->assertJsonPath('name', $customization->name);
    }

    public function test_show_denies_access_to_other_users_customizations(): void
    {
        $otherUser = User::factory()->create(['user_type' => 'customer']);
        $customization = Customization::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson("/api/customizations/{$customization->id}");

        $response->assertStatus(403);
    }

    public function test_update_modifies_customization(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->user->id]);

        $updateData = [
            'status' => 'in_progress',
            'notes' => 'Updated notes'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->putJson("/api/customizations/{$customization->id}", $updateData);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'in_progress')
            ->assertJsonPath('notes', 'Updated notes');

        $this->assertDatabaseHas('customizations', [
            'id' => $customization->id,
            'status' => 'in_progress',
            'notes' => 'Updated notes'
        ]);
    }

    public function test_update_denies_access_to_other_users_customizations(): void
    {
        $otherUser = User::factory()->create(['user_type' => 'customer']);
        $customization = Customization::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->putJson("/api/customizations/{$customization->id}", ['status' => 'completed']);

        $response->assertStatus(403);
    }

    public function test_destroy_deletes_customization(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->deleteJson("/api/customizations/{$customization->id}");

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Customization deleted successfully');

        $this->assertDatabaseMissing('customizations', ['id' => $customization->id]);
    }

    public function test_destroy_denies_access_to_other_users_customizations(): void
    {
        $otherUser = User::factory()->create(['user_type' => 'customer']);
        $customization = Customization::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->deleteJson("/api/customizations/{$customization->id}");

        $response->assertStatus(403);
    }

    public function test_upload_images_stores_files(): void
    {
        Storage::fake('public');
        
        $customization = Customization::factory()->create(['user_id' => $this->user->id]);
        
        $file1 = UploadedFile::fake()->image('image1.jpg', 300, 200)->size(1000);
        $file2 = UploadedFile::fake()->image('image2.png', 400, 300)->size(1500);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson("/api/customizations/{$customization->id}/images", [
            'images' => [$file1, $file2]
        ]);

        $response->assertStatus(200);

        // Verify files were stored
        $this->assertCount(2, $customization->fresh()->images);
        
        // Verify image records were created with correct file metadata  
        $images = $customization->fresh()->images;
        $this->assertCount(2, $images);
        
        foreach ($images as $image) {
            $this->assertStringStartsWith('public/customizations/', $image->file_path);
            $this->assertGreaterThan(0, $image->file_size);
            $this->assertContains($image->mime_type, ['image/jpeg', 'image/png']);
        }
    }

    public function test_upload_images_validates_file_count(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->user->id]);
        
        $files = [];
        for ($i = 0; $i < 11; $i++) {
            $files[] = UploadedFile::fake()->image("image{$i}.jpg", 300, 200)->size(1000);
        }

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson("/api/customizations/{$customization->id}/images", [
            'images' => $files
        ]);

        $response->assertStatus(422);
    }

    public function test_upload_images_validates_file_size(): void
    {
        $customization = Customization::factory()->create(['user_id' => $this->user->id]);
        
        $largeFile = UploadedFile::fake()->image('large.jpg', 1000, 1000)->size(6000); // 6MB

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson("/api/customizations/{$customization->id}/images", [
            'images' => [$largeFile]
        ]);

        $response->assertStatus(422);
    }

    public function test_tailor_cannot_create_customizations(): void
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $tailorToken = JWTAuth::fromUser($tailor);

        $customizationData = [
            'name' => 'Test',
            'outfit_type' => 'dress',
            'color' => '#FF0000',
            'measurements' => ['bust' => 36],
            'fabric_data' => ['name' => 'Test']
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $tailorToken,
        ])->postJson('/api/customizations', $customizationData);

        $response->assertStatus(403);
    }

    public function test_index_filters_by_status(): void
    {
        Customization::factory()->create(['user_id' => $this->user->id, 'status' => 'draft']);
        Customization::factory()->create(['user_id' => $this->user->id, 'status' => 'in_progress']);
        Customization::factory()->create(['user_id' => $this->user->id, 'status' => 'completed']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/customizations?status=draft');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data');
        
        $this->assertEquals('draft', $response->json('data.0.status'));
    }

    public function test_index_filters_by_outfit_type(): void
    {
        Customization::factory()->create(['user_id' => $this->user->id, 'outfit_type' => 'dress']);
        Customization::factory()->create(['user_id' => $this->user->id, 'outfit_type' => 'blouse']);
        Customization::factory()->create(['user_id' => $this->user->id, 'outfit_type' => 'skirt']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/customizations?outfit_type=dress');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data');
        
        $this->assertEquals('dress', $response->json('data.0.outfit_type'));
    }
}
