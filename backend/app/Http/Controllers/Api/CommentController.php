<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class CommentController extends Controller
{
    /**
     * List a ticket's comments with their authors, oldest first (like a conversation).
     */
    public function index(Ticket $ticket): AnonymousResourceCollection
    {
        Gate::authorize('view', $ticket);

        $comments = $ticket->comments()->with('user')->oldest()->orderBy('id')->get();

        return CommentResource::collection($comments);
    }

    public function store(StoreCommentRequest $request, Ticket $ticket): JsonResponse
    {
        Gate::authorize('comment', $ticket);

        // The author is always the logged-in user (never taken from the request body).
        $comment = $ticket->comments()->make($request->validated());
        $comment->user()->associate($request->user());
        $comment->save();

        return CommentResource::make($comment->load('user'))
            ->response()
            ->setStatusCode(201);
    }
}
