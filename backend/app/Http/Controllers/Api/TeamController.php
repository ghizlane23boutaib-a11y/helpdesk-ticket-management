<?php

namespace App\Http\Controllers\Api;

use App\Enums\TicketStatus;
use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class TeamController extends Controller
{
    /**
     * Team members with their current workload (managers only).
     */
    public function __invoke(): JsonResponse
    {
        Gate::authorize('view-team');

        $members = User::query()
            ->withCount([
                'assignedTickets as open_tickets_count' => fn ($query) => $query->where('status', TicketStatus::Open),
                'assignedTickets as in_progress_tickets_count' => fn ($query) => $query->where('status', TicketStatus::InProgress),
                'assignedTickets as resolved_tickets_count' => fn ($query) => $query->where('status', TicketStatus::Resolved),
            ])
            ->orderBy('role')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $members->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'open_tickets_count' => $user->open_tickets_count,
                'in_progress_tickets_count' => $user->in_progress_tickets_count,
                'resolved_tickets_count' => $user->resolved_tickets_count,
            ]),
            'meta' => [
                // Tickets that still need someone to work on them.
                'unassigned_tickets_count' => Ticket::whereNull('assigned_to')
                    ->where('status', '!=', TicketStatus::Resolved)
                    ->count(),
            ],
        ]);
    }
}
