<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketPermissionsTest extends TestCase
{
    use RefreshDatabase;

    private User $manager;

    private User $ahmed;

    private User $youssef;

    protected function setUp(): void
    {
        parent::setUp();

        $this->manager = User::factory()->manager()->create(['name' => 'Sarah Martin']);
        $this->ahmed = User::factory()->developer()->create(['name' => 'Ahmed Benali']);
        $this->youssef = User::factory()->developer()->create(['name' => 'Youssef Karim']);
    }

    private function newTicketData(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Cannot connect to the VPN',
            'description' => 'Authentication timeout since this morning.',
            'requester_name' => 'Nora',
            'category' => 'network',
            'priority' => 'high',
        ], $overrides);
    }

    // ----- Managers -----

    public function test_manager_can_assign_reassign_and_unassign_a_ticket(): void
    {
        $ticket = Ticket::factory()->create(['assigned_to' => null]);
        $this->actingAs($this->manager);

        $this->patchJson("/api/tickets/{$ticket->id}", ['assigned_to' => $this->ahmed->id])
            ->assertOk()
            ->assertJsonPath('data.assigned_to', $this->ahmed->id)
            ->assertJsonPath('data.assignee.name', 'Ahmed Benali');

        $this->patchJson("/api/tickets/{$ticket->id}", ['assigned_to' => $this->youssef->id])
            ->assertOk()
            ->assertJsonPath('data.assignee.name', 'Youssef Karim');

        $this->patchJson("/api/tickets/{$ticket->id}", ['assigned_to' => null])
            ->assertOk()
            ->assertJsonPath('data.assignee', null);
    }

    public function test_tickets_can_only_be_assigned_to_existing_developers(): void
    {
        $ticket = Ticket::factory()->create();
        $this->actingAs($this->manager);

        $this->patchJson("/api/tickets/{$ticket->id}", ['assigned_to' => $this->manager->id])
            ->assertUnprocessable()
            ->assertJsonPath('errors.assigned_to.0', 'Tickets can only be assigned to a developer of the team.');

        $this->patchJson("/api/tickets/{$ticket->id}", ['assigned_to' => 9999])->assertUnprocessable();
    }

    public function test_manager_can_change_priority_and_status_of_any_ticket(): void
    {
        $ticket = Ticket::factory()->create(['assigned_to' => $this->ahmed->id, 'status' => 'open', 'priority' => 'low']);

        $this->actingAs($this->manager)
            ->patchJson("/api/tickets/{$ticket->id}", ['status' => 'in_progress', 'priority' => 'high'])
            ->assertOk()
            ->assertJsonPath('data.status', 'in_progress')
            ->assertJsonPath('data.priority', 'high');
    }

    public function test_manager_can_create_an_assigned_ticket_and_delete_tickets(): void
    {
        $this->actingAs($this->manager);

        $id = $this->postJson('/api/tickets', $this->newTicketData(['assigned_to' => $this->ahmed->id]))
            ->assertCreated()
            ->assertJsonPath('data.assignee.name', 'Ahmed Benali')
            ->json('data.id');

        $this->deleteJson("/api/tickets/{$id}")->assertOk();
        $this->assertDatabaseMissing('tickets', ['id' => $id]);
    }

    // ----- Developers -----

    public function test_developer_sees_all_team_tickets_with_their_assignments(): void
    {
        Ticket::factory()->create(['assigned_to' => $this->ahmed->id]);
        Ticket::factory()->create(['assigned_to' => $this->youssef->id]);
        Ticket::factory()->create(['assigned_to' => null]);

        $this->actingAs($this->ahmed)
            ->getJson('/api/tickets')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonStructure(['data' => [['assigned_to', 'assignee']]]);
    }

    public function test_assignee_filter_returns_my_tickets_or_unassigned_tickets(): void
    {
        Ticket::factory()->count(2)->create(['assigned_to' => $this->ahmed->id]);
        Ticket::factory()->create(['assigned_to' => $this->youssef->id]);
        Ticket::factory()->create(['assigned_to' => null]);
        $this->actingAs($this->ahmed);

        $this->getJson('/api/tickets?assignee=me')->assertJsonCount(2, 'data');
        $this->getJson('/api/tickets?assignee=unassigned')->assertJsonCount(1, 'data');
        $this->getJson('/api/tickets?assignee=someone')->assertUnprocessable();
    }

    public function test_developer_can_create_an_unassigned_open_ticket(): void
    {
        $this->actingAs($this->ahmed)
            ->postJson('/api/tickets', $this->newTicketData())
            ->assertCreated()
            ->assertJsonPath('data.status', 'open')
            ->assertJsonPath('data.assigned_to', null);
    }

    public function test_developer_cannot_assign_or_set_status_when_creating_a_ticket(): void
    {
        $this->actingAs($this->ahmed)
            ->postJson('/api/tickets', $this->newTicketData(['assigned_to' => $this->ahmed->id, 'status' => 'resolved']))
            ->assertUnprocessable()
            ->assertJsonPath('errors.assigned_to.0', 'Only managers can assign tickets.')
            ->assertJsonPath('errors.status.0', 'Only managers can set the status of a new ticket.');

        $this->assertDatabaseCount('tickets', 0);
    }

    public function test_developer_can_update_the_status_of_a_ticket_assigned_to_them(): void
    {
        $ticket = Ticket::factory()->create(['assigned_to' => $this->ahmed->id, 'status' => 'open']);

        $this->actingAs($this->ahmed)
            ->patchJson("/api/tickets/{$ticket->id}", ['status' => 'in_progress'])
            ->assertOk()
            ->assertJsonPath('data.status', 'in_progress');
    }

    public function test_developer_cannot_change_tickets_assigned_to_someone_else_or_unassigned(): void
    {
        $othersTicket = Ticket::factory()->create(['assigned_to' => $this->youssef->id, 'status' => 'open']);
        $unassigned = Ticket::factory()->create(['assigned_to' => null, 'status' => 'open']);
        $this->actingAs($this->ahmed);

        foreach ([$othersTicket, $unassigned] as $ticket) {
            $this->patchJson("/api/tickets/{$ticket->id}", ['status' => 'resolved'])
                ->assertForbidden()
                ->assertJsonPath('message', 'You can only change the status of tickets assigned to you.');
            $this->assertSame('open', $ticket->fresh()->status->value);
        }
    }

    public function test_developer_cannot_assign_or_reassign_tickets(): void
    {
        $mine = Ticket::factory()->create(['assigned_to' => $this->ahmed->id]);
        $unassigned = Ticket::factory()->create(['assigned_to' => null]);
        $this->actingAs($this->ahmed);

        $this->patchJson("/api/tickets/{$unassigned->id}", ['assigned_to' => $this->ahmed->id])->assertForbidden();
        $this->patchJson("/api/tickets/{$mine->id}", ['assigned_to' => $this->youssef->id])->assertForbidden();
        $this->patchJson("/api/tickets/{$mine->id}", ['status' => 'resolved', 'assigned_to' => null])->assertForbidden();

        $this->assertNull($unassigned->fresh()->assigned_to);
        $this->assertSame($this->ahmed->id, $mine->fresh()->assigned_to);
    }

    public function test_developer_cannot_edit_prioritize_or_delete_their_own_ticket(): void
    {
        $ticket = Ticket::factory()->create(['assigned_to' => $this->ahmed->id, 'priority' => 'low']);
        $this->actingAs($this->ahmed);

        $this->patchJson("/api/tickets/{$ticket->id}", ['priority' => 'high'])
            ->assertForbidden()
            ->assertJsonPath('message', 'Only managers can edit, prioritize or assign tickets.');
        $this->putJson("/api/tickets/{$ticket->id}", $this->newTicketData())->assertForbidden();
        $this->deleteJson("/api/tickets/{$ticket->id}")
            ->assertForbidden()
            ->assertJsonPath('message', 'Only managers can delete tickets.');

        $this->assertSame('low', $ticket->fresh()->priority->value);
    }
}
