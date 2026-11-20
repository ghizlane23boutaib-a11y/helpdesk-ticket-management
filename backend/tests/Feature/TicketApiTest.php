<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Managers have every permission; role restrictions are tested in TicketPermissionsTest.
        $this->actingAs(User::factory()->manager()->create());
    }

    private function validTicketData(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Printer is not working',
            'description' => 'The printer on the second floor shows a paper jam error.',
            'requester_name' => 'Sara Bennani',
            'category' => 'hardware',
            'priority' => 'high',
        ], $overrides);
    }

    public function test_it_lists_tickets_with_pagination(): void
    {
        Ticket::factory()->count(15)->create();

        $response = $this->getJson('/api/tickets');

        $response->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.total', 15)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonStructure([
                'data' => [['id', 'title', 'requester_name', 'category', 'priority', 'status', 'comments_count', 'created_at']],
                'links',
                'meta',
            ]);

        $this->getJson('/api/tickets?page=2')->assertJsonCount(5, 'data');
    }

    public function test_it_searches_by_title_or_requester(): void
    {
        Ticket::factory()->create(['title' => 'VPN connection drops', 'requester_name' => 'Ali']);
        Ticket::factory()->create(['title' => 'New laptop', 'requester_name' => 'Nora Vpn']);
        Ticket::factory()->create(['title' => 'Password reset', 'requester_name' => 'Omar']);

        $response = $this->getJson('/api/tickets?search=vpn');

        $response->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_it_filters_by_status_and_priority(): void
    {
        Ticket::factory()->create(['status' => 'open', 'priority' => 'high']);
        Ticket::factory()->create(['status' => 'open', 'priority' => 'low']);
        Ticket::factory()->create(['status' => 'resolved', 'priority' => 'high']);

        $this->getJson('/api/tickets?status=open')->assertJsonCount(2, 'data');
        $this->getJson('/api/tickets?priority=high')->assertJsonCount(2, 'data');
        $this->getJson('/api/tickets?status=open&priority=high')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'open')
            ->assertJsonPath('data.0.priority', 'high');
    }

    public function test_search_does_not_bypass_other_filters(): void
    {
        Ticket::factory()->create(['title' => 'Email issue', 'status' => 'open']);
        Ticket::factory()->create(['title' => 'Other', 'requester_name' => 'Email Team', 'status' => 'resolved']);

        $this->getJson('/api/tickets?search=email&status=open')->assertJsonCount(1, 'data');
    }

    public function test_it_rejects_invalid_filter_values(): void
    {
        $this->getJson('/api/tickets?status=closed&priority=urgent')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status', 'priority']);
    }

    public function test_it_creates_a_ticket_with_open_status_by_default(): void
    {
        $response = $this->postJson('/api/tickets', $this->validTicketData());

        $response->assertCreated()
            ->assertJsonPath('data.title', 'Printer is not working')
            ->assertJsonPath('data.status', 'open');

        $this->assertDatabaseHas('tickets', ['title' => 'Printer is not working', 'status' => 'open']);
    }

    public function test_it_validates_ticket_creation(): void
    {
        $this->postJson('/api/tickets', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'description', 'requester_name', 'category', 'priority']);

        $this->postJson('/api/tickets', $this->validTicketData(['priority' => 'urgent', 'category' => 'food']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['priority', 'category']);

        $this->assertDatabaseCount('tickets', 0);
    }

    public function test_it_shows_a_ticket_with_its_comments(): void
    {
        $ticket = Ticket::factory()->create();
        Comment::factory()->count(2)->for($ticket)->create();

        $this->getJson("/api/tickets/{$ticket->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $ticket->id)
            ->assertJsonCount(2, 'data.comments');
    }

    public function test_it_returns_404_for_a_missing_ticket(): void
    {
        $this->getJson('/api/tickets/999')->assertNotFound();
    }

    public function test_it_updates_a_ticket(): void
    {
        $ticket = Ticket::factory()->create(['status' => 'open']);

        $this->putJson("/api/tickets/{$ticket->id}", $this->validTicketData(['status' => 'in_progress']))
            ->assertOk()
            ->assertJsonPath('data.title', 'Printer is not working')
            ->assertJsonPath('data.status', 'in_progress');
    }

    public function test_it_updates_only_the_status(): void
    {
        $ticket = Ticket::factory()->create(['status' => 'open', 'title' => 'Keep this title']);

        $this->patchJson("/api/tickets/{$ticket->id}", ['status' => 'resolved'])
            ->assertOk()
            ->assertJsonPath('data.status', 'resolved')
            ->assertJsonPath('data.title', 'Keep this title');
    }

    public function test_it_validates_ticket_updates(): void
    {
        $ticket = Ticket::factory()->create();

        $this->patchJson("/api/tickets/{$ticket->id}", ['status' => 'closed', 'title' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status', 'title']);
    }

    public function test_it_deletes_a_ticket_and_its_comments(): void
    {
        $ticket = Ticket::factory()->create();
        Comment::factory()->for($ticket)->create();

        $this->deleteJson("/api/tickets/{$ticket->id}")
            ->assertOk()
            ->assertJsonPath('message', 'Ticket deleted successfully.');

        $this->assertDatabaseMissing('tickets', ['id' => $ticket->id]);
        $this->assertDatabaseCount('comments', 0);
    }
}
