<?php

namespace App\Http\Requests;

use App\Enums\TicketCategory;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTicketRequest extends FormRequest
{
    /**
     * Permissions are checked in TicketController::update() with TicketPolicy,
     * because they depend on which fields are being changed.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * "sometimes" allows partial updates, for example changing only the
     * status from the Kanban board. Fields that are sent must still be valid.
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string', 'max:5000'],
            'requester_name' => ['sometimes', 'required', 'string', 'max:100'],
            'category' => ['sometimes', 'required', Rule::enum(TicketCategory::class)],
            'priority' => ['sometimes', 'required', Rule::enum(TicketPriority::class)],
            'status' => ['sometimes', 'required', Rule::enum(TicketStatus::class)],
            // null = unassign the ticket
            'assigned_to' => [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', UserRole::Developer->value),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'assigned_to.exists' => 'Tickets can only be assigned to a developer of the team.',
        ];
    }
}
