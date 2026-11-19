<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/**
 * Session-based login for the React SPA (Laravel Sanctum).
 *
 * The browser keeps an HttpOnly session cookie; no token is ever sent to
 * JavaScript. Before logging in, the SPA calls GET /sanctum/csrf-cookie.
 */
class AuthController extends Controller
{
    public function login(LoginRequest $request): UserResource
    {
        $credentials = $request->only('email', 'password');

        if (! Auth::guard('web')->attempt($credentials, $request->boolean('remember'))) {
            // Same message for "unknown email" and "wrong password" (no account enumeration).
            throw ValidationException::withMessages([
                'email' => 'These credentials do not match our records.',
            ]);
        }

        // New session id after login (protects against session fixation).
        $request->session()->regenerate();

        return UserResource::make($request->user());
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        // Destroy the session and create a new CSRF token.
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Logged out successfully.']);
    }

    /** The currently logged-in user (used by the SPA to restore the login after a refresh). */
    public function user(Request $request): UserResource
    {
        return UserResource::make($request->user());
    }
}
