<?php

namespace Tests\Feature;

use App\Models\CustomFabricImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class CustomFabricControllerTest extends TestCase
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

    public function test_upload_stores_fabric_image(): void
    {
        Storage::fake('public');
        
        $file = UploadedFile::fake()->image('fabric.jpg', 400, 300)->size(2000);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $file,
            'name' => 'My Custom Fabric',
            'description' => 'Beautiful custom fabric'
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'id',
                'name',
                'description',
                'tags',
                'image_link',
                'custom_fabric_image_id',
                'isCustom'
            ])
            ->assertJsonPath('name', 'My Custom Fabric')
            ->assertJsonPath('description', 'Beautiful custom fabric')
            ->assertJsonPath('isCustom', true);

        // Verify database record was created with correct file metadata
        $this->assertDatabaseHas('custom_fabric_images', [
            'user_id' => $this->user->id,
            'original_name' => 'fabric.jpg',
            'mime_type' => 'image/jpeg'
        ]);

        // Verify the file path was stored correctly
        $fabricImage = CustomFabricImage::first();
        $this->assertStringStartsWith('public/custom-fabrics/', $fabricImage->file_path);
        $this->assertStringEndsWith('.jpg', $fabricImage->file_path);
        $this->assertGreaterThan(0, $fabricImage->file_size);
    }

    public function test_upload_requires_authentication(): void
    {
        $file = UploadedFile::fake()->image('fabric.jpg', 400, 300);

        $response = $this->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $file,
            'name' => 'Test Fabric'
        ]);

        $response->assertStatus(401);
    }

    public function test_upload_validates_required_fields(): void
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['fabric_image', 'name']);
    }

    public function test_upload_validates_file_type(): void
    {
        $file = UploadedFile::fake()->create('document.pdf', 1000, 'application/pdf');

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $file,
            'name' => 'Test Fabric'
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['fabric_image']);
    }

    public function test_upload_validates_file_size(): void
    {
        $largeFile = UploadedFile::fake()->image('large.jpg', 1000, 1000)->size(6000); // 6MB

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $largeFile,
            'name' => 'Test Fabric'
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['fabric_image']);
    }

    public function test_upload_validates_image_dimensions(): void
    {
        $smallImage = UploadedFile::fake()->image('small.jpg', 100, 100); // Too small

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $smallImage,
            'name' => 'Test Fabric'
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['fabric_image']);
    }

    public function test_upload_validates_name_length(): void
    {
        $file = UploadedFile::fake()->image('fabric.jpg', 400, 300);

        // Test too long name
        $longName = str_repeat('a', 256);
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $file,
            'name' => $longName
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name']);

        // Test empty name
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $file,
            'name' => ''
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_upload_validates_description_length(): void
    {
        $file = UploadedFile::fake()->image('fabric.jpg', 400, 300);
        $longDescription = str_repeat('a', 1001);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/custom-fabrics/upload', [
            'fabric_image' => $file,
            'name' => 'Test Fabric',
            'description' => $longDescription
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['description']);
    }

    public function test_index_returns_user_custom_fabrics(): void
    {
        // Create custom fabric images for this user and another user
        $userFabrics = CustomFabricImage::factory()->count(3)->create(['user_id' => $this->user->id]);
        $otherFabrics = CustomFabricImage::factory()->count(2)->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/custom-fabrics');

        $response->assertStatus(200)
            ->assertJsonCount(3);

        // Verify all returned fabrics belong to the user
        $responseData = $response->json();
        foreach ($responseData as $fabric) {
            $this->assertTrue($fabric['isCustom']);
            $this->assertContains('Custom', $fabric['tags']);
            $this->assertContains('User Upload', $fabric['tags']);
        }
    }

    public function test_index_requires_authentication(): void
    {
        $response = $this->getJson('/api/custom-fabrics');
        $response->assertStatus(401);
    }

    public function test_destroy_deletes_custom_fabric(): void
    {
        Storage::fake('public');
        
        $fabricImage = CustomFabricImage::factory()->create(['user_id' => $this->user->id]);
        
        // Create a fake file to test deletion
        Storage::disk('public')->put(str_replace('public/', '', $fabricImage->file_path), 'fake content');

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->deleteJson("/api/custom-fabrics/{$fabricImage->id}");

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Custom fabric image deleted successfully');

        // Verify database record was deleted
        $this->assertDatabaseMissing('custom_fabric_images', ['id' => $fabricImage->id]);

        // Verify file was deleted
        Storage::disk('public')->assertMissing(str_replace('public/', '', $fabricImage->file_path));
    }

    public function test_destroy_denies_access_to_other_users_fabrics(): void
    {
        $otherUser = User::factory()->create(['user_type' => 'customer']);
        $fabricImage = CustomFabricImage::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->deleteJson("/api/custom-fabrics/{$fabricImage->id}");

        $response->assertStatus(403);
    }

    public function test_destroy_requires_authentication(): void
    {
        $fabricImage = CustomFabricImage::factory()->create();

        $response = $this->deleteJson("/api/custom-fabrics/{$fabricImage->id}");
        $response->assertStatus(401);
    }

    public function test_index_orders_by_creation_date(): void
    {
        // Create fabric images with specific timestamps
        $older = CustomFabricImage::factory()->create([
            'user_id' => $this->user->id,
            'created_at' => now()->subDays(2)
        ]);
        
        $newer = CustomFabricImage::factory()->create([
            'user_id' => $this->user->id,
            'created_at' => now()->subDays(1)
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/custom-fabrics');

        $response->assertStatus(200);
        
        $responseData = $response->json();
        
        // First item should be the newer one (DESC order)
        $this->assertEquals($newer->id, $responseData[0]['id']);
        $this->assertEquals($older->id, $responseData[1]['id']);
    }
}
