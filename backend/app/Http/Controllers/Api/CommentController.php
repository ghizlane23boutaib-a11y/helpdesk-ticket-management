<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CommentController extends Controller
{
    /**
     * List a ticket's comments, oldest first (like a conversation).
     */
    public function index(Ticket $ticket): AnonymousResourceCollection
    {
        $comments = $ticket->comments()->oldest()->orderBy('id')->get();

        return CommentResource::collection($comments);
    }

    public function store(StoreCommentRequest $request, Ticket $ticket): JsonResponse
    {
        $comment = $ticket->comments()->create($request->validated());

        return CommentResource::make($comment)
            ->response()
            ->setStatusCode(201);
    }
}
