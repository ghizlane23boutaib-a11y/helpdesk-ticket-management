<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * Demo team accounts for local development.
 *
 * All accounts share the development-only password below (documented in the README).
 * It is stored as a bcrypt hash by the User model ("hashed" cast).
 */
class UserSeeder extends Seeder
{
    public const DEMO_PASSWORD = 'Helpdesk@2026';

    public const TEAM = [
        ['name' => 'Sarah Martin', 'email' => 'sarah.manager@helpdesk.test', 'role' => UserRole::Manager],
        ['name' => 'Ahmed Benali', 'email' => 'ahmed.dev@helpdesk.test', 'role' => UserRole::Developer],
        ['name' => 'Youssef Karim', 'email' => 'youssef.dev@helpdesk.test', 'role' => UserRole::Developer],
    ];

    public function run(): void
    {
        // Never create accounts with a publicly documented password in production.
        if (app()->isProduction()) {
            throw new RuntimeException('Demo accounts must not be seeded in production.');
        }

        foreach (self::TEAM as $member) {
            // firstOrCreate: running the seeder again never changes existing accounts.
            User::firstOrCreate(
                ['email' => $member['email']],
                [
                    'name' => $member['name'],
                    'role' => $member['role'],
                    'password' => self::DEMO_PASSWORD,
                    'email_verified_at' => now(),
                ],
            );
        }
    }
}
