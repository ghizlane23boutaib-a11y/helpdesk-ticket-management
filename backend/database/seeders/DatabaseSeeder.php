<?php

namespace Database\Seeders;

use App\Enums\TicketStatus;
use App\Models\Comment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the demo team, then demo tickets spread over the last 30 days.
     * Most tickets are assigned to a developer and have a few comments.
     */
    public function run(): void
    {
        $this->call(UserSeeder::class);

        $team = User::all();
        $developers = $team->filter->isDeveloper()->values();

        Ticket::factory()
            ->count(40)
            ->create()
            ->each(function (Ticket $ticket) use ($team, $developers) {
                $createdAt = now()->subDays(rand(0, 29))->subMinutes(rand(0, 1440));

                // Tickets being worked on always have a developer; some open tickets are still unassigned.
                $isUnassigned = $ticket->status === TicketStatus::Open && rand(1, 100) <= 40;

                $ticket->forceFill([
                    'assigned_to' => $isUnassigned ? null : $developers->random()->id,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ])->save();

                $commentCount = rand(0, 3);
                for ($i = 1; $i <= $commentCount; $i++) {
                    Comment::factory()
                        ->for($ticket)
                        ->for($team->random())
                        ->create(['created_at' => $createdAt->copy()->addHours($i * rand(1, 12))]);
                }
            });
    }
}
