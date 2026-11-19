<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommentApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->developer()->create());
    }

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

    public function test_the_logged_in_user_is_saved_as_the_comment_author(): void
    {
        $ticket = Ticket::factory()->create();
        $author = User::factory()->manager()->create(['name' => 'Sarah Martin']);
        $someoneElse = User::factory()->developer()->create();

        // A user_id sent in the request body is ignored.
        $this->actingAs($author)
            ->postJson("/api/tickets/{$ticket->id}/comments", ['content' => 'Assigned to Ahmed.', 'user_id' => $someoneElse->id])
            ->assertCreated()
            ->assertJsonPath('data.author.id', $author->id)
            ->assertJsonPath('data.author.name', 'Sarah Martin')
            ->assertJsonPath('data.author.role', 'manager');

        $this->assertDatabaseHas('comments', ['ticket_id' => $ticket->id, 'user_id' => $author->id]);
        $this->assertDatabaseMissing('comments', ['user_id' => $someoneElse->id]);
    }

    public function test_comment_lists_include_the_authors(): void
    {
        $ticket = Ticket::factory()->create();
        $author = User::factory()->developer()->create(['name' => 'Youssef Karim']);
        Comment::factory()->for($ticket)->for($author)->create();

        $this->getJson("/api/tickets/{$ticket->id}/comments")
            ->assertOk()
            ->assertJsonPath('data.0.author.name', 'Youssef Karim')
            ->assertJsonPath('data.0.author.role', 'developer')
            ->assertJsonMissingPath('data.0.author.email');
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
