<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Ticket;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_only_the_comments_of_a_ticket_oldest_first(): void
    {
        $ticket = Ticket::factory()->create();
        Comment::factory()->for($ticket)->create(['content' => 'Second', 'created_at' => now()]);
        Comment::factory()->for($ticket)->create(['content' => 'First', 'created_at' => now()->subHour()]);
        Comment::factory()->create(); // belongs to another ticket

        $this->getJson("/api/tickets/{$ticket->id}/comments")
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.content', 'First')
            ->assertJsonPath('data.1.content', 'Second');
    }

    public function test_it_adds_a_comment_to_a_ticket(): void
    {
        $ticket = Ticket::factory()->create();

        $this->postJson("/api/tickets/{$ticket->id}/comments", ['content' => 'I restarted the printer.'])
            ->assertCreated()
            ->assertJsonPath('data.ticket_id', $ticket->id)
            ->assertJsonPath('data.content', 'I restarted the printer.')
            ->assertJsonStructure(['data' => ['id', 'created_at']]);

        $this->assertDatabaseHas('comments', ['ticket_id' => $ticket->id, 'content' => 'I restarted the printer.']);
    }

    public function test_it_validates_comment_content(): void
    {
        $ticket = Ticket::factory()->create();

        $this->postJson("/api/tickets/{$ticket->id}/comments", ['content' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['content']);
    }

    public function test_it_returns_404_when_commenting_on_a_missing_ticket(): void
    {
        $this->postJson('/api/tickets/999/comments', ['content' => 'Hello'])->assertNotFound();
    }
}
