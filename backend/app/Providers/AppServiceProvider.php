<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Only managers can see the team page (members and workload).
        // Ticket permissions are defined in App\Policies\TicketPolicy.
        Gate::define('view-team', fn (User $user) => $user->isManager());
    }
}
