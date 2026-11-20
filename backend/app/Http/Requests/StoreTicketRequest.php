<?php

namespace App\Http\Requests;

use App\Enums\TicketCategory;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Both managers and developers can create tickets.
        return true;
    }

    public function rules(): array
    {
        // Developers can create tickets, but only managers can choose
        // the initial status or assign the ticket to someone.
        $isDeveloper = ! $this->user()->isManager();

        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'requester_name' => ['required', 'string', 'max:100'],
            'category' => ['required', Rule::enum(TicketCategory::class)],
            'priority' => ['required', Rule::enum(TicketPriority::class)],
            'status' => [Rule::prohibitedIf($isDeveloper), 'sometimes', Rule::enum(TicketStatus::class)],
            'assigned_to' => [
                Rule::prohibitedIf($isDeveloper),
                'nullable',
                'integer',
                // Tickets can only be assigned to developers.
                Rule::exists('users', 'id')->where('role', UserRole::Developer->value),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'status.prohibited' => 'Only managers can set the status of a new ticket.',
            'assigned_to.prohibited' => 'Only managers can assign tickets.',
            'assigned_to.exists' => 'Tickets can only be assigned to a developer of the team.',
        ];
    }
}
