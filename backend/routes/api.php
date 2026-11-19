<?php

use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\TicketController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});

// GET /tickets, POST /tickets, GET|PUT|PATCH|DELETE /tickets/{ticket}
Route::apiResource('tickets', TicketController::class);

Route::get('/tickets/{ticket}/comments', [CommentController::class, 'index']);
Route::post('/tickets/{ticket}/comments', [CommentController::class, 'store']);
