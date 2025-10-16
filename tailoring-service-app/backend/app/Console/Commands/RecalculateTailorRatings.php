<?php

namespace App\Console\Commands;

use App\Models\Review;
use App\Models\User;
use Illuminate\Console\Command;

class RecalculateTailorRatings extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'ratings:recalculate';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Recalculate rating and review_count for all tailors';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Recalculating tailor ratings...');

        $tailors = User::where('user_type', 'tailor')->get();
        $bar = $this->output->createProgressBar($tailors->count());

        $updated = 0;

        foreach ($tailors as $tailor) {
            $averageRating = Review::where('tailor_id', $tailor->id)->avg('rating');
            $reviewCount = Review::where('tailor_id', $tailor->id)->count();

            $tailor->rating = $averageRating ? round($averageRating, 2) : null;
            $tailor->review_count = $reviewCount;
            $tailor->save();

            $updated++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);
        $this->info("Successfully updated ratings for {$updated} tailors.");

        return Command::SUCCESS;
    }
}
