<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the demo team, then 42 realistic tickets with their comments.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            DemoTicketSeeder::class,
        ]);
    }
}
