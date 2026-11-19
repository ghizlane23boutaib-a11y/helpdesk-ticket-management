<?php

namespace Database\Factories;

use App\Enums\TicketCategory;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Models\Ticket;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * Realistic demo tickets: [title, category, description].
     */
    private const SAMPLES = [
        ['Laptop does not turn on after update', 'hardware', 'My laptop installed updates last night and now it does not start. The power light blinks three times and the screen stays black.'],
        ['Printer on 2nd floor shows paper jam', 'hardware', 'The shared printer near the meeting room shows a paper jam error, but there is no paper stuck inside. Nobody on the floor can print.'],
        ['Second monitor is not detected', 'hardware', 'My second screen stopped working after I moved desks. I tried another cable but Windows still does not detect it.'],
        ['Keyboard keys not responding', 'hardware', 'Several keys on my keyboard (E, R and T) do not respond anymore. I need a replacement keyboard.'],
        ['Cannot connect to the VPN from home', 'network', 'When I try to connect to the VPN from home I get "authentication timeout". It worked fine until yesterday.'],
        ['Wi-Fi keeps disconnecting in meeting room B', 'network', 'The Wi-Fi connection drops every few minutes in meeting room B, which interrupts our video calls with clients.'],
        ['Very slow internet in the sales office', 'network', 'Since this morning the internet connection in the sales office is extremely slow. Web pages take more than 30 seconds to load.'],
        ['Shared drive is not accessible', 'network', 'I cannot open the shared Finance drive. I get an "access denied" error even though I could open it last week.'],
        ['Outlook crashes when opening attachments', 'software', 'Outlook closes immediately every time I try to open a PDF attachment. I already restarted my computer.'],
        ['Excel file is locked for editing', 'software', 'The monthly report file says it is locked for editing by another user, but nobody else has it open.'],
        ['Request to install Adobe Acrobat', 'software', 'I need Adobe Acrobat to edit and sign contracts for the legal team. Could you please install it on my computer?'],
        ['Teams microphone not working in calls', 'software', 'Other people cannot hear me in Teams calls. The microphone works in other applications.'],
        ['Accounting software shows error on startup', 'software', 'The accounting application shows "database connection failed" when it starts, so I cannot enter invoices.'],
        ['Password reset for new employee', 'account', 'Our new colleague cannot log in on her first day. Please reset her password and send the temporary password to her manager.'],
        ['Account locked after failed login attempts', 'account', 'My account was locked after I typed the wrong password several times. I need access again for a client meeting today.'],
        ['Access request for the CRM', 'account', 'I recently joined the sales team and need access to the CRM to follow up with customers.'],
        ['Remove access for departing employee', 'account', 'An employee leaves the company on Friday. Please disable his accounts and access cards at the end of the day.'],
        ['Two-factor authentication code not received', 'account', 'I do not receive the SMS code for two-factor authentication anymore, so I cannot log in to the email portal.'],
        ['New phone setup for company email', 'other', 'I received a new company phone and need help configuring email and the authenticator app.'],
        ['Meeting room screen shows no signal', 'other', 'The large screen in the main meeting room shows "no signal" when we connect a laptop with HDMI.'],
    ];

    public function definition(): array
    {
        [$title, $category, $description] = fake()->randomElement(self::SAMPLES);

        return [
            'title' => $title,
            'description' => $description,
            'requester_name' => fake()->name(),
            'category' => TicketCategory::from($category),
            'priority' => fake()->randomElement(TicketPriority::cases()),
            'status' => fake()->randomElement(TicketStatus::cases()),
        ];
    }
}
