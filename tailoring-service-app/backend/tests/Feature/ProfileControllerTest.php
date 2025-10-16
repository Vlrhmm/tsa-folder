<?php

namespace Tests\Feature;

use App\Models\PortfolioImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    /** @test */
    public function tailor_can_view_their_profile()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $response = $this->actingAs($tailor, 'api')
            ->getJson('/api/profile');

        $response->assertStatus(200)
            ->assertJsonStructure(['user']);
    }

    /** @test */
    public function customer_can_view_their_profile()
    {
        $customer = User::factory()->create(['user_type' => 'customer']);

        $response = $this->actingAs($customer, 'api')
            ->getJson('/api/profile');

        $response->assertStatus(200)
            ->assertJsonStructure(['user']);
    }

    /** @test */
    public function unauthenticated_user_cannot_view_profile()
    {
        $response = $this->getJson('/api/profile');

        $response->assertStatus(401);
    }

    /** @test */
    public function tailor_can_update_their_profile()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $profileData = [
            'business_name' => 'Elegant Tailoring',
            'bio' => 'Expert tailor with 10 years of experience',
            'location' => 'New York, NY',
            'address' => '123 Fashion St, New York, NY 10001',
            'contact_phone' => '+1234567890',
            'years_of_experience' => 10,
            'tags' => ['Wedding Dresses', 'Alterations', 'Bespoke Suits']
        ];

        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile', $profileData);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Profile updated successfully']);

        $this->assertDatabaseHas('users', [
            'id' => $tailor->id,
            'business_name' => 'Elegant Tailoring',
            'bio' => 'Expert tailor with 10 years of experience',
            'years_of_experience' => 10
        ]);
    }

    /** @test */
    public function profile_update_validates_business_hours()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $profileData = [
            'business_hours' => [
                'monday' => '9:00 AM - 5:00 PM',
                'tuesday' => '9:00 AM - 5:00 PM',
                'wednesday' => 'Closed',
                'thursday' => '9:00 AM - 5:00 PM',
                'friday' => '9:00 AM - 5:00 PM',
                'saturday' => '10:00 AM - 3:00 PM',
                'sunday' => 'Closed'
            ]
        ];

        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile', $profileData);

        $response->assertStatus(200);

        $this->assertDatabaseHas('users', [
            'id' => $tailor->id,
        ]);

        $tailor->refresh();
        $this->assertEquals('9:00 AM - 5:00 PM', $tailor->business_hours['monday']);
        $this->assertEquals('Closed', $tailor->business_hours['wednesday']);
    }

    /** @test */
    public function profile_update_validates_tags_array()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $profileData = [
            'tags' => ['Wedding', 'Alterations', 'Suits']
        ];

        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile', $profileData);

        $response->assertStatus(200);

        $tailor->refresh();
        $this->assertCount(3, $tailor->tags);
        $this->assertContains('Wedding', $tailor->tags);
    }

    /** @test */
    public function profile_update_fails_with_too_many_tags()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $profileData = [
            'tags' => array_fill(0, 11, 'Tag') // 11 tags, limit is 10
        ];

        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile', $profileData);

        $response->assertStatus(422)
            ->assertJson(['error' => 'Validation failed'])
            ->assertJsonStructure(['error', 'messages']);
    }

    /** @test */
    public function profile_update_validates_years_of_experience()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // Test negative years
        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile', ['years_of_experience' => -5]);

        $response->assertStatus(422)
            ->assertJson(['error' => 'Validation failed']);

        // Test too many years
        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile', ['years_of_experience' => 101]);

        $response->assertStatus(422)
            ->assertJson(['error' => 'Validation failed']);
    }

    /** @test */
    public function profile_update_validates_bio_length()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $longBio = str_repeat('a', 2001); // Over 2000 characters

        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile', ['bio' => $longBio]);

        $response->assertStatus(422)
            ->assertJson(['error' => 'Validation failed']);
    }

    /** @test */
    public function tailor_can_upload_profile_image()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $file = UploadedFile::fake()->image('profile.jpg', 600, 600);

        $response = $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/profile-image', [
                'profile_image' => $file
            ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['message', 'profile_image', 'profile_image_url']);

        $tailor->refresh();
        $this->assertNotNull($tailor->profile_image);

        Storage::disk('public')->assertExists($tailor->profile_image);
    }

    /** @test */
    public function profile_image_upload_deletes_old_image()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // Upload first image
        $oldFile = UploadedFile::fake()->image('old-profile.jpg');
        $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/profile-image', ['profile_image' => $oldFile]);

        $tailor->refresh();
        $oldImagePath = $tailor->profile_image;

        // Upload new image
        $newFile = UploadedFile::fake()->image('new-profile.jpg');
        $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/profile-image', ['profile_image' => $newFile]);

        $tailor->refresh();

        // Old image should be deleted
        Storage::disk('public')->assertMissing($oldImagePath);
        // New image should exist
        Storage::disk('public')->assertExists($tailor->profile_image);
    }

    /** @test */
    public function profile_image_upload_validates_file_type()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $file = UploadedFile::fake()->create('document.pdf', 100);

        $response = $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/profile-image', ['profile_image' => $file]);

        $response->assertStatus(422)
            ->assertJson(['error' => 'Validation failed']);
    }

    /** @test */
    public function profile_image_upload_validates_file_size()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // File larger than 2MB
        $file = UploadedFile::fake()->image('large.jpg')->size(3000);

        $response = $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/profile-image', ['profile_image' => $file]);

        $response->assertStatus(422)
            ->assertJson(['error' => 'Validation failed']);
    }

    /** @test */
    public function tailor_can_upload_portfolio_image()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $file = UploadedFile::fake()->image('portfolio.jpg', 800, 600);

        $response = $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/portfolio', [
                'image' => $file,
                'title' => 'Wedding Dress Design'
            ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'message',
                'portfolio_image' => [
                    'id',
                    'user_id',
                    'image_path',
                    'title',
                    'order',
                    'image_url'
                ]
            ]);

        $this->assertDatabaseHas('portfolio_images', [
            'user_id' => $tailor->id,
            'title' => 'Wedding Dress Design',
            'order' => 1
        ]);
    }

    /** @test */
    public function portfolio_image_order_increments_automatically()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // Upload first image
        $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/portfolio', [
                'image' => UploadedFile::fake()->image('image1.jpg'),
                'title' => 'Image 1'
            ]);

        // Upload second image
        $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/portfolio', [
                'image' => UploadedFile::fake()->image('image2.jpg'),
                'title' => 'Image 2'
            ]);

        $images = PortfolioImage::where('user_id', $tailor->id)->orderBy('order')->get();

        $this->assertEquals(1, $images[0]->order);
        $this->assertEquals(2, $images[1]->order);
    }

    /** @test */
    public function portfolio_image_upload_enforces_maximum_limit()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // Create 20 portfolio images
        for ($i = 0; $i < 20; $i++) {
            PortfolioImage::create([
                'user_id' => $tailor->id,
                'image_path' => "portfolios/{$tailor->id}/image{$i}.jpg",
                'title' => "Image {$i}",
                'order' => $i + 1
            ]);
        }

        // Try to upload 21st image
        $response = $this->actingAs($tailor, 'api')
            ->postJson('/api/profile/portfolio', [
                'image' => UploadedFile::fake()->image('image21.jpg')
            ]);

        $response->assertStatus(422)
            ->assertJson(['error' => 'Maximum portfolio images limit reached (20)']);
    }

    /** @test */
    public function tailor_can_delete_their_portfolio_image()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $portfolioImage = PortfolioImage::create([
            'user_id' => $tailor->id,
            'image_path' => "portfolios/{$tailor->id}/test.jpg",
            'title' => 'Test Image',
            'order' => 1
        ]);

        // Create the file in storage
        Storage::disk('public')->put($portfolioImage->image_path, 'dummy content');

        $response = $this->actingAs($tailor, 'api')
            ->deleteJson("/api/profile/portfolio/{$portfolioImage->id}");

        $response->assertStatus(200)
            ->assertJson(['message' => 'Portfolio image deleted successfully']);

        $this->assertDatabaseMissing('portfolio_images', ['id' => $portfolioImage->id]);
        Storage::disk('public')->assertMissing($portfolioImage->image_path);
    }

    /** @test */
    public function tailor_cannot_delete_another_tailors_portfolio_image()
    {
        $tailor1 = User::factory()->create(['user_type' => 'tailor']);
        $tailor2 = User::factory()->create(['user_type' => 'tailor']);

        $portfolioImage = PortfolioImage::create([
            'user_id' => $tailor2->id,
            'image_path' => "portfolios/{$tailor2->id}/test.jpg",
            'title' => 'Test Image',
            'order' => 1
        ]);

        $response = $this->actingAs($tailor1, 'api')
            ->deleteJson("/api/profile/portfolio/{$portfolioImage->id}");

        $response->assertStatus(403)
            ->assertJson(['error' => 'Unauthorized']);

        $this->assertDatabaseHas('portfolio_images', ['id' => $portfolioImage->id]);
    }

    /** @test */
    public function tailor_can_reorder_portfolio_images()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $image1 = PortfolioImage::create([
            'user_id' => $tailor->id,
            'image_path' => "portfolios/{$tailor->id}/image1.jpg",
            'order' => 1
        ]);

        $image2 = PortfolioImage::create([
            'user_id' => $tailor->id,
            'image_path' => "portfolios/{$tailor->id}/image2.jpg",
            'order' => 2
        ]);

        $image3 = PortfolioImage::create([
            'user_id' => $tailor->id,
            'image_path' => "portfolios/{$tailor->id}/image3.jpg",
            'order' => 3
        ]);

        // Reorder: swap image1 and image3
        $response = $this->actingAs($tailor, 'api')
            ->putJson('/api/profile/portfolio/reorder', [
                'images' => [
                    ['id' => $image3->id, 'order' => 1],
                    ['id' => $image2->id, 'order' => 2],
                    ['id' => $image1->id, 'order' => 3],
                ]
            ]);

        $response->assertStatus(200);

        $image1->refresh();
        $image2->refresh();
        $image3->refresh();

        $this->assertEquals(3, $image1->order);
        $this->assertEquals(2, $image2->order);
        $this->assertEquals(1, $image3->order);
    }

    /** @test */
    public function tailor_can_update_portfolio_image_title()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $portfolioImage = PortfolioImage::create([
            'user_id' => $tailor->id,
            'image_path' => "portfolios/{$tailor->id}/test.jpg",
            'title' => 'Original Title',
            'order' => 1
        ]);

        $response = $this->actingAs($tailor, 'api')
            ->putJson("/api/profile/portfolio/{$portfolioImage->id}/title", [
                'title' => 'Updated Title'
            ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Portfolio image title updated successfully']);

        $portfolioImage->refresh();
        $this->assertEquals('Updated Title', $portfolioImage->title);
    }

    /** @test */
    public function tailor_cannot_update_another_tailors_portfolio_image_title()
    {
        $tailor1 = User::factory()->create(['user_type' => 'tailor']);
        $tailor2 = User::factory()->create(['user_type' => 'tailor']);

        $portfolioImage = PortfolioImage::create([
            'user_id' => $tailor2->id,
            'image_path' => "portfolios/{$tailor2->id}/test.jpg",
            'title' => 'Original Title',
            'order' => 1
        ]);

        $response = $this->actingAs($tailor1, 'api')
            ->putJson("/api/profile/portfolio/{$portfolioImage->id}/title", [
                'title' => 'Hacked Title'
            ]);

        $response->assertStatus(403);

        $portfolioImage->refresh();
        $this->assertEquals('Original Title', $portfolioImage->title);
    }
}
