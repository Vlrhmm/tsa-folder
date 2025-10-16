<?php

namespace App\Observers;

use App\Models\Review;
use App\Models\User;

class ReviewObserver
{
    /**
     * Handle the Review "created" event.
     */
    public function created(Review $review): void
    {
        $this->updateTailorRating($review->tailor_id);
    }

    /**
     * Handle the Review "updated" event.
     */
    public function updated(Review $review): void
    {
        $this->updateTailorRating($review->tailor_id);
    }

    /**
     * Handle the Review "deleted" event.
     */
    public function deleted(Review $review): void
    {
        $this->updateTailorRating($review->tailor_id);
    }

    /**
     * Handle the Review "restored" event.
     */
    public function restored(Review $review): void
    {
        $this->updateTailorRating($review->tailor_id);
    }

    /**
     * Handle the Review "force deleted" event.
     */
    public function forceDeleted(Review $review): void
    {
        $this->updateTailorRating($review->tailor_id);
    }

    /**
     * Update the tailor's rating and review count
     */
    protected function updateTailorRating(int $tailorId): void
    {
        $tailor = User::find($tailorId);

        if (!$tailor) {
            return;
        }

        // Calculate average rating and total reviews from database
        $averageRating = Review::where('tailor_id', $tailorId)->avg('rating');
        $reviewCount = Review::where('tailor_id', $tailorId)->count();

        // Update tailor's cached rating and review count
        $tailor->rating = $averageRating ? round($averageRating, 2) : null;
        $tailor->review_count = $reviewCount;
        $tailor->save();
    }
}
