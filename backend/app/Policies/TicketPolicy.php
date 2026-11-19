<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Who can do what with tickets.
 *
 * - Managers can do everything.
 * - Developers can view and create tickets, add comments, and change the
 *   status of tickets assigned to them.
 */
class TicketPolicy
{
    /** Both roles can see all team tickets. */
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Ticket $ticket): bool
    {
        return true;
    }

    /** Both roles can create tickets (only managers can assign them, see StoreTicketRequest). */
    public function create(User $user): bool
    {
        return true;
    }

    /** Editing the ticket itself: title, description, category, priority and assignment. */
    public function update(User $user, Ticket $ticket): Response
    {
        return $user->isManager()
            ? Response::allow()
            : Response::deny('Only managers can edit, prioritize or assign tickets.');
    }

    /** Changing only the status. */
    public function updateStatus(User $user, Ticket $ticket): Response
    {
        if ($user->isManager() || $ticket->assigned_to === $user->id) {
            return Response::allow();
        }

        return Response::deny('You can only change the status of tickets assigned to you.');
    }

    public function delete(User $user, Ticket $ticket): Response
    {
        return $user->isManager()
            ? Response::allow()
            : Response::deny('Only managers can delete tickets.');
    }

    /** Both roles can comment on any ticket. */
    public function comment(User $user, Ticket $ticket): bool
    {
        return true;
    }
}
