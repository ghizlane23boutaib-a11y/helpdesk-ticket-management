<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Tickets and comments created before authentication existed have no
 * assignee and no author. They must keep working after the upgrade.
 * (The migrations themselves are tested in MigrationDataPreservationTest.)
 */
class DataPreservationTest extends TestCase
{
    use RefreshDatabase;

    public function test_legacy_comments_are_shown_without_an_invented_author(): void
    {
        $ticket = Ticket::factory()->create(['assigned_to' => null]);
        Comment::factory()->for($ticket)->create(['content' => 'Legacy comment', 'user_id' => null]);
        $this->actingAs(User::factory()->developer()->create());

        $this->getJson("/api/tickets/{$ticket->id}")
            ->assertOk()
            ->assertJsonPath('data.assignee', null)
            ->assertJsonPath('data.comments.0.content', 'Legacy comment')
            ->assertJsonPath('data.comments.0.author', null);

        $this->getJson("/api/tickets/{$ticket->id}/comments")
            ->assertOk()
            ->assertJsonPath('data.0.author', null);
    }

    public function test_legacy_tickets_can_be_assigned_by_a_manager(): void
    {
        $ticket = Ticket::factory()->create(['assigned_to' => null]);
        $developer = User::factory()->developer()->create();

        $this->actingAs(User::factory()->manager()->create())
            ->patchJson("/api/tickets/{$ticket->id}", ['assigned_to' => $developer->id])
            ->assertOk();
    }

    public function test_deleting_a_user_keeps_their_tickets_and_comments(): void
    {
        $developer = User::factory()->developer()->create();
        $ticket = Ticket::factory()->create(['assigned_to' => $developer->id]);
        $comment = Comment::factory()->for($ticket)->for($developer)->create();

        $developer->delete();

        $this->assertNull($ticket->fresh()->assigned_to);
        $this->assertNull($comment->fresh()->user_id);
    }
}
