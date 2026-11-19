<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Ticket;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed demo tickets spread over the last 30 days, each with a few comments.
     */
    public function run(): void
    {
        Ticket::factory()
            ->count(40)
            ->create()
            ->each(function (Ticket $ticket) {
                $createdAt = now()->subDays(rand(0, 29))->subMinutes(rand(0, 1440));
                $ticket->forceFill(['created_at' => $createdAt, 'updated_at' => $createdAt])->save();

                Comment::factory()
                    ->count(rand(0, 3))
                    ->for($ticket)
                    ->create(['created_at' => $createdAt->copy()->addHours(rand(1, 48))]);
            });
    }
}
