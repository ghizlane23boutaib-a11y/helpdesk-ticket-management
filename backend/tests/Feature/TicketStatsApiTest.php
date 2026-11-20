<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketStatsApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->developer()->create());
    }

    public function test_it_returns_counts_by_status(): void
    {
        Ticket::factory()->count(3)->create(['status' => 'open']);
        Ticket::factory()->count(2)->create(['status' => 'in_progress']);
        Ticket::factory()->create(['status' => 'resolved']);

        $this->getJson('/api/tickets/stats')
            ->assertOk()
            ->assertJsonPath('data.total', 6)
            ->assertJsonPath('data.open', 3)
            ->assertJsonPath('data.in_progress', 2)
            ->assertJsonPath('data.resolved', 1);
    }

    public function test_it_returns_tickets_created_per_day_for_the_last_14_days(): void
    {
        $this->travelTo(now()->setTime(12, 0));

        Ticket::factory()->count(2)->create(['created_at' => now()]);
        Ticket::factory()->create(['created_at' => now()->subDays(3)]);
        Ticket::factory()->create(['created_at' => now()->subDays(20)]); // outside the chart range

        $activity = $this->getJson('/api/tickets/stats')
            ->assertOk()
            ->assertJsonPath('data.total', 4)
            ->assertJsonCount(14, 'data.activity')
            ->json('data.activity');

        $this->assertSame(['date' => now()->toDateString(), 'created' => 2], $activity[13]);
        $this->assertSame(['date' => now()->subDays(3)->toDateString(), 'created' => 1], $activity[10]);
        $this->assertSame(3, array_sum(array_column($activity, 'created')));
    }

    public function test_it_works_with_no_tickets(): void
    {
        $this->getJson('/api/tickets/stats')
            ->assertOk()
            ->assertJsonPath('data.total', 0)
            ->assertJsonCount(14, 'data.activity');
    }
}
