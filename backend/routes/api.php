<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\TeamController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\TicketStatsController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});

// Max 6 login attempts per minute (brute-force protection).
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

// Everything below requires a logged-in user (Sanctum session cookie).
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    Route::get('/team', TeamController::class);

    // Must be declared before the resource routes, otherwise "stats" is read as a {ticket} id.
    Route::get('/tickets/stats', TicketStatsController::class);

    // GET /tickets, POST /tickets, GET|PUT|PATCH|DELETE /tickets/{ticket}
    Route::apiResource('tickets', TicketController::class);

    Route::get('/tickets/{ticket}/comments', [CommentController::class, 'index']);
    Route::post('/tickets/{ticket}/comments', [CommentController::class, 'store']);
});
