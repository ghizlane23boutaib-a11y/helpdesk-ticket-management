<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * Realistic demo tickets and comments for the demo team (see database/data/demo_tickets.php).
 *
 * Dates are relative to today, so the dashboard always shows recent activity.
 * Running the seeder again does not create duplicates.
 */
class DemoTicketSeeder extends Seeder
{
    public function run(): void
    {
        $tickets = require database_path('data/demo_tickets.php');

        if (Ticket::where('title', $tickets[0]['title'])->exists()) {
            $this->command?->info('Demo tickets already exist, skipping.');

            return;
        }

        // "sarah" => User, "ahmed" => User, "youssef" => User
        $team = User::whereIn('email', array_column(UserSeeder::TEAM, 'email'))
            ->get()
            ->keyBy(fn (User $user) => Str::lower(Str::before($user->name, ' ')));

        foreach ($tickets as $data) {
            [$daysAgo, $hour, $minute] = $data['created'];
            $createdAt = now()->subDays($daysAgo)->setTime($hour, $minute);

            $ticket = new Ticket([
                'title' => $data['title'],
                'description' => $data['description'],
                'requester_name' => $data['requester'],
                'category' => $data['category'],
                'priority' => $data['priority'],
                'status' => $data['status'],
                'assigned_to' => $data['assignee'] ? $team[$data['assignee']]->id : null,
            ]);
            $ticket->created_at = $createdAt;
            $ticket->updated_at = $createdAt;
            $ticket->save();

            $lastActivity = $createdAt;

            foreach ($data['comments'] as [$author, $hoursLater, $content]) {
                // Never in the future, even for tickets created yesterday evening.
                $commentedAt = $this->earliest($createdAt->copy()->addMinutes((int) round($hoursLater * 60)), now()->subMinute());

                $comment = new Comment(['content' => $content]);
                $comment->ticket()->associate($ticket);
                $comment->user()->associate($team[$author]);
                $comment->created_at = $commentedAt;
                $comment->updated_at = $commentedAt;
                $comment->save();

                $lastActivity = $commentedAt;
            }

            // The ticket was last updated with its latest comment (e.g. when it was resolved).
            $ticket->updated_at = $lastActivity;
            $ticket->save();
        }
    }

    private function earliest(Carbon $a, Carbon $b): Carbon
    {
        return $a->lessThan($b) ? $a : $b;
    }
}
