<?php

use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\TicketStatsController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});

// Must be declared before the resource routes, otherwise "stats" is read as a {ticket} id.
Route::get('/tickets/stats', TicketStatsController::class);

// GET /tickets, POST /tickets, GET|PUT|PATCH|DELETE /tickets/{ticket}
Route::apiResource('tickets', TicketController::class);

Route::get('/tickets/{ticket}/comments', [CommentController::class, 'index']);
Route::post('/tickets/{ticket}/comments', [CommentController::class, 'store']);
