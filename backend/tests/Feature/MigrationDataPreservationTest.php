<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Runs the authentication migrations on a database that already contains
 * tickets and comments, exactly like upgrading an existing installation.
 *
 * Uses DatabaseMigrations instead of RefreshDatabase: RefreshDatabase wraps the test
 * in a transaction, and inside a transaction SQLite cannot disable foreign keys while
 * Laravel rebuilds a table, which would delete the comments (a test-only effect).
 */
class MigrationDataPreservationTest extends TestCase
{
    use DatabaseMigrations;

    public function test_auth_migrations_keep_existing_tickets_and_comments(): void
    {
        // Go back to the schema before authentication existed.
        $this->artisan('migrate:rollback', ['--step' => 3])->assertSuccessful();
        $this->assertFalse(Schema::hasColumn('tickets', 'assigned_to'));
        $this->assertFalse(Schema::hasColumn('comments', 'user_id'));

        $ticketId = DB::table('tickets')->insertGetId([
            'title' => 'Old ticket', 'description' => 'Created before login existed.', 'requester_name' => 'Nora',
            'category' => 'other', 'priority' => 'medium', 'status' => 'open', 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('comments')->insert([
            ['ticket_id' => $ticketId, 'content' => 'Old comment 1', 'created_at' => now(), 'updated_at' => now()],
            ['ticket_id' => $ticketId, 'content' => 'Old comment 2', 'created_at' => now(), 'updated_at' => now()],
        ]);

        // Upgrade: run the authentication migrations on top of the existing data.
        $this->artisan('migrate')->assertSuccessful();

        $this->assertDatabaseCount('tickets', 1);
        $this->assertDatabaseCount('comments', 2);
        $this->assertDatabaseHas('tickets', ['id' => $ticketId, 'title' => 'Old ticket', 'assigned_to' => null]);
        $this->assertDatabaseHas('comments', ['ticket_id' => $ticketId, 'content' => 'Old comment 1', 'user_id' => null]);
    }
}
