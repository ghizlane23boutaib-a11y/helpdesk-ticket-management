<?php

/**
 * Demo tickets used by Database\Seeders\DemoTicketSeeder.
 *
 * Each ticket tells a small story: Sarah (manager) triages and assigns it, the developer
 * (Ahmed or Youssef) investigates and comments, and resolved tickets end with a fix and a check.
 *
 * - created:   [days ago, hour, minute]
 * - assignee:  "ahmed", "youssef" or null (not assigned yet)
 * - comments:  [author, hours after the ticket was created, text]
 */

return [

    // ---------------------------------------------------------------- Backend & API

    [
        'title' => 'Login API returns 401 despite valid credentials',
        'category' => 'software',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Lina Haddad',
        'assignee' => 'ahmed',
        'created' => [26, 9, 12],
        'description' => "Since this morning's deployment to staging, nobody on the QA team can log in. The login form accepts the credentials, but every following request fails and the user is sent back to the login page.\n\nSteps to reproduce:\n1. Open https://staging.helpdesk.test/login\n2. Sign in with a valid QA account\n3. Open the Tickets page\n\nExpected: the user stays logged in and the ticket list loads.\nActual: POST /api/login returns 200, but GET /api/user and every other API call return 401 Unauthenticated.",
        'comments' => [
            ['sarah', 0.5, 'This blocks the whole QA team. Ahmed, can you take it first thing?'],
            ['ahmed', 2, 'I reproduced the issue on staging. The API returns a 401 response because the session cookie is not being sent with the following requests.'],
            ['ahmed', 3.5, 'Root cause: the staging frontend moved to app.staging.helpdesk.test, but SANCTUM_STATEFUL_DOMAINS still only lists the old domain, so Laravel treats the requests as stateless. I updated the environment variable and cleared the config cache.'],
            ['ahmed', 4, 'Fix deployed to staging. Waiting for verification.'],
            ['sarah', 6, 'Verified with two QA accounts, login works again. I also asked DevOps to add this variable to the deployment checklist. Closing.'],
        ],
    ],

    [
        'title' => 'Fix incorrect validation response when creating a ticket',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Omar Tazi',
        'assignee' => 'ahmed',
        'created' => [22, 14, 5],
        'description' => "When a ticket is submitted with an empty title, the API answers with a 500 error instead of a validation error. The support team only sees \"Something went wrong\" and does not know which field is wrong.\n\nExpected: 422 Unprocessable Content with an errors object, e.g. {\"title\": [\"The title field is required.\"]}.\nActual: 500 Internal Server Error. The log shows a NOT NULL constraint violation on tickets.title.",
        'comments' => [
            ['sarah', 1, 'Assigning to Ahmed. The form should never reach the database with invalid data.'],
            ['ahmed', 5, 'Found it: the store() method still used $request->all() instead of the validated data from the Form Request, and the request class was not type-hinted, so validation never ran.'],
            ['ahmed', 7, 'The validation rules have been updated and StoreTicketRequest is now used by the controller. I added feature tests for the missing title, description and invalid priority cases. Please test the endpoint again.'],
            ['sarah', 26, 'Tested with an empty title and an invalid category, both return 422 with clear messages. Thanks!'],
        ],
    ],

    [
        'title' => 'Optimize slow database queries on the dashboard',
        'category' => 'software',
        'priority' => 'high',
        'status' => 'in_progress',
        'requester' => 'Claire Dubois',
        'assignee' => 'ahmed',
        'created' => [9, 10, 30],
        'description' => "The dashboard takes 6 to 8 seconds to load in production since the ticket table passed 50,000 rows. Managers open it every morning, so the delay is very visible.\n\nExpected: the dashboard loads in under one second.\nActual: GET /api/tickets/stats takes about 6.5 seconds. The slow query log shows several full table scans.",
        'comments' => [
            ['sarah', 2, 'This is the first thing managers see in the morning. Ahmed, please profile the stats endpoint.'],
            ['ahmed', 8, 'I profiled the endpoint with Laravel Telescope. Most of the time is spent in four separate COUNT queries and in the per-day activity query, which scans the whole table because created_at is wrapped in DATE().'],
            ['ahmed', 30, 'First improvement ready: the four status counts are now a single grouped query, and the activity query uses a created_at range so it can use the index. Local tests with 60,000 tickets: 6.4s down to 0.4s.'],
            ['sarah', 32, 'Great progress. Can you also check the recent tickets query before we deploy?'],
            ['ahmed', 50, 'Recent tickets were loading the assignee one by one (N+1). Added eager loading. Opening the pull request now.'],
        ],
    ],

    [
        'title' => 'Prevent duplicate ticket submissions',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'in_progress',
        'requester' => 'Julie Bernard',
        'assignee' => 'youssef',
        'created' => [6, 11, 40],
        'description' => "Support agents regularly create the same ticket two or three times. It happens when the network is slow and they click \"Create ticket\" again because nothing seems to happen.\n\nExpected: one click creates one ticket, and the button shows that the request is in progress.\nActual: each click sends a new POST request and creates a new ticket. Yesterday 14 duplicates had to be deleted manually.",
        'comments' => [
            ['sarah', 1, 'Assigning to Youssef. Let us fix it on the frontend first, then discuss a backend safeguard.'],
            ['youssef', 4, 'I reproduced it with network throttling set to Slow 3G in Chrome DevTools. The submit button stays enabled during the request.'],
            ['youssef', 22, 'The submit button is now disabled and shows "Saving..." while the request is running. Pressing Enter twice is also covered. Next step: ignore a second identical submission within a few seconds on the API side.'],
        ],
    ],

    [
        'title' => 'Fix incorrect pagination metadata in API responses',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Lina Haddad',
        'assignee' => 'ahmed',
        'created' => [18, 15, 20],
        'description' => "When a status filter is applied, the pagination metadata returned by GET /api/tickets is wrong. The frontend shows \"Page 1 of 6\" but pages 3 to 6 are empty.\n\nExpected: meta.total and meta.last_page reflect the filtered results.\nActual: meta.total always equals the total number of tickets, and the \"next\" link loses the status filter.",
        'comments' => [
            ['ahmed', 3, 'Confirmed. The total is computed from a separate count query that ignores the filters, and the pagination links are built without the query string.'],
            ['ahmed', 6, 'Replaced the manual count with Laravel\'s paginate() on the filtered query and added withQueryString() so the links keep the filters. Added a test that filters by status and checks meta.total.'],
            ['ahmed', 7, 'Fix deployed to the development environment. Waiting for verification.'],
            ['sarah', 24, 'Verified: filtering by "Resolved" now shows the correct number of pages, and the next page keeps the filter.'],
        ],
    ],

    [
        'title' => 'Comment API returns 500 when the text contains emoji',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Omar Tazi',
        'assignee' => 'ahmed',
        'created' => [15, 9, 50],
        'description' => "Customers sometimes paste messages containing emoji into ticket comments. Posting such a comment fails.\n\nExpected: the comment is saved and displayed exactly as written.\nActual: POST /api/tickets/{id}/comments returns 500. The log shows \"Incorrect string value: '\\xF0\\x9F\\x99\\x82' for column 'content'\".",
        'comments' => [
            ['ahmed', 2, 'The production comments table was created a long time ago with the utf8 charset, which only supports 3-byte characters. Emoji need utf8mb4.'],
            ['ahmed', 20, 'Prepared a migration that converts the comments and tickets tables to utf8mb4_unicode_ci. Tested on a copy of the production database: conversion takes about 40 seconds.'],
            ['sarah', 21, 'OK to run it tonight during the maintenance window.'],
            ['ahmed', 40, 'Migration executed in production at 22:00 without errors. Comments with emoji are saved correctly now.'],
        ],
    ],

    [
        'title' => 'API rate limiting blocks the QA automation suite',
        'category' => 'software',
        'priority' => 'low',
        'status' => 'open',
        'requester' => 'Hamza Ouali',
        'assignee' => null,
        'created' => [2, 16, 10],
        'description' => "The end-to-end test suite runs about 300 API requests per minute against staging from a single IP address. Since rate limiting was enabled, around 20% of the tests fail with 429 Too Many Requests.\n\nExpected: the automated test runner can use staging without being throttled.\nActual: requests are rejected after 60 per minute and the nightly test report is mostly red.",
        'comments' => [
            ['sarah', 3, 'Valid request, but we should not disable rate limiting on staging. I will discuss options (dedicated test token or an allow-listed IP) at the next planning meeting before assigning it.'],
        ],
    ],

    // ---------------------------------------------------------------- Frontend & UI

    [
        'title' => 'Dashboard statistics are not refreshed after ticket updates',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'in_progress',
        'requester' => 'Claire Dubois',
        'assignee' => 'youssef',
        'created' => [5, 9, 25],
        'description' => "After resolving a ticket and going back to the dashboard, the \"Resolved\" counter still shows the old value until the browser page is reloaded.\n\nExpected: the statistics reflect the latest changes whenever the dashboard is opened.\nActual: the numbers are only updated after a full page reload (F5).",
        'comments' => [
            ['youssef', 3, 'I can reproduce it. The dashboard data is cached in memory when the app starts and is never invalidated after an update.'],
            ['youssef', 26, 'Removed the cached copy: the dashboard now requests fresh statistics each time it is opened. I am checking that this does not add noticeable load on the stats endpoint.'],
            ['sarah', 28, 'Ahmed is optimizing the stats queries in parallel, so the extra requests should be fine.'],
        ],
    ],

    [
        'title' => 'Fix sidebar navigation on smaller screens',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Nadia El Amrani',
        'assignee' => 'youssef',
        'created' => [20, 13, 0],
        'description' => "On tablets and phones the sidebar covers half of the page and cannot be closed, so the ticket list is unreadable.\n\nExpected: below 1024px the sidebar is hidden and opens from a menu button, and it closes after choosing a page.\nActual: the sidebar is always visible and overlaps the content on an iPad in portrait mode.",
        'comments' => [
            ['youssef', 2, 'Reproduced on an iPad and in the responsive mode of Firefox. The sidebar has a fixed width without any breakpoint.'],
            ['youssef', 24, 'The sidebar is now a slide-in panel on small screens with a dark overlay. It closes when a link or the overlay is clicked.'],
            ['sarah', 27, 'Tested on my phone and on a tablet, it works well. Thanks Youssef.'],
        ],
    ],

    [
        'title' => 'Ticket filters reset when navigating between pages',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Julie Bernard',
        'assignee' => 'youssef',
        'created' => [13, 10, 15],
        'description' => "Support agents filter the ticket list (for example status \"Open\" and priority \"High\"), open a ticket, then click \"Back to tickets\". All filters are lost and they have to select them again.\n\nExpected: filters and the current page are kept when coming back to the list.\nActual: the list always comes back unfiltered on page 1.",
        'comments' => [
            ['youssef', 4, 'The filters are only stored in component state, which is lost when the page unmounts.'],
            ['youssef', 22, 'Moved the search, filters and page number to the URL query string (e.g. /tickets?status=open&priority=high&page=2). Back navigation, refresh and shared links now keep the filters.'],
            ['sarah', 25, 'Nice side effect: I can now send a filtered link to the team. Verified and closing.'],
        ],
    ],

    [
        'title' => 'Improve form validation error messages',
        'category' => 'software',
        'priority' => 'low',
        'status' => 'open',
        'requester' => 'Omar Tazi',
        'assignee' => 'youssef',
        'created' => [4, 15, 45],
        'description' => "When the ticket form is invalid, a single toast says \"The given data was invalid\". Users do not know which field to fix, and the message disappears after a few seconds.\n\nExpected: each invalid field shows its own message below the input, and the form is checked before it is sent.\nActual: only a generic toast is shown and the fields are not highlighted.",
        'comments' => [
            ['sarah', 2, 'Low priority, but it would really help the support team. Youssef, please pick it up after the duplicate submission fix.'],
        ],
    ],

    [
        'title' => 'Fix Kanban cards not updating after status changes',
        'category' => 'software',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Claire Dubois',
        'assignee' => 'youssef',
        'created' => [11, 9, 5],
        'description' => "On the Kanban board, changing a card's status with the selector shows a success message, but the card stays in its old column. After a page reload it appears in the right column.\n\nExpected: the card moves to the new column and the column counters are updated.\nActual: the status is saved, but the board is not refreshed and the counters are wrong.",
        'comments' => [
            ['youssef', 1, 'Reproduced. The board keeps its initial data and only shows a toast after the API call succeeds.'],
            ['youssef', 5, 'The board now reloads the three columns from the API after each successful status change, so the cards and counters always match the database.'],
            ['youssef', 6, 'Fix deployed to the development environment. Waiting for verification.'],
            ['sarah', 23, 'Moved several cards between columns, everything updates immediately. Closing.'],
        ],
    ],

    [
        'title' => 'Date filter shows the wrong day for users in other time zones',
        'category' => 'software',
        'priority' => 'low',
        'status' => 'open',
        'requester' => 'Daniel Moreau',
        'assignee' => null,
        'created' => [1, 11, 30],
        'description' => "Our sales colleagues in Montreal report that tickets created in the evening are displayed with the next day's date.\n\nExpected: dates are shown in the user's local time zone.\nActual: dates appear to be shown in UTC, so a ticket created at 9 PM in Montreal is displayed as the following day.",
        'comments' => [],
    ],

    [
        'title' => 'Toast notifications overlap the header on mobile',
        'category' => 'software',
        'priority' => 'low',
        'status' => 'in_progress',
        'requester' => 'Nadia El Amrani',
        'assignee' => 'youssef',
        'created' => [3, 14, 20],
        'description' => "On phones, success and error notifications appear on top of the header and hide the menu button for several seconds.\n\nExpected: notifications do not cover the navigation and can be dismissed easily.\nActual: the notification covers the menu button and the user menu until it disappears.",
        'comments' => [
            ['youssef', 5, 'Confirmed on an iPhone 13 and a Pixel 7. I am testing a bottom position for small screens and adding a close button.'],
        ],
    ],

    // ---------------------------------------------------------------- Database

    [
        'title' => 'Resolve foreign key constraint error when deleting a user',
        'category' => 'software',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Emma Lefebvre',
        'assignee' => 'ahmed',
        'created' => [24, 10, 40],
        'description' => "HR asked us to remove the account of a developer who left the company. Deleting the user fails.\n\nExpected: the user is deleted, and their tickets and comments stay in the history.\nActual: SQLSTATE[23000]: Integrity constraint violation: 1451 Cannot delete or update a parent row: a foreign key constraint fails (tickets.assigned_to).",
        'comments' => [
            ['sarah', 1, 'We must keep the ticket history, so deleting the tickets is not an option. Ahmed, can you look at the constraints?'],
            ['ahmed', 4, 'The foreign keys on tickets.assigned_to and comments.user_id were created without an ON DELETE rule, so MySQL refuses the deletion.'],
            ['ahmed', 22, 'New migration: both foreign keys now use ON DELETE SET NULL. Deleted users\' tickets become unassigned and their comments are kept without an author. Added a test for this case.'],
            ['sarah', 27, 'The account was deleted successfully and the tickets are still there. Closing.'],
        ],
    ],

    [
        'title' => 'Add an index to improve ticket search performance',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'in_progress',
        'requester' => 'Julie Bernard',
        'assignee' => 'ahmed',
        'created' => [8, 9, 0],
        'description' => "Searching tickets by title or requester takes 3 to 4 seconds in production, and the support team searches dozens of times per day.\n\nExpected: search results in under 500 ms.\nActual: about 3.5 seconds per search. EXPLAIN shows a full table scan on the tickets table.",
        'comments' => [
            ['ahmed', 6, 'The search uses LIKE \'%term%\' on title and requester_name. A normal B-tree index cannot be used with a leading wildcard.'],
            ['ahmed', 28, 'Tested two options on a copy of production: a FULLTEXT index on (title, requester_name) brings searches down to about 40 ms. The trade-off is that MySQL full-text search ignores words shorter than 3 characters.'],
            ['sarah', 30, 'That trade-off is acceptable. Please also keep an exact search on the ticket ID.'],
            ['ahmed', 52, 'Migration and query changes are ready. Running the search tests before opening the pull request.'],
        ],
    ],

    [
        'title' => 'Fix incorrect timestamps displayed in ticket history',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'open',
        'requester' => 'Lina Haddad',
        'assignee' => 'ahmed',
        'created' => [3, 10, 55],
        'description' => "In the comment history, some comments appear before the ticket was created, and the times are one hour off since the switch to daylight saving time.\n\nExpected: comment times are correct and always after the ticket creation time.\nActual: times are shifted by one hour for comments created by the import script.",
        'comments' => [
            ['sarah', 1, 'Assigning to Ahmed. Probably related to the import script that writes local times instead of UTC.'],
        ],
    ],

    [
        'title' => 'Nightly database backup job failed on Sunday',
        'category' => 'other',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Karim Saidi',
        'assignee' => 'ahmed',
        'created' => [17, 8, 10],
        'description' => "The monitoring alert shows that Sunday's 02:00 backup of the production database did not complete. No backup file was uploaded to the storage bucket.\n\nExpected: a compressed backup is created and uploaded every night.\nActual: the job stopped after 12 minutes with \"No space left on device\".",
        'comments' => [
            ['ahmed', 1, 'The temporary directory on the backup server is full: old dump files were never deleted after upload.'],
            ['ahmed', 3, 'Removed the old files, ran the backup manually (completed in 18 minutes) and added a cleanup step to the script. I also set up an alert when the disk is 80% full.'],
            ['sarah', 30, 'The Monday and Tuesday backups are in the bucket. Closing.'],
        ],
    ],

    // ---------------------------------------------------------------- Authentication & Security

    [
        'title' => 'Session expires unexpectedly after page refresh',
        'category' => 'account',
        'priority' => 'high',
        'status' => 'in_progress',
        'requester' => 'Omar Tazi',
        'assignee' => 'ahmed',
        'created' => [4, 9, 35],
        'description' => "Several support agents are logged out when they refresh the page, sometimes only a few minutes after logging in.\n\nExpected: the session stays active for the configured lifetime (2 hours), or longer when \"Remember me\" is checked.\nActual: after a refresh, the app redirects to the login page and GET /api/user returns 401.",
        'comments' => [
            ['sarah', 1, 'High priority: agents lose the reply they were typing. Ahmed, please investigate.'],
            ['ahmed', 5, 'It only happens on the second application server. The two servers use the "file" session driver, so a session created on server A does not exist on server B behind the load balancer.'],
            ['ahmed', 24, 'Switched the session driver to "database" on staging so both servers share the same sessions. I could not reproduce the logout anymore after 50 refreshes.'],
            ['ahmed', 26, 'Waiting for the deployment window to apply the same configuration in production.'],
        ],
    ],

    [
        'title' => 'Prevent developers from modifying tickets assigned to other users',
        'category' => 'software',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Sarah Martin',
        'assignee' => 'ahmed',
        'created' => [21, 9, 0],
        'description' => "Any developer can currently change the status of any ticket, including tickets assigned to someone else. Last week a ticket was marked as resolved by mistake by another developer.\n\nExpected: only managers and the assigned developer can change a ticket's status; only managers can edit, prioritize, assign or delete tickets.\nActual: the API accepts these changes from every logged-in user. The buttons are only hidden in the interface.",
        'comments' => [
            ['ahmed', 3, 'Confirmed: hiding the buttons is not enough, the API needs the same rules. I will use a Laravel policy for tickets.'],
            ['ahmed', 26, 'TicketPolicy is in place. A request that only changes the status is allowed for the assigned developer; any other change requires the manager role. Unauthorized requests now return 403 with a clear message.'],
            ['ahmed', 28, 'Added tests for every combination (manager, assigned developer, other developer, unassigned ticket). All passing.'],
            ['sarah', 48, 'Tried to change one of Youssef\'s tickets with Ahmed\'s account through the API: 403 as expected. Closing.'],
        ],
    ],

    [
        'title' => 'Fix unauthorized access to manager-only endpoints',
        'category' => 'software',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Karim Saidi',
        'assignee' => 'ahmed',
        'created' => [19, 16, 30],
        'description' => "During the internal security review, we found that GET /api/team returns the list of team members with their email addresses to any logged-in user, although the Team page is only shown to managers.\n\nExpected: developers receive 403 Forbidden.\nActual: developers receive 200 OK with the full list.",
        'comments' => [
            ['sarah', 0.5, 'Security issue, top priority for Ahmed.'],
            ['ahmed', 2, 'The route was protected by authentication only. I added a "view-team" gate that only allows managers and checked the other routes for the same problem.'],
            ['ahmed', 3, 'Fix deployed. Developers now get 403 on /api/team. No other route had the same issue.'],
            ['sarah', 16, 'Confirmed with a developer account. Thanks for the quick fix.'],
        ],
    ],

    [
        'title' => 'Enforce password rotation for shared service accounts',
        'category' => 'account',
        'priority' => 'medium',
        'status' => 'open',
        'requester' => 'Karim Saidi',
        'assignee' => null,
        'created' => [6, 10, 20],
        'description' => "The service accounts used by the monitoring and backup scripts have had the same password for more than two years, and the password is known by former team members.\n\nExpected: service account passwords are changed regularly and stored in the password manager only.\nActual: no rotation process exists, and the current passwords are also written in an old wiki page.",
        'comments' => [
            ['sarah', 4, 'I removed the old wiki page today. We still need a rotation process; I will plan it for the next sprint.'],
        ],
    ],

    [
        'title' => 'Remove leaked API key from the frontend repository',
        'category' => 'other',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Karim Saidi',
        'assignee' => 'youssef',
        'created' => [25, 11, 0],
        'description' => "A secret scanning alert reports that a map provider API key was committed in frontend/.env.production three months ago.\n\nExpected: no secrets are committed; production keys are injected by the deployment pipeline.\nActual: the key is visible in the Git history of the repository.",
        'comments' => [
            ['youssef', 1, 'Revoked the exposed key in the provider dashboard and generated a new one, stored as a CI secret.'],
            ['youssef', 3, '.env.production is now in .gitignore, and the build reads the key from the pipeline environment. I also added a pre-commit secret scan.'],
            ['sarah', 20, 'The provider confirms the old key no longer works. Closing, and I will remind everyone about secrets in the next team meeting.'],
        ],
    ],

    // ---------------------------------------------------------------- Deployment

    [
        'title' => 'Staging deployment fails during database migrations',
        'category' => 'other',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Hamza Ouali',
        'assignee' => 'youssef',
        'created' => [16, 17, 15],
        'description' => "The deployment pipeline for staging stops at the \"php artisan migrate --force\" step, so the latest features cannot be tested.\n\nExpected: migrations run and the deployment finishes.\nActual: the migration that adds the assigned_to column fails with \"Cannot add foreign key constraint\".",
        'comments' => [
            ['youssef', 2, 'The staging users table still uses the MyISAM engine, which does not support foreign keys. Production is already on InnoDB.'],
            ['ahmed', 3, 'Same thing happened on my local WAMP setup. We now force InnoDB in config/database.php, but the existing staging tables must be converted once.'],
            ['youssef', 18, 'Converted the remaining staging tables to InnoDB and re-ran the pipeline: migrations and deployment succeeded.'],
            ['sarah', 20, 'Staging is up to date again. Closing.'],
        ],
    ],

    [
        'title' => 'Production build fails after Node.js upgrade',
        'category' => 'other',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Hamza Ouali',
        'assignee' => 'youssef',
        'created' => [12, 9, 40],
        'description' => "After the CI runners were upgraded to a new Node.js version, \"npm run build\" fails on the frontend.\n\nExpected: the build succeeds on the supported Node.js version.\nActual: the build stops with an engine compatibility error, and the CI job is red for every pull request.",
        'comments' => [
            ['youssef', 2, 'Our toolchain targets Node.js 22 LTS. The runners were upgraded to a newer major version that some build plugins do not support yet.'],
            ['youssef', 5, 'Pinned the CI image to Node.js 22, added an .nvmrc file and an "engines" field in package.json so the version is explicit for everyone.'],
            ['sarah', 7, 'Pipelines are green again. Thanks!'],
        ],
    ],

    [
        'title' => 'CI pipeline takes more than 25 minutes to complete',
        'category' => 'other',
        'priority' => 'low',
        'status' => 'in_progress',
        'requester' => 'Ahmed Benali',
        'assignee' => 'youssef',
        'created' => [7, 14, 0],
        'description' => "Every pull request waits about 25 minutes for the CI pipeline, which slows down code reviews.\n\nExpected: the pipeline finishes in less than 10 minutes.\nActual: dependencies are downloaded from scratch on every run, and backend and frontend checks run one after the other.",
        'comments' => [
            ['sarah', 1, 'Youssef, can you look at this when the build issue is closed?'],
            ['youssef', 30, 'Added caching for Composer and npm dependencies: 25 minutes down to 14. Next step: run the backend tests and the frontend build in parallel jobs.'],
        ],
    ],

    [
        'title' => 'SSL certificate for the staging domain expires in 10 days',
        'category' => 'network',
        'priority' => 'medium',
        'status' => 'open',
        'requester' => 'Karim Saidi',
        'assignee' => 'youssef',
        'created' => [2, 9, 15],
        'description' => "The certificate monitoring service warns that the certificate for staging.helpdesk.test expires in 10 days. Automatic renewal seems to have failed last month.\n\nExpected: certificates are renewed automatically 30 days before expiry.\nActual: the renewal job logs show \"challenge failed\" since the DNS change.",
        'comments' => [
            ['sarah', 2, 'Not urgent yet, but it must be done this week. Assigning to Youssef.'],
        ],
    ],

    [
        'title' => 'Docker image for the API is larger than 1 GB',
        'category' => 'other',
        'priority' => 'low',
        'status' => 'open',
        'requester' => 'Youssef Karim',
        'assignee' => null,
        'created' => [5, 16, 50],
        'description' => "The API Docker image is 1.2 GB, which makes deployments and local setup slow.\n\nExpected: a production image under 300 MB.\nActual: the image contains development dependencies, the full Git history and build tools that are not needed at runtime.",
        'comments' => [],
    ],

    // ---------------------------------------------------------------- Hardware

    [
        'title' => 'External monitor flickers on the new docking station',
        'category' => 'hardware',
        'priority' => 'low',
        'status' => 'resolved',
        'requester' => 'Nadia El Amrani',
        'assignee' => 'youssef',
        'created' => [23, 10, 10],
        'description' => "Since I received the new USB-C docking station, my external monitor turns black for one or two seconds every few minutes.\n\nExpected: a stable image on the external monitor.\nActual: the monitor flickers and sometimes loses the signal, especially during video calls.",
        'comments' => [
            ['youssef', 3, 'Tried another cable and another monitor: same problem. The docking station firmware is two versions behind.'],
            ['youssef', 5, 'Updated the docking station firmware and the laptop graphics driver. No flickering during a one-hour test.'],
            ['sarah', 50, 'Nadia confirms the issue is gone. Closing.'],
        ],
    ],

    [
        'title' => 'Replace failing SSD on the build server',
        'category' => 'hardware',
        'priority' => 'high',
        'status' => 'in_progress',
        'requester' => 'Karim Saidi',
        'assignee' => 'ahmed',
        'created' => [2, 8, 30],
        'description' => "The SMART monitoring of the self-hosted build server reports reallocated sectors on the system SSD, and the number increases every day.\n\nExpected: a healthy disk with no SMART warnings.\nActual: 148 reallocated sectors this morning (32 yesterday). The disk could fail at any time.",
        'comments' => [
            ['sarah', 1, 'We cannot lose the build server before the release. A replacement SSD has been ordered.'],
            ['ahmed', 6, 'Took a full disk image as a precaution and moved the CI jobs to the cloud runners until the disk is replaced.'],
            ['ahmed', 30, 'The new SSD has arrived. Planning the replacement and restore for tonight after the last build.'],
        ],
    ],

    [
        'title' => 'Office printer queue stuck after driver update',
        'category' => 'hardware',
        'priority' => 'low',
        'status' => 'open',
        'requester' => 'Emma Lefebvre',
        'assignee' => null,
        'created' => [1, 9, 5],
        'description' => "Since the automatic driver update yesterday, documents sent to the second-floor printer stay in the queue with the status \"Error - Printing\".\n\nExpected: documents are printed normally.\nActual: nothing is printed, and the queue cannot be cleared without restarting the computer.",
        'comments' => [],
    ],

    // ---------------------------------------------------------------- Network

    [
        'title' => 'VPN disconnects every 10 minutes when working remotely',
        'category' => 'network',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Daniel Moreau',
        'assignee' => 'ahmed',
        'created' => [27, 9, 45],
        'description' => "When working from home, the VPN connection drops roughly every 10 minutes, which interrupts SSH sessions and deployments.\n\nExpected: a stable VPN connection for the whole working day.\nActual: the client shows \"Connection lost, reconnecting\" about every 10 minutes. The office connection is stable.",
        'comments' => [
            ['ahmed', 4, 'The VPN server logs show the sessions are closed by an idle timeout of 600 seconds, even when traffic is flowing, because keepalive packets are disabled in the client profile.'],
            ['ahmed', 22, 'Enabled keepalive (every 25 seconds) in the client profile and pushed the new profile to all laptops.'],
            ['sarah', 70, 'No disconnection reported for two days by the remote team. Closing.'],
        ],
    ],

    [
        'title' => 'Webhooks from the payment provider are blocked by the firewall',
        'category' => 'network',
        'priority' => 'high',
        'status' => 'in_progress',
        'requester' => 'Nadia El Amrani',
        'assignee' => 'ahmed',
        'created' => [3, 11, 20],
        'description' => "Finance noticed that payments made yesterday are still marked as \"pending\" in our system. The payment provider dashboard shows that its webhook calls to our API are failing.\n\nExpected: payment webhooks reach /api/webhooks/payments and update the payment status.\nActual: the provider reports connection timeouts since the firewall rules were updated on Monday.",
        'comments' => [
            ['sarah', 0.5, 'This affects invoicing. Ahmed, please treat it as urgent.'],
            ['ahmed', 3, 'The new firewall rules only allow traffic from our office IP ranges. The payment provider sends webhooks from a published list of IP addresses that is not allowed.'],
            ['ahmed', 20, 'Added the provider\'s IP ranges to the allow list on staging, and webhooks are received again. Waiting for network team approval to apply it in production, then I will replay the failed webhooks.'],
        ],
    ],

    [
        'title' => 'Slow Git clone speed from the office network',
        'category' => 'network',
        'priority' => 'low',
        'status' => 'open',
        'requester' => 'Ahmed Benali',
        'assignee' => 'youssef',
        'created' => [8, 15, 30],
        'description' => "Cloning the main repository takes more than 10 minutes from the office, compared to about 1 minute from home.\n\nExpected: similar download speeds in the office and at home.\nActual: around 200 KB/s for Git operations from the office network.",
        'comments' => [
            ['youssef', 24, 'Same result on my machine. It might be the proxy inspecting HTTPS traffic. I will compare with SSH cloning when I have time.'],
        ],
    ],

    // ---------------------------------------------------------------- Accounts

    [
        'title' => 'Onboard new QA engineer with access to staging',
        'category' => 'account',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Sarah Martin',
        'assignee' => 'youssef',
        'created' => [14, 9, 0],
        'description' => "Hamza Ouali joins the QA team on Monday. He needs:\n- an email account\n- access to the Git repository (read only)\n- a staging account with the QA role\n- access to the test management tool\n\nExpected: all accounts are ready before his first day.",
        'comments' => [
            ['youssef', 5, 'Email, Git (read only) and test management tool accounts are created.'],
            ['youssef', 7, 'Staging account created with the QA role. Credentials will be shared through the password manager on Monday.'],
            ['sarah', 72, 'Hamza confirmed he can access everything. Closing.'],
        ],
    ],

    [
        'title' => 'Reset two-factor authentication for a locked support agent',
        'category' => 'account',
        'priority' => 'medium',
        'status' => 'resolved',
        'requester' => 'Julie Bernard',
        'assignee' => 'ahmed',
        'created' => [10, 8, 50],
        'description' => "A support agent changed her phone and can no longer generate two-factor authentication codes, so she cannot log in.\n\nExpected: the agent can log in again after her identity is verified.\nActual: the account is blocked at the two-factor step.",
        'comments' => [
            ['ahmed', 1, 'Identity verified with her manager over a video call. Two-factor authentication has been reset for her account.'],
            ['ahmed', 2, 'She configured the authenticator app on her new phone and logged in successfully.'],
        ],
    ],

    [
        'title' => 'Remove access for contractor whose contract ended',
        'category' => 'account',
        'priority' => 'high',
        'status' => 'resolved',
        'requester' => 'Emma Lefebvre',
        'assignee' => 'ahmed',
        'created' => [9, 17, 0],
        'description' => "The contract of an external frontend developer ended today. All of his access must be removed before tomorrow morning: email, Git repository, staging, VPN and the password manager.\n\nExpected: no remaining access for the contractor.",
        'comments' => [
            ['ahmed', 1, 'Disabled the email account, the VPN profile and the staging account. Removed him from the Git organization and from the shared password manager vault.'],
            ['ahmed', 2, 'Rotated the two shared passwords he had access to and checked the access logs: no activity after 17:00.'],
            ['sarah', 16, 'Thanks for handling this the same evening. Closing.'],
        ],
    ],

    [
        'title' => 'Grant read-only database access to the data analyst',
        'category' => 'account',
        'priority' => 'low',
        'status' => 'open',
        'requester' => 'Claire Dubois',
        'assignee' => null,
        'created' => [1, 14, 10],
        'description' => "Our data analyst needs to build monthly reports on ticket resolution times.\n\nExpected: read-only access to a reporting copy of the database (not production), limited to the tickets and comments tables.\nActual: no access yet; reports are currently built from manual CSV exports.",
        'comments' => [],
    ],

    // ---------------------------------------------------------------- More product issues

    [
        'title' => 'CSV export of tickets contains broken characters',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'in_progress',
        'requester' => 'Nadia El Amrani',
        'assignee' => 'youssef',
        'created' => [6, 10, 0],
        'description' => "When the exported CSV file is opened in Excel, names with accents are displayed incorrectly (for example \"HÃ©lÃ¨ne\" instead of \"Hélène\").\n\nExpected: accented characters are displayed correctly in Excel.\nActual: the characters are broken, although the file looks fine in a text editor.",
        'comments' => [
            ['youssef', 3, 'The file is valid UTF-8, but Excel assumes another encoding when there is no byte order mark (BOM) at the start of the file.'],
            ['youssef', 26, 'Added a UTF-8 BOM to the export. Testing with Excel on Windows and Mac before releasing it.'],
        ],
    ],

    [
        'title' => 'Email notifications are sent twice for new comments',
        'category' => 'software',
        'priority' => 'medium',
        'status' => 'open',
        'requester' => 'Omar Tazi',
        'assignee' => 'ahmed',
        'created' => [1, 10, 40],
        'description' => "Since yesterday, requesters receive two identical emails for every new comment on their tickets.\n\nExpected: one email per new comment.\nActual: two emails are sent within the same second.",
        'comments' => [
            ['sarah', 2, 'Customers have started to complain. Ahmed, can you check whether two queue workers are processing the same jobs?'],
        ],
    ],

    [
        'title' => 'Search returns no results for ticket IDs like TCK-0042',
        'category' => 'software',
        'priority' => 'low',
        'status' => 'in_progress',
        'requester' => 'Julie Bernard',
        'assignee' => 'youssef',
        'created' => [5, 11, 15],
        'description' => "Customers often mention the ticket number shown in the interface (for example TCK-0042) when they call support. Searching for it returns nothing.\n\nExpected: searching for \"TCK-0042\" or \"42\" opens or lists ticket 42.\nActual: no results, because only the title and requester name are searched.",
        'comments' => [
            ['youssef', 20, 'The API search will accept the TCK- format and search by ID as well. Coordinating with Ahmed, who is changing the search index at the same time.'],
        ],
    ],

    [
        'title' => 'Memory usage of the queue worker keeps growing',
        'category' => 'software',
        'priority' => 'high',
        'status' => 'open',
        'requester' => 'Karim Saidi',
        'assignee' => 'ahmed',
        'created' => [1, 16, 30],
        'description' => "The memory used by the queue worker increases from 80 MB to more than 1 GB over the day until the server kills the process. Emails and exports are then delayed until the worker restarts.\n\nExpected: stable memory usage, and the worker restarts automatically if a limit is reached.\nActual: memory keeps growing and the worker is killed about twice a day.",
        'comments' => [
            ['sarah', 1, 'Probably related to the duplicate emails ticket. Ahmed, please look at both together.'],
        ],
    ],
];
