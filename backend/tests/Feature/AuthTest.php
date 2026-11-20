<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\UserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Requests coming from the SPA: Sanctum starts a session for them.
        $this->withHeader('Origin', 'http://localhost');
    }

    private function createUser(): User
    {
        return User::factory()->manager()->create([
            'email' => 'sarah@example.test',
            'password' => 'correct-password',
        ]);
    }

    public function test_user_can_log_in_with_valid_credentials(): void
    {
        $user = $this->createUser();

        $this->postJson('/api/login', ['email' => 'sarah@example.test', 'password' => 'correct-password'])
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.role', 'manager')
            ->assertJsonMissingPath('data.password');

        $this->assertAuthenticatedAs($user, 'web');
    }

    public function test_login_fails_with_a_wrong_password(): void
    {
        $this->createUser();

        $this->postJson('/api/login', ['email' => 'sarah@example.test', 'password' => 'wrong-password'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');

        $this->assertGuest('web');
    }

    public function test_login_fails_with_an_unknown_email_and_the_same_message(): void
    {
        $this->postJson('/api/login', ['email' => 'nobody@example.test', 'password' => 'whatever'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');
    }

    public function test_login_validates_its_fields(): void
    {
        $this->postJson('/api/login', ['email' => 'not-an-email'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_remember_me_sets_a_remember_cookie(): void
    {
        $this->createUser();

        $this->postJson('/api/login', ['email' => 'sarah@example.test', 'password' => 'correct-password', 'remember' => true])
            ->assertOk()
            ->assertCookie(Auth::guard('web')->getRecallerName());
    }

    public function test_login_is_rate_limited(): void
    {
        $this->createUser();

        for ($i = 0; $i < 6; $i++) {
            $this->postJson('/api/login', ['email' => 'sarah@example.test', 'password' => 'wrong'])->assertUnprocessable();
        }

        $this->postJson('/api/login', ['email' => 'sarah@example.test', 'password' => 'wrong'])->assertTooManyRequests();
    }

    public function test_user_can_log_out(): void
    {
        $this->createUser();
        $this->postJson('/api/login', ['email' => 'sarah@example.test', 'password' => 'correct-password'])->assertOk();

        $this->postJson('/api/logout')
            ->assertOk()
            ->assertJsonPath('message', 'Logged out successfully.');

        $this->assertGuest('web');

        // In a test, all requests share one application instance. Forget the cached
        // guards so the next request starts fresh, like a new HTTP request would.
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/user')->assertUnauthorized();
    }

    public function test_current_user_endpoint_returns_the_logged_in_user(): void
    {
        $user = User::factory()->developer()->create();

        $this->actingAs($user)
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonPath('data.role', 'developer');
    }

    public function test_protected_endpoints_return_401_for_guests(): void
    {
        $endpoints = [
            ['GET', '/api/user'],
            ['POST', '/api/logout'],
            ['GET', '/api/team'],
            ['GET', '/api/tickets'],
            ['POST', '/api/tickets'],
            ['GET', '/api/tickets/stats'],
            ['GET', '/api/tickets/1'],
            ['PATCH', '/api/tickets/1'],
            ['DELETE', '/api/tickets/1'],
            ['GET', '/api/tickets/1/comments'],
            ['POST', '/api/tickets/1/comments'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $this->json($method, $uri)->assertUnauthorized();
        }

        $this->getJson('/api/health')->assertOk(); // public
    }

    public function test_there_is_no_public_registration(): void
    {
        $this->postJson('/api/register', ['name' => 'X', 'email' => 'x@example.test', 'password' => 'secret123'])
            ->assertNotFound();

        $this->assertDatabaseCount('users', 0);
    }

    public function test_demo_accounts_are_seeded_with_hashed_passwords(): void
    {
        $this->seed(UserSeeder::class);
        $this->seed(UserSeeder::class); // running it twice does not duplicate accounts

        $this->assertDatabaseCount('users', 3);
        $sarah = User::where('email', 'sarah.manager@helpdesk.test')->firstOrFail();

        $this->assertTrue($sarah->isManager());
        $this->assertNotSame(UserSeeder::DEMO_PASSWORD, $sarah->getAuthPassword());
        $this->assertTrue(Hash::check(UserSeeder::DEMO_PASSWORD, $sarah->getAuthPassword()));
        $this->assertSame(2, User::where('role', 'developer')->count());
    }
}
