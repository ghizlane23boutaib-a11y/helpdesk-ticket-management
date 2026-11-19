<?php

namespace App\Http\Controllers\Api;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class TicketController extends Controller
{
    /**
     * List tickets with optional search, filters and pagination.
     *
     * Example: GET /api/tickets?search=printer&status=open&priority=high&assignee=me&page=2
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Ticket::class);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(TicketStatus::class)],
            'priority' => ['nullable', Rule::enum(TicketPriority::class)],
            'assignee' => ['nullable', Rule::in(['me', 'unassigned'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Ticket::query()->with('assignee')->withCount('comments');

        if (! empty($filters['search'])) {
            $search = $filters['search'];

            // Wrap the OR in a group so it cannot bypass the status/priority filters.
            $query->where(function ($query) use ($search) {
                $query->where('title', 'like', "%{$search}%")
                    ->orWhere('requester_name', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }

        if (($filters['assignee'] ?? null) === 'me') {
            $query->where('assigned_to', $request->user()->id);
        } elseif (($filters['assignee'] ?? null) === 'unassigned') {
            $query->whereNull('assigned_to');
        }

        $tickets = $query
            ->latest()
            ->orderByDesc('id') // stable order when created_at is equal
            ->paginate($filters['per_page'] ?? 10)
            ->withQueryString();

        return TicketResource::collection($tickets);
    }

    public function store(StoreTicketRequest $request): JsonResponse
    {
        Gate::authorize('create', Ticket::class);

        $ticket = Ticket::create($request->validated());

        // refresh() loads database defaults (status, priority) into the model.
        return TicketResource::make($ticket->refresh()->load('assignee'))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Ticket $ticket): TicketResource
    {
        Gate::authorize('view', $ticket);

        $ticket->load([
            'assignee',
            'comments' => fn ($query) => $query->with('user')->oldest()->orderBy('id'),
        ]);

        return TicketResource::make($ticket);
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket): TicketResource
    {
        $data = $request->validated();

        // A request that only changes the status is allowed for the assigned developer.
        // Any other change (title, priority, assignment...) requires a manager.
        if (array_keys($data) === ['status']) {
            Gate::authorize('updateStatus', $ticket);
        } else {
            Gate::authorize('update', $ticket);
        }

        $ticket->update($data);

        return TicketResource::make($ticket->load('assignee'));
    }

    public function destroy(Ticket $ticket): JsonResponse
    {
        Gate::authorize('delete', $ticket);

        $ticket->delete();

        return response()->json(['message' => 'Ticket deleted successfully.']);
    }
}
