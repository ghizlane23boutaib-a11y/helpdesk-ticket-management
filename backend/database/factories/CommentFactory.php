<?php

namespace Database\Factories;

use App\Models\Comment;
use App\Models\Ticket;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Comment>
 */
class CommentFactory extends Factory
{
    /**
     * Realistic demo comments written by the support team or the requester.
     */
    private const SAMPLES = [
        'Thanks for reporting this. I am looking into it now.',
        'Could you send a screenshot of the error message?',
        'I restarted the service on our side. Can you try again?',
        'The issue is still happening this morning.',
        'A technician will come to your desk this afternoon.',
        'I have escalated this to the network team.',
        'It works again, thank you for the quick help!',
        'We ordered a replacement part. It should arrive in two days.',
        'Please make sure you are using the latest version of the application.',
        'I reset the settings remotely. Let me know if anything is still wrong.',
    ];

    public function definition(): array
    {
        return [
            'ticket_id' => Ticket::factory(),
            'content' => fake()->randomElement(self::SAMPLES),
        ];
    }
}
