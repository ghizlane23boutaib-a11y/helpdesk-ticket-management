<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeamApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_manager_sees_team_members_with_their_workload(): void
    {
        $manager = User::factory()->manager()->create(['name' => 'Sarah Martin']);
        $ahmed = User::factory()->developer()->create(['name' => 'Ahmed Benali']);
        Ticket::factory()->count(2)->create(['assigned_to' => $ahmed->id, 'status' => 'open']);
        Ticket::factory()->create(['assigned_to' => $ahmed->id, 'status' => 'resolved']);
        Ticket::factory()->create(['assigned_to' => null, 'status' => 'open']);
        Ticket::factory()->create(['assigned_to' => null, 'status' => 'resolved']);

        $response = $this->actingAs($manager)->getJson('/api/team')->assertOk();

        $response->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.unassigned_tickets_count', 1)
            ->assertJsonMissingPath('data.0.password');

        $ahmedRow = collect($response->json('data'))->firstWhere('id', $ahmed->id);
        $this->assertSame('developer', $ahmedRow['role']);
        $this->assertSame(2, $ahmedRow['open_tickets_count']);
        $this->assertSame(1, $ahmedRow['resolved_tickets_count']);
    }

    public function test_developer_cannot_view_the_team_page(): void
    {
        $this->actingAs(User::factory()->developer()->create())
            ->getJson('/api/team')
            ->assertForbidden();
    }
}
