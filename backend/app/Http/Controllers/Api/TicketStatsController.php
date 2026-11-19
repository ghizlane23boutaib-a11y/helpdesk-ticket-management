<?php

namespace App\Http\Controllers\Api;

use App\Enums\TicketStatus;
use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;

class TicketStatsController extends Controller
{
    /** Number of days shown in the dashboard activity chart. */
    private const ACTIVITY_DAYS = 14;

    /**
     * Dashboard statistics: ticket counts by status and tickets created per day.
     */
    public function __invoke(): JsonResponse
    {
        $firstDay = now()->subDays(self::ACTIVITY_DAYS - 1)->startOfDay();

        // Example result: ['2026-11-18' => 3, '2026-11-19' => 5]
        $createdPerDay = Ticket::query()
            ->where('created_at', '>=', $firstDay)
            ->selectRaw('DATE(created_at) as day, COUNT(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        // Build one entry per day, using 0 for days without tickets.
        $activity = [];
        for ($i = 0; $i < self::ACTIVITY_DAYS; $i++) {
            $day = $firstDay->copy()->addDays($i)->toDateString();
            $activity[] = [
                'date' => $day,
                'created' => (int) ($createdPerDay[$day] ?? 0),
            ];
        }

        return response()->json([
            'data' => [
                'total' => Ticket::count(),
                'open' => Ticket::where('status', TicketStatus::Open)->count(),
                'in_progress' => Ticket::where('status', TicketStatus::InProgress)->count(),
                'resolved' => Ticket::where('status', TicketStatus::Resolved)->count(),
                'activity' => $activity,
            ],
        ]);
    }
}
