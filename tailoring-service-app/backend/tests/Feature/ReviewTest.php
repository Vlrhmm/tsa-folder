<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    protected function actingAsCustomer(): User
    {
        $user = User::factory()->create(['user_type' => 'customer']);
        $this->actingAs($user, 'api');
        return $user;
    }

    protected function actingAsTailor(): User
    {
        $user = User::factory()->create(['user_type' => 'tailor']);
        $this->actingAs($user, 'api');
        return $user;
    }

    /** @test */
    public function customer_can_create_review_for_completed_order()
    {
        $customer = $this->actingAsCustomer();
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $order = Order::factory()->create([
            'customer_id' => $customer->id,
            'tailor_id' => $tailor->id,
            'status' => 'completed',
        ]);

        $response = $this->postJson("/api/orders/{$order->id}/reviews", [
            'rating' => 5,
            'review_text' => 'Excellent work! Very satisfied.',
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'message' => 'Review created successfully.',
            ]);

        $this->assertDatabaseHas('reviews', [
            'order_id' => $order->id,
            'user_id' => $customer->id,
            'tailor_id' => $tailor->id,
            'rating' => 5,
            'review_text' => 'Excellent work! Very satisfied.',
        ]);
    }

    /** @test */
    public function cannot_review_non_completed_order()
    {
        $customer = $this->actingAsCustomer();
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $order = Order::factory()->create([
            'customer_id' => $customer->id,
            'tailor_id' => $tailor->id,
            'status' => 'pending',
        ]);

        $response = $this->postJson("/api/orders/{$order->id}/reviews", [
            'rating' => 5,
            'review_text' => 'Great work!',
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'You can only review completed orders.',
            ]);
    }

    /** @test */
    public function cannot_create_duplicate_review_for_same_order()
    {
        $customer = $this->actingAsCustomer();
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $order = Order::factory()->create([
            'customer_id' => $customer->id,
            'tailor_id' => $tailor->id,
            'status' => 'completed',
        ]);

        // Create first review
        Review::factory()->create([
            'order_id' => $order->id,
            'user_id' => $customer->id,
            'tailor_id' => $tailor->id,
        ]);

        // Attempt to create second review
        $response = $this->postJson("/api/orders/{$order->id}/reviews", [
            'rating' => 5,
            'review_text' => 'Another review',
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'message' => 'This order has already been reviewed.',
            ]);
    }

    /** @test */
    public function only_order_customer_can_review()
    {
        $customer = $this->actingAsCustomer();
        $anotherCustomer = User::factory()->create(['user_type' => 'customer']);
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $order = Order::factory()->create([
            'customer_id' => $anotherCustomer->id,
            'tailor_id' => $tailor->id,
            'status' => 'completed',
        ]);

        $response = $this->postJson("/api/orders/{$order->id}/reviews", [
            'rating' => 5,
            'review_text' => 'Great!',
        ]);

        $response->assertStatus(403)
            ->assertJson([
                'message' => 'You can only review your own orders.',
            ]);
    }

    /** @test */
    public function rating_must_be_between_1_and_5()
    {
        $customer = $this->actingAsCustomer();
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $order = Order::factory()->create([
            'customer_id' => $customer->id,
            'tailor_id' => $tailor->id,
            'status' => 'completed',
        ]);

        // Test rating below 1
        $response = $this->postJson("/api/orders/{$order->id}/reviews", [
            'rating' => 0,
            'review_text' => 'Bad',
        ]);
        $response->assertStatus(422);

        // Test rating above 5
        $response = $this->postJson("/api/orders/{$order->id}/reviews", [
            'rating' => 6,
            'review_text' => 'Too good',
        ]);
        $response->assertStatus(422);
    }

    /** @test */
    public function can_fetch_reviews_for_tailor()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // Create multiple reviews for tailor
        Review::factory()->count(3)->create([
            'tailor_id' => $tailor->id,
        ]);

        // Create review for another tailor (should not be included)
        Review::factory()->create();

        $response = $this->getJson("/api/tailors/{$tailor->id}/reviews");

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data');
    }

    /** @test */
    public function can_get_tailor_average_rating()
    {
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        // Create reviews with different ratings
        Review::factory()->create(['tailor_id' => $tailor->id, 'rating' => 5]);
        Review::factory()->create(['tailor_id' => $tailor->id, 'rating' => 4]);
        Review::factory()->create(['tailor_id' => $tailor->id, 'rating' => 3]);

        $response = $this->getJson("/api/tailors/{$tailor->id}/rating");

        $response->assertStatus(200)
            ->assertJson([
                'average_rating' => 4.0, // (5 + 4 + 3) / 3
                'total_reviews' => 3,
            ]);
    }

    /** @test */
    public function review_owner_can_update_their_review()
    {
        $customer = $this->actingAsCustomer();
        $tailor = User::factory()->create(['user_type' => 'tailor']);

        $order = Order::factory()->create([
            'customer_id' => $customer->id,
            'tailor_id' => $tailor->id,
            'status' => 'completed',
        ]);

        $review = Review::factory()->create([
            'order_id' => $order->id,
            'user_id' => $customer->id,
            'tailor_id' => $tailor->id,
            'rating' => 3,
            'review_text' => 'Original review',
        ]);

        $response = $this->putJson("/api/reviews/{$review->id}", [
            'rating' => 5,
            'review_text' => 'Updated review - much better!',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Review updated successfully.',
            ]);

        $this->assertDatabaseHas('reviews', [
            'id' => $review->id,
            'rating' => 5,
            'review_text' => 'Updated review - much better!',
        ]);
    }

    /** @test */
    public function cannot_update_someone_elses_review()
    {
        $customer = $this->actingAsCustomer();
        $anotherCustomer = User::factory()->create(['user_type' => 'customer']);

        $review = Review::factory()->create([
            'user_id' => $anotherCustomer->id,
        ]);

        $response = $this->putJson("/api/reviews/{$review->id}", [
            'rating' => 5,
            'review_text' => 'Trying to update',
        ]);

        $response->assertStatus(403)
            ->assertJson([
                'message' => 'You can only update your own reviews.',
            ]);
    }

    /** @test */
    public function review_owner_can_delete_their_review()
    {
        $customer = $this->actingAsCustomer();

        $review = Review::factory()->create([
            'user_id' => $customer->id,
        ]);

        $response = $this->deleteJson("/api/reviews/{$review->id}");

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Review deleted successfully.',
            ]);

        $this->assertDatabaseMissing('reviews', [
            'id' => $review->id,
        ]);
    }

    /** @test */
    public function cannot_delete_someone_elses_review()
    {
        $customer = $this->actingAsCustomer();
        $anotherCustomer = User::factory()->create(['user_type' => 'customer']);

        $review = Review::factory()->create([
            'user_id' => $anotherCustomer->id,
        ]);

        $response = $this->deleteJson("/api/reviews/{$review->id}");

        $response->assertStatus(403)
            ->assertJson([
                'message' => 'You can only delete your own reviews.',
            ]);
    }

    /** @test */
    public function can_fetch_given_reviews_for_authenticated_user()
    {
        $customer = $this->actingAsCustomer();

        // Create reviews by this customer
        Review::factory()->count(2)->create([
            'user_id' => $customer->id,
        ]);

        // Create reviews by others
        Review::factory()->create();

        $response = $this->getJson('/api/reviews?type=given');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data');
    }

    /** @test */
    public function can_fetch_received_reviews_for_authenticated_tailor()
    {
        $tailor = $this->actingAsTailor();

        // Create reviews for this tailor
        Review::factory()->count(3)->create([
            'tailor_id' => $tailor->id,
        ]);

        // Create reviews for others
        Review::factory()->create();

        $response = $this->getJson('/api/reviews?type=received');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data');
    }
}
