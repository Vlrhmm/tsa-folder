<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\PortfolioImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TailorControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    /** @test */
    public function it_lists_all_tailors_with_pagination()
    {
        // Create 15 tailors
        User::factory()->count(15)->create(['user_type' => 'tailor']);

        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'tailors' => [
                    '*' => [
                        'id',
                        'name',
                        'business_name',
                        'bio',
                        'location',
                        'address',
                        'contact_phone',
                        'years_of_experience',
                        'tags',
                        'rating',
                        'review_count',
                        'profile_image_url',
                        'portfolio_images',
                        'completed_orders_count',
                        'member_since',
                        'business_hours',
                    ]
                ],
                'pagination' => [
                    'total',
                    'per_page',
                    'current_page',
                    'last_page',
                    'from',
                    'to',
                ]
            ]);

        // Check pagination defaults (12 per page)
        $this->assertEquals(12, count($response->json('tailors')));
        $this->assertEquals(15, $response->json('pagination.total'));
        $this->assertEquals(12, $response->json('pagination.per_page'));
        $this->assertEquals(2, $response->json('pagination.last_page'));
    }

    /** @test */
    public function it_returns_only_users_with_tailor_type()
    {
        User::factory()->count(3)->create(['user_type' => 'tailor']);
        User::factory()->count(5)->create(['user_type' => 'customer']);

        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200);
        $this->assertEquals(3, count($response->json('tailors')));
        $this->assertEquals(3, $response->json('pagination.total'));
    }

    /** @test */
    public function it_includes_portfolio_images_in_response()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // Create portfolio images
        PortfolioImage::factory()->count(3)->create([
            'user_id' => $tailor->id,
        ]);

        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200);
        $tailorData = $response->json('tailors.0');

        $this->assertArrayHasKey('portfolio_images', $tailorData);
        $this->assertCount(3, $tailorData['portfolio_images']);
        $this->assertArrayHasKey('id', $tailorData['portfolio_images'][0]);
        $this->assertArrayHasKey('image_url', $tailorData['portfolio_images'][0]);
        $this->assertArrayHasKey('title', $tailorData['portfolio_images'][0]);
        $this->assertArrayHasKey('order', $tailorData['portfolio_images'][0]);
    }

    /** @test */
    public function it_returns_empty_array_when_no_tailors_exist()
    {
        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200)
            ->assertJson([
                'tailors' => [],
                'pagination' => [
                    'total' => 0,
                ]
            ]);
    }

    /** @test */
    public function it_searches_by_name()
    {
        User::factory()->create(['user_type' => 'tailor', 'name' => 'John Smith']);
        User::factory()->create(['user_type' => 'tailor', 'name' => 'Jane Doe']);
        User::factory()->create(['user_type' => 'tailor', 'name' => 'Bob Johnson']);

        $response = $this->getJson('/api/tailors?search=john');

        $response->assertStatus(200);
        $this->assertEquals(2, count($response->json('tailors')));

        $names = collect($response->json('tailors'))->pluck('name')->toArray();
        $this->assertContains('John Smith', $names);
        $this->assertContains('Bob Johnson', $names);
    }

    /** @test */
    public function it_searches_by_business_name()
    {
        User::factory()->create(['user_type' => 'tailor', 'business_name' => 'Elite Tailoring']);
        User::factory()->create(['user_type' => 'tailor', 'business_name' => 'Modern Suits']);
        User::factory()->create(['user_type' => 'tailor', 'business_name' => 'Elite Fashion']);

        $response = $this->getJson('/api/tailors?search=elite');

        $response->assertStatus(200);
        $this->assertEquals(2, count($response->json('tailors')));
    }

    /** @test */
    public function search_is_case_insensitive()
    {
        User::factory()->create(['user_type' => 'tailor', 'name' => 'John Smith']);

        $response1 = $this->getJson('/api/tailors?search=JOHN');
        $response2 = $this->getJson('/api/tailors?search=john');
        $response3 = $this->getJson('/api/tailors?search=JoHn');

        $response1->assertStatus(200);
        $response2->assertStatus(200);
        $response3->assertStatus(200);

        $this->assertEquals(1, count($response1->json('tailors')));
        $this->assertEquals(1, count($response2->json('tailors')));
        $this->assertEquals(1, count($response3->json('tailors')));
    }

    /** @test */
    public function it_returns_empty_for_no_search_matches()
    {
        User::factory()->create(['user_type' => 'tailor', 'name' => 'John Smith']);

        $response = $this->getJson('/api/tailors?search=NonexistentName');

        $response->assertStatus(200);
        $this->assertEquals(0, count($response->json('tailors')));
    }

    /** @test */
    public function it_filters_by_location()
    {
        User::factory()->create(['user_type' => 'tailor', 'location' => 'New York, NY']);
        User::factory()->create(['user_type' => 'tailor', 'location' => 'Los Angeles, CA']);
        User::factory()->create(['user_type' => 'tailor', 'location' => 'New York, NY']);

        $response = $this->getJson('/api/tailors?location=New York');

        $response->assertStatus(200);
        $this->assertEquals(2, count($response->json('tailors')));
    }

    /** @test */
    public function location_filter_is_partial_match()
    {
        User::factory()->create(['user_type' => 'tailor', 'location' => 'New York, NY']);

        $response = $this->getJson('/api/tailors?location=York');

        $response->assertStatus(200);
        $this->assertEquals(1, count($response->json('tailors')));
    }

    /** @test */
    public function it_filters_by_single_specialty_tag()
    {
        User::factory()->create([
            'user_type' => 'tailor',
            'tags' => ['Wedding Dresses', 'Alterations']
        ]);
        User::factory()->create([
            'user_type' => 'tailor',
            'tags' => ['Suits', 'Formal Wear']
        ]);
        User::factory()->create([
            'user_type' => 'tailor',
            'tags' => ['Wedding Dresses', 'Formal Wear']
        ]);

        $response = $this->getJson('/api/tailors?specialty[]=Wedding Dresses');

        $response->assertStatus(200);
        $this->assertEquals(2, count($response->json('tailors')));
    }

    /** @test */
    public function it_filters_by_multiple_specialty_tags()
    {
        User::factory()->create([
            'user_type' => 'tailor',
            'tags' => ['Wedding Dresses', 'Alterations', 'Suits']
        ]);
        User::factory()->create([
            'user_type' => 'tailor',
            'tags' => ['Wedding Dresses', 'Formal Wear']
        ]);
        User::factory()->create([
            'user_type' => 'tailor',
            'tags' => ['Suits', 'Casual Wear']
        ]);

        $response = $this->getJson('/api/tailors?specialty[]=Wedding Dresses&specialty[]=Suits');

        $response->assertStatus(200);
        // Should return only the tailor that has both tags
        $this->assertEquals(1, count($response->json('tailors')));
    }

    /** @test */
    public function it_filters_by_minimum_rating()
    {
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.8]);
        User::factory()->create(['user_type' => 'tailor', 'rating' => 3.5]);
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.2]);
        User::factory()->create(['user_type' => 'tailor', 'rating' => null]);

        $response = $this->getJson('/api/tailors?min_rating=4.0');

        $response->assertStatus(200);
        $this->assertEquals(2, count($response->json('tailors')));

        $ratings = collect($response->json('tailors'))
            ->pluck('rating')
            ->map(fn($r) => (float)$r)
            ->toArray();

        foreach ($ratings as $rating) {
            $this->assertGreaterThanOrEqual(4.0, $rating);
        }
    }

    /** @test */
    public function it_combines_multiple_filters()
    {
        User::factory()->create([
            'user_type' => 'tailor',
            'location' => 'New York, NY',
            'tags' => ['Wedding Dresses'],
            'rating' => 4.5,
        ]);
        User::factory()->create([
            'user_type' => 'tailor',
            'location' => 'New York, NY',
            'tags' => ['Suits'],
            'rating' => 4.5,
        ]);
        User::factory()->create([
            'user_type' => 'tailor',
            'location' => 'Los Angeles, CA',
            'tags' => ['Wedding Dresses'],
            'rating' => 4.5,
        ]);
        User::factory()->create([
            'user_type' => 'tailor',
            'location' => 'New York, NY',
            'tags' => ['Wedding Dresses'],
            'rating' => 3.5,
        ]);

        $response = $this->getJson('/api/tailors?location=New York&specialty[]=Wedding Dresses&min_rating=4.0');

        $response->assertStatus(200);
        $this->assertEquals(1, count($response->json('tailors')));
    }

    /** @test */
    public function it_sorts_by_rating_descending_by_default()
    {
        User::factory()->create(['user_type' => 'tailor', 'rating' => 3.5, 'name' => 'Tailor C']);
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.8, 'name' => 'Tailor A']);
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.2, 'name' => 'Tailor B']);

        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200);
        $tailors = $response->json('tailors');

        $this->assertEquals(4.8, (float)$tailors[0]['rating']);
        $this->assertEquals(4.2, (float)$tailors[1]['rating']);
        $this->assertEquals(3.5, (float)$tailors[2]['rating']);
    }

    /** @test */
    public function it_sorts_by_rating_ascending()
    {
        User::factory()->create(['user_type' => 'tailor', 'rating' => 3.5]);
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.8]);
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.2]);

        $response = $this->getJson('/api/tailors?sort_by=rating&sort_order=asc');

        $response->assertStatus(200);
        $tailors = $response->json('tailors');

        $this->assertEquals(3.5, (float)$tailors[0]['rating']);
        $this->assertEquals(4.2, (float)$tailors[1]['rating']);
        $this->assertEquals(4.8, (float)$tailors[2]['rating']);
    }

    /** @test */
    public function it_sorts_by_review_count()
    {
        User::factory()->create(['user_type' => 'tailor', 'review_count' => 50]);
        User::factory()->create(['user_type' => 'tailor', 'review_count' => 150]);
        User::factory()->create(['user_type' => 'tailor', 'review_count' => 100]);

        $response = $this->getJson('/api/tailors?sort_by=review_count&sort_order=desc');

        $response->assertStatus(200);
        $tailors = $response->json('tailors');

        $this->assertEquals(150, $tailors[0]['review_count']);
        $this->assertEquals(100, $tailors[1]['review_count']);
        $this->assertEquals(50, $tailors[2]['review_count']);
    }

    /** @test */
    public function it_sorts_by_created_at_newest_first()
    {
        $old = User::factory()->create([
            'user_type' => 'tailor',
            'created_at' => now()->subDays(10)
        ]);
        $newest = User::factory()->create([
            'user_type' => 'tailor',
            'created_at' => now()
        ]);
        $middle = User::factory()->create([
            'user_type' => 'tailor',
            'created_at' => now()->subDays(5)
        ]);

        $response = $this->getJson('/api/tailors?sort_by=created_at&sort_order=desc');

        $response->assertStatus(200);
        $tailors = $response->json('tailors');

        $this->assertEquals($newest->id, $tailors[0]['id']);
        $this->assertEquals($middle->id, $tailors[1]['id']);
        $this->assertEquals($old->id, $tailors[2]['id']);
    }

    /** @test */
    public function it_sorts_by_name_alphabetically()
    {
        User::factory()->create(['user_type' => 'tailor', 'name' => 'Charlie Brown']);
        User::factory()->create(['user_type' => 'tailor', 'name' => 'Alice Smith']);
        User::factory()->create(['user_type' => 'tailor', 'name' => 'Bob Johnson']);

        $response = $this->getJson('/api/tailors?sort_by=name&sort_order=asc');

        $response->assertStatus(200);
        $tailors = $response->json('tailors');

        $this->assertEquals('Alice Smith', $tailors[0]['name']);
        $this->assertEquals('Bob Johnson', $tailors[1]['name']);
        $this->assertEquals('Charlie Brown', $tailors[2]['name']);
    }

    /** @test */
    public function it_handles_null_ratings_when_sorting()
    {
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.5, 'name' => 'A']);
        User::factory()->create(['user_type' => 'tailor', 'rating' => null, 'name' => 'B']);
        User::factory()->create(['user_type' => 'tailor', 'rating' => 4.0, 'name' => 'C']);

        $response = $this->getJson('/api/tailors?sort_by=rating&sort_order=desc');

        $response->assertStatus(200);
        $tailors = $response->json('tailors');

        // Null ratings should appear last
        $this->assertEquals(4.5, (float)$tailors[0]['rating']);
        $this->assertEquals(4.0, (float)$tailors[1]['rating']);
        $this->assertNull($tailors[2]['rating']);
    }

    /** @test */
    public function it_supports_custom_per_page_pagination()
    {
        User::factory()->count(20)->create(['user_type' => 'tailor']);

        $response = $this->getJson('/api/tailors?per_page=5');

        $response->assertStatus(200);
        $this->assertEquals(5, count($response->json('tailors')));
        $this->assertEquals(5, $response->json('pagination.per_page'));
        $this->assertEquals(4, $response->json('pagination.last_page'));
    }

    /** @test */
    public function it_navigates_to_different_pages()
    {
        User::factory()->count(20)->create(['user_type' => 'tailor']);

        $response = $this->getJson('/api/tailors?per_page=5&page=2');

        $response->assertStatus(200);
        $this->assertEquals(5, count($response->json('tailors')));
        $this->assertEquals(2, $response->json('pagination.current_page'));
        $this->assertEquals(6, $response->json('pagination.from'));
        $this->assertEquals(10, $response->json('pagination.to'));
    }

    /** @test */
    public function pagination_metadata_is_correct()
    {
        User::factory()->count(25)->create(['user_type' => 'tailor']);

        $response = $this->getJson('/api/tailors?per_page=10&page=2');

        $response->assertStatus(200)
            ->assertJson([
                'pagination' => [
                    'total' => 25,
                    'per_page' => 10,
                    'current_page' => 2,
                    'last_page' => 3,
                    'from' => 11,
                    'to' => 20,
                ]
            ]);
    }

    /** @test */
    public function profile_image_url_is_properly_formatted()
    {
        $tailor = User::factory()->create([
            'user_type' => 'tailor',
            'profile_image' => 'profiles/test.jpg'
        ]);

        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200);
        $tailorData = $response->json('tailors.0');

        $this->assertNotNull($tailorData['profile_image_url']);
        $this->assertStringContainsString('profiles/test.jpg', $tailorData['profile_image_url']);
    }

    /** @test */
    public function portfolio_images_are_ordered_correctly()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        PortfolioImage::factory()->create([
            'user_id' => $tailor->id,
            'order' => 2,
            'title' => 'Second'
        ]);
        PortfolioImage::factory()->create([
            'user_id' => $tailor->id,
            'order' => 0,
            'title' => 'First'
        ]);
        PortfolioImage::factory()->create([
            'user_id' => $tailor->id,
            'order' => 1,
            'title' => 'Third'
        ]);

        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200);
        $portfolioImages = $response->json('tailors.0.portfolio_images');

        $this->assertEquals('First', $portfolioImages[0]['title']);
        $this->assertEquals('Third', $portfolioImages[1]['title']);
        $this->assertEquals('Second', $portfolioImages[2]['title']);
    }

    /** @test */
    public function completed_orders_count_is_accurate()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);
        $customer = User::factory()->create(['user_type' => 'customer']);

        // Create orders with different statuses
        Order::factory()->count(3)->create([
            'tailor_id' => $tailor->id,
            'customer_id' => $customer->id,
            'status' => 'completed'
        ]);
        Order::factory()->count(2)->create([
            'tailor_id' => $tailor->id,
            'customer_id' => $customer->id,
            'status' => 'in_progress'
        ]);
        Order::factory()->count(1)->create([
            'tailor_id' => $tailor->id,
            'customer_id' => $customer->id,
            'status' => 'pending'
        ]);

        $response = $this->getJson('/api/tailors');

        $response->assertStatus(200);
        $tailorData = $response->json('tailors.0');

        $this->assertEquals(3, $tailorData['completed_orders_count']);
    }

    /** @test */
    public function it_validates_min_rating_parameter()
    {
        $response = $this->getJson('/api/tailors?min_rating=10');

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['min_rating']);
    }

    /** @test */
    public function it_validates_sort_by_parameter()
    {
        $response = $this->getJson('/api/tailors?sort_by=invalid_field');

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['sort_by']);
    }

    /** @test */
    public function it_validates_sort_order_parameter()
    {
        $response = $this->getJson('/api/tailors?sort_order=invalid_order');

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['sort_order']);
    }

    /** @test */
    public function it_validates_per_page_parameter_max_limit()
    {
        $response = $this->getJson('/api/tailors?per_page=100');

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['per_page']);
    }
}
