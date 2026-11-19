<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Ticket;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoDataSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_data_tells_a_coherent_story(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertGreaterThanOrEqual(40, Ticket::count());
        foreach (['open', 'in_progress', 'resolved'] as $status) {
            $this->assertTrue(Ticket::where('status', $status)->exists(), "No {$status} ticket");
        }

        // Tickets being worked on or resolved always have a developer.
        $workedOn = Ticket::with('assignee')->whereIn('status', ['in_progress', 'resolved'])->get();
        foreach ($workedOn as $ticket) {
            $this->assertTrue($ticket->assignee?->isDeveloper() ?? false, "{$ticket->title} has no developer");
        }

        // Every demo comment has an author and happens after its ticket was created, never in the future.
        foreach (Comment::with('ticket')->get() as $comment) {
            $this->assertNotNull($comment->user_id);
            $this->assertTrue($comment->created_at->greaterThanOrEqualTo($comment->ticket->created_at));
            $this->assertTrue($comment->created_at->lessThanOrEqualTo(now()));
        }

        // Dates are spread over the last weeks.
        $this->assertTrue(Ticket::where('created_at', '<', now()->subDays(14))->exists());
        $this->assertTrue(Ticket::where('created_at', '>', now()->subDays(3))->exists());

        // No placeholder text.
        $allText = Ticket::pluck('description')->merge(Comment::pluck('content'))->implode(' ');
        $this->assertStringNotContainsStringIgnoringCase('lorem', $allText);
    }

    public function test_running_the_seeder_twice_does_not_duplicate_tickets(): void
    {
        $this->seed(DatabaseSeeder::class);
        $count = Ticket::count();

        $this->seed(DatabaseSeeder::class);

        $this->assertSame($count, Ticket::count());
    }
}
